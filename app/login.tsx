import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    const cleanUsername = username.trim();

    if (!cleanUsername || !password) {
      setError("Bitte fülle alle Felder aus.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("http://api.mss.jubla-aarau.ch/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: cleanUsername,
          password: password,
        }),
      });

      const rawText = await response.text();
      if (!response.ok) {
        throw new Error(
          `Server-Fehler (${response.status}): ${rawText.substring(0, 100)}`,
        );
      }

      const data = JSON.parse(rawText);
      await SecureStore.setItemAsync("userToken", data.token);
      router.replace("/");
    } catch (err: any) {
      setError(err.message || "Etwas ist schiefgelaufen.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.loginFormWrapper}>
        <Image
          source={require("../assets/images/jublaaarau_logo_schwarz.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.titleWrapper}>
          <Text style={styles.titleMain}>
            <Text style={styles.titleBlue}>JBA-MSS</Text> Login
          </Text>
          <Text style={styles.subtitle}>Material-Such-System</Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Benutzername"
          placeholderTextColor="#888"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Passwort"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.footerText}>© 2026 Jungwacht Blauring Aarau</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fafafafa",
    paddingHorizontal: 32,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 75,
    position: "relative",
  },
  loginFormWrapper: {
    width: "100%",
    alignItems: "center",
  },
  logo: {
    width: 220,
    height: 140,
    marginBottom: 5,
  },
  titleWrapper: {
    alignItems: "center",
    marginBottom: 20,
  },
  titleMain: {
    fontSize: 32,
    color: "#000000",
    fontWeight: "300",
  },
  titleBlue: {
    color: "#283583",
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 13,
    color: "#000000",
    opacity: 0.7,
    marginTop: 2,
  },
  input: {
    width: "100%",
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#283583",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    fontSize: 16,
    color: "#000000",
  },
  errorText: {
    color: "#ff4a4a",
    marginBottom: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  button: {
    width: "100%",
    backgroundColor: "#283583",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  footerText: {
    position: "absolute",
    bottom: 30,
    fontSize: 12,
    color: "#000000",
    opacity: 0.4,
  },
});
