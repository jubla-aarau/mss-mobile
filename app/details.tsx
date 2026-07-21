import { useLocalSearchParams, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import HeaderMenu from "../components/HeaderMenu";

export default function DetailsScreen() {
  const router = useRouter();
  const { item: itemRaw } = useLocalSearchParams<{ item: string }>();
  const item = JSON.parse(itemRaw);
  const [menuVisible, setMenuVisible] = useState(false);

  const [selectedCabinet, setSelectedCabinet] = useState<number | null>(null);
  const [cabinetData, setCabinetData] = useState<{
    num_shelves: number;
    num_columns: number;
  } | null>(null);
  const [loadingCabinet, setLoadingCabinet] = useState(false);

  const isCabinetActive = (num: number) => !!item.cabinets[num.toString()];

  const handleCabinetPress = async (cabNum: number) => {
    if (!isCabinetActive(cabNum)) return;

    setSelectedCabinet(cabNum);
    setLoadingCabinet(true);
    setCabinetData(null);

    try {
      const token = await SecureStore.getItemAsync("userToken");
      const response = await fetch(
        `http://api.mss.jubla-aarau.ch/cabinets/${cabNum}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await response.json();
      setCabinetData({
        num_shelves: Number(data.num_shelves) || 1,
        num_columns: Number(data.num_columns) || 1,
      });
    } catch (e) {
      console.error("Fehler beim Laden des Schranks:", e);
    }
    setLoadingCabinet(false);
  };

  const renderCabinet = (num: number) => {
    const active = isCabinetActive(num);
    return (
      <TouchableOpacity
        key={num}
        style={active ? styles.cabActive : styles.cabInactive}
        onPress={() => handleCabinetPress(num)}
        activeOpacity={active ? 0.7 : 1}
      >
        <Text
          style={{ color: active ? "#fff" : "#283583", fontWeight: "bold" }}
        >
          {num}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.mainContainer}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.push("/")}
          style={styles.headerLeft}
        >
          <Image
            source={require("../assets/images/jublaaarau_logo_weiss.png")}
            style={styles.headerLogo}
          />
          <Text style={styles.headerTitle}>JBA-MSS</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text style={styles.breadcrumb}>
          <Text
            style={{ color: "#283583", textDecorationLine: "underline" }}
            onPress={() => router.push("/")}
          >
            Startseite
          </Text>{" "}
          /
          <Text
            style={{ color: "#283583", textDecorationLine: "underline" }}
            onPress={() => router.back()}
          >
            {" "}
            Suche
          </Text>{" "}
          / Details
        </Text>

        <TouchableOpacity style={styles.card} onPress={() => router.back()}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardName}>{item.name}</Text>
            <Text style={{ opacity: 0.7 }}>Anzahl: {item.count}</Text>
          </View>
          <Text style={styles.arrow}>&lt;</Text>
        </TouchableOpacity>

        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: "#283583",
            marginBottom: 6,
          }}
        >
          Raumplan:
        </Text>
        <Text style={{ fontSize: 13, color: "#666", marginBottom: 12 }}>
          Klicke auf einen blauen Schrank für die Fach-Ansicht.
        </Text>

        <View style={styles.room}>
          <View style={styles.wall}>{[1, 2, 3].map(renderCabinet)}</View>
          <View style={styles.corridor}>
            <Text style={{ fontSize: 10, color: "#aaa", letterSpacing: 2 }}>
              GANG
            </Text>
          </View>
          <View style={styles.wall}>{[4, 5, 6].map(renderCabinet)}</View>
        </View>
      </ScrollView>

      <Modal
        visible={selectedCabinet !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedCabinet(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Schrank {selectedCabinet}:</Text>
              <TouchableOpacity onPress={() => setSelectedCabinet(null)}>
                <Text style={styles.closeButton}>X</Text>
              </TouchableOpacity>
            </View>

            {loadingCabinet ? (
              <ActivityIndicator
                size="large"
                color="#283583"
                style={{ marginVertical: 40 }}
              />
            ) : cabinetData ? (
              <View style={styles.cabinetContainer}>
                <ScrollView contentContainerStyle={{ gap: 10 }}>
                  {Array.from({ length: cabinetData.num_shelves }).map(
                    (_, sIndex) => {
                      const shelfNo = sIndex + 1;

                      return (
                        <View key={shelfNo} style={styles.shelfRow}>
                          {Array.from({ length: cabinetData.num_columns }).map(
                            (_, cIndex) => {
                              const colNo = cIndex + 1;

                              const slotsInCab = selectedCabinet
                                ? item.cabinets[selectedCabinet.toString()] ||
                                  []
                                : [];
                              const isItemHere = slotsInCab.some(
                                (slot: any) =>
                                  slot.shelf === shelfNo &&
                                  slot.column === colNo,
                              );

                              return (
                                <View
                                  key={colNo}
                                  style={[
                                    styles.gridSlot,
                                    isItemHere
                                      ? styles.gridSlotActive
                                      : styles.gridSlotInactive,
                                  ]}
                                >
                                  {isItemHere && (
                                    <Text
                                      style={styles.slotItemText}
                                      numberOfLines={2}
                                    >
                                      {item.name}
                                    </Text>
                                  )}
                                </View>
                              );
                            },
                          )}
                        </View>
                      );
                    },
                  )}
                </ScrollView>
                <Text style={styles.floorText}>Boden</Text>
              </View>
            ) : (
              <Text
                style={{
                  color: "red",
                  textAlign: "center",
                  marginVertical: 20,
                }}
              >
                Fehler beim Laden der Schrankstruktur.
              </Text>
            )}
          </View>
        </View>
      </Modal>
      <HeaderMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#fafafafa" },
  header: {
    backgroundColor: "#283583",
    height: 115,
    paddingTop: 45,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 10,
    paddingRight: 20,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerLogo: { width: 55, height: 55 },
  headerTitle: { color: "#fafafafa", fontSize: 24, fontWeight: "bold" },
  menuIcon: { color: "#fafafafa", fontSize: 34, fontWeight: "bold" },
  breadcrumb: { fontSize: 15, fontWeight: "600", marginBottom: 20 },
  card: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#283583",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },
  cardName: { fontSize: 18, fontWeight: "bold", color: "#283583" },
  arrow: { fontSize: 22, fontWeight: "bold", color: "#283583", marginLeft: 10 },
  room: {
    width: "100%",
    height: 320,
    borderWidth: 2,
    borderColor: "#283583",
    borderRadius: 16,
    backgroundColor: "#fff",
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  wall: { width: "22%", justifyContent: "space-between" },
  corridor: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#ccc",
    marginHorizontal: 12,
    borderRadius: 8,
  },
  cabInactive: {
    height: 75,
    borderWidth: 2,
    borderColor: "#283583",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  cabActive: {
    height: 75,
    backgroundColor: "#283583",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxHeight: "80%",
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#283583",
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#283583" },
  closeButton: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#283583",
    paddingHorizontal: 8,
  },
  cabinetContainer: { marginTop: 10 },

  shelfRow: { flexDirection: "row", gap: 10 },

  gridSlot: {
    flex: 1,
    height: 65,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    padding: 4,
  },
  gridSlotInactive: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#283583",
  },
  gridSlotActive: {
    backgroundColor: "#283583",
    borderWidth: 2,
    borderColor: "#283583",
  },
  slotItemText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  floorText: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
    marginTop: 12,
  },
});
