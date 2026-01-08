import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminDashboard from "../screens/admin/AdminDashboard";
import ComplaintDetailScreen from "../screens/admin/ComplaintDetailScreen";

export type AdminStackParamList = {
  Dashboard: undefined;
  ComplaintDetail: { complaintId?: string };
};

const Stack = createNativeStackNavigator<AdminStackParamList>();

export default function AdminNavigator() {
  return (
    <Stack.Navigator id="AdminStack">
      <Stack.Screen
        name="Dashboard"
        component={AdminDashboard}
        options={{ title: "Dashboard Admin" }}
      />
      <Stack.Screen
        name="ComplaintDetail"
        component={ComplaintDetailScreen}
        options={{ title: "Detail Pengaduan" }}
      />
    </Stack.Navigator>
  );
}
