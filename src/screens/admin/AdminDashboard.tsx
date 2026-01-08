import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { auth, firestore } from "../../services/firebase";
import { User } from "firebase/auth";
import { UserService } from "../../services/user.service";

// Firestore
import { collection, onSnapshot } from "firebase/firestore";

// Navigation
import { useNavigation } from "@react-navigation/native";

// ✅ STATUS TERPUSAT
import { ComplaintStatus, STATUS } from "../../constants/status";

interface Complaint {
  id: string;
  title: string;
  status: ComplaintStatus;
}

export default function AdminDashboard() {
  const [admin, setAdmin] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    process: 0,
    resolved: 0,
    pending: 0,
    rejected: 0,
  });

  const navigation = useNavigation<any>();

  // 🔐 VALIDASI ADMIN
  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        setLoading(false);
        return;
      }

      const role = await UserService.getUserRole(user.uid);

      if (role !== "admin") {
        Alert.alert("Akses Ditolak", "Halaman ini khusus admin");
        await auth.signOut();
        return;
      }

      setAdmin(user);
      setLoading(false);
    });

    return unsubscribeAuth;
  }, []);

  // 🔹 FETCH PENGADUAN REAL-TIME
  useEffect(() => {
    const q = collection(firestore, "complaints");

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: Complaint[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Complaint, "id">),
      }));

      setComplaints(data);

      // 🔹 HITUNG STATISTIK
      const total = data.length;
      const pending = data.filter((c) => c.status === STATUS.PENDING).length;
      const process = data.filter((c) => c.status === STATUS.PROCESS).length;
      const resolved = data.filter((c) => c.status === STATUS.RESOLVED).length;
      const rejected = data.filter((c) => c.status === STATUS.REJECTED).length;

      setStats({ total, pending, process, resolved, rejected });
    });

    return unsubscribe;
  }, []);

  // 🔹 RENDER STATUS
  const renderStatus = (status: ComplaintStatus) => {
    switch (status) {
      case STATUS.PENDING:
        return "Baru";
      case STATUS.PROCESS:
        return "Diproses";
      case STATUS.RESOLVED:
        return "Selesai";
      case STATUS.REJECTED:
        return "Ditolak";
      default:
        return "Baru";
    }
  };

  const handlePressComplaint = (id: string) => {
    navigation.navigate("ComplaintDetail", { id });
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 8 }}>Validasi akses admin...</Text>
      </View>
    );
  }

  if (!admin) return null;

  return (
    <ScrollView style={styles.container}>
      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <View style={styles.profile}>
          <MaterialIcons name="account-circle" size={56} color="#2563eb" />
          <View>
            <Text style={styles.adminName}>{admin.displayName || "Admin"}</Text>
            <Text style={styles.adminEmail}>{admin.email}</Text>
          </View>
        </View>

        <TouchableOpacity>
          <MaterialIcons name="settings" size={24} color="#444" />
        </TouchableOpacity>
      </View>

      {/* ===== STATISTIK ===== */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialIcons name="assignment" size={28} color="#2563eb" />
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={styles.statCard}>
          <MaterialIcons name="hourglass-top" size={28} color="#f59e0b" />
          <Text style={styles.statNumber}>{stats.process}</Text>
          <Text style={styles.statLabel}>Diproses</Text>
        </View>

        <View style={styles.statCard}>
          <MaterialIcons name="check-circle" size={28} color="#16a34a" />
          <Text style={styles.statNumber}>{stats.resolved}</Text>
          <Text style={styles.statLabel}>Selesai</Text>
        </View>

        <View style={styles.statCard}>
          <MaterialIcons name="pending" size={28} color="#999" />
          <Text style={styles.statNumber}>{stats.pending}</Text>
          <Text style={styles.statLabel}>Baru</Text>
        </View>

        <View style={styles.statCard}>
          <MaterialIcons name="block" size={28} color="#dc2626" />
          <Text style={styles.statNumber}>{stats.rejected}</Text>
          <Text style={styles.statLabel}>Ditolak</Text>
        </View>
      </View>

      {/* ===== LIST PENGADUAN ===== */}
      <Text style={styles.sectionTitle}>Pengaduan Terbaru</Text>

      {complaints.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.complaintCard}
          onPress={() => handlePressComplaint(item.id)}
        >
          <MaterialIcons
            name="report"
            size={24}
            color="#dc2626"
            style={{ marginRight: 12 }}
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.complaintTitle}>{item.title}</Text>
            <Text style={styles.complaintStatus}>
              Status: {renderStatus(item.status)}
            </Text>
          </View>

          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f4f5",
    padding: 20,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  /* ===== HEADER ===== */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  adminName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  adminEmail: {
    fontSize: 13,
    color: "#555",
  },

  /* ===== STATS ===== */
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  statCard: {
    width: "31%",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    elevation: 3,
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 6,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
  },

  /* ===== LIST ===== */
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    color: "#111",
  },
  complaintCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  complaintTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  complaintStatus: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
});
