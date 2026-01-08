import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean; // Opsional: untuk menampilkan spinner
  disabled?: boolean; // Opsional: untuk mematikan klik
};

export default function Button({ title, onPress, loading, disabled }: Props) {
  return (
    <TouchableOpacity
      style={[styles.button, (disabled || loading) && styles.buttonDisabled]}
      onPress={onPress}
      // Pastikan tombol tidak bisa diklik saat loading atau invalid
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text style={styles.text}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
    height: 48, // Tinggi tetap agar layout tidak goyang saat loading
    justifyContent: "center",
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: "#94a3b8", // Warna abu-abu saat mati
  },
  text: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },
});
