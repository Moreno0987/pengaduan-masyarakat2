import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import StatusBadge from "../../components/ui/StatusBadge";

// Firebase
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { firestore } from "../../services/firebase";

// Status
import { ComplaintStatus } from "../../constants/status";

// ==============================
// TYPES
// ==============================
interface ComplaintDetailScreenProps {
  route: {
    params: {
      id: string;
    };
  };
}

interface Complaint {
  title: string;
  description: string;
  images?: string[];
  status: ComplaintStatus;
  createdAt?: any;
  userId?: string;
}

interface User {
  name?: string;
  email?: string;
}

// ==============================
// COMPONENT
// ==============================
export default function ComplaintDetailScreen({
  route,
}: ComplaintDetailScreenProps) {
  const { id } = route.params;

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [reporter, setReporter] = useState<string>("Anonim");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // 🔹 Simulasi admin, ganti sesuai auth project kamu
  const isAdmin = true;

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const complaintRef = doc(firestore, "complaints", id);
        const complaintSnap = await getDoc(complaintRef);

        if (!complaintSnap.exists()) {
          Alert.alert("Error", "Pengaduan tidak ditemukan");
          return;
        }

        const complaintData = complaintSnap.data() as Complaint;
        setComplaint(complaintData);

        console.log("IMAGES DETAIL:", complaintData.images);
        console.log("FIRST IMAGE:", complaintData.images?.[0]);

        // Fetch reporter
        if (complaintData.userId) {
          const userRef = doc(firestore, "users", complaintData.userId);
          const userSnap = await getDoc(userRef);

          if (userSnap.exists()) {
            const userData = userSnap.data() as User;
            setReporter(userData.name || userData.email || "Anonim");
          }
        }
      } catch (err) {
        console.error("Fetch complaint error:", err);
        Alert.alert("Error", "Gagal mengambil detail pengaduan");
      } finally {
        setLoading(false);
      }
    };

    fetchComplaint();
  }, [id]);

  // ==============================
  // UPDATE STATUS ADMIN
  // ==============================
  const handleStatusChange = async (newStatus: ComplaintStatus) => {
    if (!complaint) return;

    Alert.alert("Konfirmasi", `Ubah status pengaduan menjadi "${newStatus}"?`, [
      { text: "Batal", style: "cancel" },
      {
        text: "Ya",
        onPress: async () => {
          try {
            setUpdating(true);
            const complaintRef = doc(firestore, "complaints", id);
            await updateDoc(complaintRef, { status: newStatus });

            setComplaint({ ...complaint, status: newStatus });
            Alert.alert("Sukses", "Status berhasil diperbarui");
          } catch (err) {
            console.error("Update status error:", err);
            Alert.alert("Error", "Gagal memperbarui status");
          } finally {
            setUpdating(false);
          }
        },
      },
    ]);
  };

  // ==============================
  // LOADING
  // ==============================
  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!complaint) return null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{complaint.title}</Text>

      <View style={styles.meta}>
        <StatusBadge status={complaint.status} />
        <Text style={styles.metaText}>
          {complaint.createdAt?.toDate
            ? complaint.createdAt.toDate().toLocaleString()
            : "Tanggal tidak tersedia"}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Deskripsi</Text>
        <Text style={styles.description}>{complaint.description}</Text>
      </View>

      {/* ===== IMAGE ===== */}
      {complaint.images && complaint.images.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bukti Gambar</Text>
          <Image
            source={{ uri: complaint.images[0] }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
      ) : (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bukti Gambar</Text>
          <Text style={{ color: "#999" }}>Belum ada gambar</Text>
        </View>
      )}

      {/* ===== UPDATE STATUS ADMIN ===== */}
      {isAdmin && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ubah Status Pengaduan</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {["pending", "diproses", "selesai"].map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => handleStatusChange(status as ComplaintStatus)}
                style={[
                  styles.statusButton,
                  complaint.status === status && styles.activeStatusButton,
                ]}
                disabled={updating}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    complaint.status === status &&
                      styles.activeStatusButtonText,
                  ]}
                >
                  {status.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* ===== REPORTER ===== */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pelapor</Text>
        <Text style={styles.reporter}>{reporter}</Text>
      </View>
    </ScrollView>
  );
}

// ==============================
// STYLES
// ==============================
const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: "#f4f4f5",
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 12,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  metaText: {
    fontSize: 12,
    color: "#666",
  },
  section: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  description: {
    fontSize: 14,
    color: "#444",
  },
  reporter: {
    fontSize: 14,
    fontWeight: "500",
    color: "#2563eb",
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginTop: 8,
  },
  statusButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: "#e0e0e0",
    borderRadius: 8,
  },
  activeStatusButton: {
    backgroundColor: "#2563eb",
  },
  statusButtonText: {
    color: "#333",
    fontWeight: "500",
  },
  activeStatusButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
