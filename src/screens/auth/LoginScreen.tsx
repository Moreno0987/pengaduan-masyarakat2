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

import { ref, get } from "firebase/database";
import { db } from "../../services/firebase";

import { useAuth } from "../../context/AuthContext";
import { FirebaseError } from "firebase/app";

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { setAuth } = useAuth();

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email dan password wajib diisi");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Format email tidak valid");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1️⃣ Login Firebase Auth
      const user = await AuthService.login(email, password);

      // 2️⃣ Ambil role dari Realtime Database
      const snapshot = await get(ref(db, `users/${user.uid}`));

      if (!snapshot.exists()) {
        throw new Error("ROLE_NOT_FOUND");
      }

      const { role } = snapshot.val();

      if (role !== "admin" && role !== "user") {
        throw new Error("ROLE_INVALID");
      }

      // 3️⃣ Simpan ke Context
      setAuth({ user, role });

      Alert.alert("Login Berhasil", `Login sebagai ${role}`);
    } catch (error: any) {
      let message = "Login gagal";

      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/invalid-credential":
          case "auth/user-not-found":
          case "auth/wrong-password":
            message = "Email atau password salah";
            break;
          case "auth/too-many-requests":
            message = "Terlalu banyak percobaan login, coba lagi nanti";
            break;
        }
      } else if (error.message === "ROLE_NOT_FOUND") {
        message = "Akun belum memiliki role";
      } else if (error.message === "ROLE_INVALID") {
        message = "Role akun tidak valid";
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
        <Text style={styles.title}>Login</Text>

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
          placeholder="Masukkan password"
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
          title={loading ? "Loading..." : "Login"}
          onPress={handleLogin}
          loading={loading}
          disabled={loading}
        />

        <Text
          style={styles.link}
          onPress={() => !loading && navigation.navigate("Register")}
        >
          Daftar Akun
        </Text>

        <Text
          style={styles.link}
          onPress={() => !loading && navigation.navigate("ForgotPassword")}
        >
          Lupa Password?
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
    marginTop: 12,
    color: "#2563eb",
    textAlign: "center",
  },
});
