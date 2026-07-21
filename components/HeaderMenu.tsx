import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

interface HeaderMenuProps {
  visible: boolean;
  onClose: () => void;
}

export default function HeaderMenu({ visible, onClose }: HeaderMenuProps) {
  const router = useRouter();

  const handleNavigateHome = () => {
    onClose();
    router.push("/");
  };

  const handleLogout = async () => {
    onClose();
    await SecureStore.deleteItemAsync("userToken");
    router.replace("/login");
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <View style={styles.menuContainer}>
          <View style={styles.menuHeader}>
            <Text style={styles.menuTitle}>MENÜ</Text>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.closeText}>X</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleNavigateHome}
          >
            <Text style={styles.menuItemText}>Startseite</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    flexDirection: "row",
  },
  backdrop: {
    flex: 1,
  },
  menuContainer: {
    width: "65%",
    backgroundColor: "#283583",
    height: "100%",
    paddingTop: 55,
    paddingHorizontal: 24,
  },
  menuHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  menuTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  closeText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    marginVertical: 14,
  },
  menuItem: {
    paddingVertical: 10,
  },
  menuItemText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  logoutText: {
    color: "#ff6b6b",
    fontSize: 16,
    fontWeight: "bold",
  },
});
