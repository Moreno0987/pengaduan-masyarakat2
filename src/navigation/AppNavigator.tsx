import { View, ActivityIndicator } from "react-native";
import { useAuth } from "../context/AuthContext";

import AuthNavigator from "./AuthNavigator";
import AdminNavigator from "./AdminNavigator";
import UserNavigator from "./UserNavigator";

export default function AppNavigator() {
  const { auth, loading } = useAuth();

  // ⏳ Tunggu Firebase & Context siap
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // ❌ Belum login
  if (!auth.user) {
    return <AuthNavigator />;
  }

  // ✅ Login + role admin
  if (auth.role === "admin") {
    return <AdminNavigator />;
  }

  // ✅ Login + role user
  if (auth.role === "user") {
    return <UserNavigator />;
  }

  // ❌ fallback safety
  return <AuthNavigator />;
}
