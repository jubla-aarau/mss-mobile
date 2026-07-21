import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect, useFocusEffect, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Accelerometer } from "expo-sensors";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { limitSearchHistory } from "../utils/search";

const SHAKE_THRESHOLD = 2.2;
const SHAKE_COOLDOWN_MS = 2500;

export default function HomeScreen() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [menuVisible, setMenuVisible] = useState(false);

  const isHandlingShake = useRef(false);

  useEffect(() => {
    async function checkLoginStatus() {
      try {
        const storedToken = await SecureStore.getItemAsync("userToken");
        if (storedToken) {
          setToken(storedToken);
          setIsLoggedIn(true);
        } else {
          setIsLoggedIn(false);
        }
      } catch {
        setIsLoggedIn(false);
      }
    }
    checkLoginStatus();
  }, []);

  const triggerRandomItem = useCallback(async () => {
    try {
      const activeToken =
        token || (await SecureStore.getItemAsync("userToken"));
      if (!activeToken) return;

      const response = await fetch(
        "http://api.mss.jubla-aarau.ch/search?q=%25",
        {
          headers: { Authorization: `Bearer ${activeToken}` },
        },
      );

      const data = await response.json();

      if (Array.isArray(data) && data.length > 0) {
        const randomIndex = Math.floor(Math.random() * data.length);
        const randomItem = data[randomIndex];

        router.push({
          pathname: "/details",
          params: { item: JSON.stringify(randomItem) },
        });
      }
    } catch (e) {
      console.error("Fehler beim Shake-to-Randomize:", e);
    } finally {
      setTimeout(() => {
        isHandlingShake.current = false;
      }, SHAKE_COOLDOWN_MS);
    }
  }, [token, router]);

  useFocusEffect(
    useCallback(() => {
      let subscription: any;

      isHandlingShake.current = false;

      if (isLoggedIn) {
        Accelerometer.setUpdateInterval(100);

        subscription = Accelerometer.addListener(({ x, y, z }) => {
          const acceleration = Math.sqrt(x * x + y * y + z * z);

          if (acceleration > SHAKE_THRESHOLD && !isHandlingShake.current) {
            isHandlingShake.current = true;
            triggerRandomItem();
          }
        });
      }

      return () => {
        if (subscription) {
          subscription.remove();
        }
      };
    }, [isLoggedIn, triggerRandomItem]),
  );

  useFocusEffect(
    useCallback(() => {
      async function loadRecentSearches() {
        try {
          const storedSearches = await AsyncStorage.getItem("recentSearches");
          if (storedSearches) {
            setRecentSearches(JSON.parse(storedSearches));
          } else {
            setRecentSearches([]);
          }
        } catch (e) {
          console.error("Fehler beim Laden des Verlaufs", e);
        }
      }
      loadRecentSearches();
    }, []),
  );

  const saveSearchTerm = async (term: string) => {
    try {
      const currentStored = await AsyncStorage.getItem("recentSearches");
      const currentArray: string[] = currentStored
        ? JSON.parse(currentStored)
        : [];

      const updatedSearches = limitSearchHistory(currentArray, term);

      setRecentSearches(updatedSearches);
      await AsyncStorage.setItem(
        "recentSearches",
        JSON.stringify(updatedSearches),
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    saveSearchTerm(searchQuery);
    router.push({ pathname: "/search", params: { q: searchQuery.trim() } });
  };

  const handleQuickSearch = (term: string) => {
    setSearchQuery(term);
    saveSearchTerm(term);
    router.push({ pathname: "/search", params: { q: term } });
  };

  if (isLoggedIn === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#283583" />
      </View>
    );
  }

  if (!isLoggedIn) {
    return <Redirect href="/login" />;
  }

  return (
    <View style={styles.mainContainer}>
      <View style={styles.header}>
        <View style={styles.headerLeftContainer}>
          <TouchableOpacity
            onPress={() => router.push("/")}
            activeOpacity={0.7}
          >
            <Image
              source={require("../assets/images/jublaaarau_logo_weiss.png")}
              style={styles.headerLogo}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>JBA-MSS</Text>
        </View>
        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <Text style={styles.menuIconText}>☰</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.welcomeTitle}>Material-Such-System</Text>
        <Text style={styles.welcomeSubtitle}>
          Finde Scharmaterial blitzschnell im Lager.
        </Text>

        <Text style={styles.inputLabel}>Was suchst du?</Text>
        <View style={styles.searchSection}>
          <TextInput
            style={styles.srcInput}
            placeholder="z.B. Akkuschrauber, Blachen..."
            placeholderTextColor="#888"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.srcButton} onPress={handleSearch}>
            <Text style={styles.srcButtonText}>🔍</Text>
          </TouchableOpacity>
        </View>

        {recentSearches.length > 0 && (
          <View style={styles.historyWrapper}>
            <Text style={styles.historyLabel}>Zuletzt gesucht</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.historyRow}
            >
              {recentSearches.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.historyTag}
                  onPress={() => handleQuickSearch(item)}
                >
                  <Text style={styles.historyTagText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
      <HeaderMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#fafafafa" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafafa",
  },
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
  headerLeftContainer: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerLogo: { width: 55, height: 55 },
  headerTitle: { color: "#fafafafa", fontSize: 24, fontWeight: "bold" },
  menuButton: { justifyContent: "center", alignItems: "center" },
  menuIconText: { color: "#fafafafa", fontSize: 34, fontWeight: "bold" },
  scrollContainer: { padding: 24, alignItems: "flex-start" },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#283583",
    marginTop: 20,
    width: "100%",
  },
  welcomeSubtitle: {
    fontSize: 15,
    color: "#000000",
    opacity: 0.6,
    marginTop: 6,
    marginBottom: 40,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 8,
  },
  searchSection: {
    flexDirection: "row",
    width: "100%",
    borderWidth: 2,
    borderColor: "#283583",
    borderRadius: 12,
    backgroundColor: "#fff",
    overflow: "hidden",
    marginBottom: 35,
  },
  srcInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#000000",
  },
  srcButton: {
    backgroundColor: "#283583",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  srcButtonText: { fontSize: 18 },
  historyLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000000",
    opacity: 0.7,
    marginBottom: 12,
  },
  historyWrapper: { width: "100%" },
  historyRow: { flexDirection: "row", gap: 10, paddingVertical: 4 },
  historyTag: {
    borderWidth: 1,
    borderColor: "#283583",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  historyTagText: { color: "#283583", fontSize: 14, fontWeight: "500" },
});
