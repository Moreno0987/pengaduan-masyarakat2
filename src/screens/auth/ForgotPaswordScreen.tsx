import {
  View,
  Text,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useState } from "react";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../services/firebase";

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleResetPassword = async () => {
    if (!email) {
      setError("Email wajib diisi");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await sendPasswordResetEmail(auth, email);

      Alert.alert(
        "Berhasil",
        "Link reset password telah dikirim ke email Anda",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      let message = "Gagal mengirim link reset";

      if (error.code === "auth/user-not-found") {
        message = "Email tidak terdaftar";
      } else if (error.code === "auth/invalid-email") {
        message = "Format email tidak valid";
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Lupa Password</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="email@gmail.com"
          autoCapitalize="none"
          editable={!loading}
        />

        <Button
          title={loading ? "Loading..." : "Kirim Link Reset"}
          onPress={handleResetPassword}
          loading={loading}
          disabled={loading}
        />

        <Text
          style={styles.link}
          onPress={() => !loading && navigation.goBack()}
        >
          Kembali ke Login
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
  },
  error: {
    color: "#dc2626",
    marginBottom: 12,
    textAlign: "center",
  },
  link: {
    marginTop: 16,
    color: "#2563eb",
    textAlign: "center",
  },
});
