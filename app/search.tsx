import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import HeaderMenu from "../components/HeaderMenu";
import { formatCabinets } from "../utils/formatters";

export default function SearchScreen() {
  const router = useRouter();
  const { q } = useLocalSearchParams<{ q: string }>();
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<any[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [localQuery, setLocalQuery] = useState(q || "");
  const [menuVisible, setMenuVisible] = useState(false);

  const fetchData = async (query: string) => {
    setLoading(true);
    try {
      const token = await SecureStore.getItemAsync("userToken");
      const response = await fetch(
        `http://api.mss.jubla-aarau.ch/search?q=${query}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await response.json();
      setResults(data);
      setSelectedTags([]);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (q) fetchData(q);
  }, [q]);

  const handleSearchSubmit = async () => {
    const clean = localQuery.trim();
    if (!clean) return;

    try {
      const existing = await AsyncStorage.getItem("recentSearches");
      const history: string[] = existing ? JSON.parse(existing) : [];

      const updated = [
        clean,
        ...history.filter((t) => t.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 5);
      await AsyncStorage.setItem("recentSearches", JSON.stringify(updated));
    } catch (e) {
      console.error("Fehler beim History-Speichern:", e);
    }

    router.setParams({ q: clean });
  };

  const availableTags = useMemo(() => {
    const tagsSet = new Set<string>();
    results.forEach((item) =>
      item.tags?.forEach((tag: string) => tagsSet.add(tag)),
    );
    return Array.from(tagsSet);
  }, [results]);

  const displayedResults = useMemo(() => {
    if (selectedTags.length === 0) return results;
    return results.filter((item) =>
      selectedTags.every((tag) => item.tags?.includes(tag)),
    );
  }, [results, selectedTags]);

  const handleTagPress = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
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
          / Suche
        </Text>

        <View style={styles.searchSection}>
          <TextInput
            style={styles.srcInput}
            value={localQuery}
            onChangeText={setLocalQuery}
            onSubmitEditing={handleSearchSubmit}
          />
          <TouchableOpacity
            style={styles.srcButton}
            onPress={handleSearchSubmit}
          >
            <Text style={{ color: "#fff" }}>🔍</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.resultCount}>
          {displayedResults.length}{" "}
          {displayedResults.length === 1 ? "Ergebnis" : "Ergebnisse"} gefunden:
        </Text>

        {availableTags.length > 0 && (
          <View style={styles.filterWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {availableTags.map((tag) => {
                const isActive = selectedTags.includes(tag);
                return (
                  <TouchableOpacity
                    key={tag}
                    style={
                      isActive ? styles.filterPillActive : styles.filterPill
                    }
                    onPress={() => handleTagPress(tag)}
                  >
                    <Text
                      style={
                        isActive
                          ? styles.filterPillTextActive
                          : styles.filterPillText
                      }
                    >
                      {tag}
                      {isActive ? " ✕" : ""}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#283583"
            style={{ marginTop: 20 }}
          />
        ) : (
          displayedResults.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/details",
                  params: { item: JSON.stringify(item) },
                })
              }
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName}>{item.name}</Text>
                <Text style={{ opacity: 0.7, fontWeight: "500", marginTop: 2 }}>
                  Schrank: {formatCabinets(item.cabinets)} • Anzahl:{" "}
                  {item.count}
                </Text>
              </View>
              <Text style={styles.arrow}>&gt;</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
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
  breadcrumb: { fontSize: 16, fontWeight: "600", marginBottom: 16 },
  searchSection: {
    flexDirection: "row",
    borderWidth: 2,
    borderColor: "#283583",
    borderRadius: 12,
    backgroundColor: "#fff",
    overflow: "hidden",
    marginBottom: 15,
  },
  srcInput: { flex: 1, padding: 12, fontSize: 16 },
  srcButton: {
    backgroundColor: "#283583",
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  resultCount: {
    fontSize: 15,
    fontWeight: "700",
    color: "#283583",
    marginBottom: 10,
  },
  filterWrapper: { marginBottom: 20, width: "100%" },
  filterRow: { flexDirection: "row", gap: 8, paddingVertical: 4 },
  filterPill: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#283583",
  },
  filterPillActive: {
    backgroundColor: "#283583",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#283583",
  },
  filterPillText: { color: "#000000", fontSize: 13, fontWeight: "500" },
  filterPillTextActive: { color: "#fafafafa", fontSize: 13, fontWeight: "600" },
  card: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#283583",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  cardName: { fontSize: 18, fontWeight: "bold", color: "#283583" },
  arrow: { fontSize: 22, fontWeight: "bold", color: "#283583", marginLeft: 10 },
});
