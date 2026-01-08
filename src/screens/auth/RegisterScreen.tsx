import {
  View,
  Text,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { useState } from "react";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { AuthService } from "../../services/auth.service";

import { ref, set } from "firebase/database";
import { db } from "../../services/firebase";

export default function RegisterScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleRegister = async () => {
    if (!email || !password) {
      setError("Email dan password wajib diisi");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Format email tidak valid");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1️⃣ Register ke Firebase Auth
      const user = await AuthService.register(email, password);

      // 2️⃣ Simpan data user ke Realtime Database
      await set(ref(db, `users/${user.uid}`), {
        email,
        name: "User Baru",
        role: "user",
        createdAt: Date.now(),
      });

      Alert.alert("Berhasil", "Akun berhasil dibuat, silakan login", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      let message = "Registrasi gagal";

      if (error.code === "auth/email-already-in-use") {
        message = "Email sudah terdaftar";
      } else if (error.code === "auth/weak-password") {
        message = "Password terlalu lemah";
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
        <Text style={styles.title}>Register</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Input
          label="Email"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setError("");
          }}
          placeholder="email@gmail.com"
          autoCapitalize="none"
          editable={!loading}
        />

        <Input
          label="Password"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setError("");
          }}
          placeholder="Minimal 6 karakter"
          secureTextEntry={!showPassword}
          editable={!loading}
        />

        {/* Toggle Show / Hide Password */}
        <TouchableOpacity
          onPress={() => setShowPassword(!showPassword)}
          disabled={loading}
        >
          <Text style={styles.toggle}>
            {showPassword ? "Sembunyikan Password" : "Tampilkan Password"}
          </Text>
        </TouchableOpacity>

        <Button
          title={loading ? "Loading..." : "Daftar"}
          onPress={handleRegister}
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
  toggle: {
    color: "#2563eb",
    marginBottom: 12,
    textAlign: "right",
  },
  link: {
    marginTop: 16,
    color: "#2563eb",
    textAlign: "center",
  },
});
