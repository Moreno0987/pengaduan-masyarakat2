import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { auth, firestore } from "../../services/firebase";

type Complaint = {
  id: string;
  title: string;
  description: string;
  status: "pending" | "process" | "done";
};

export default function MyComplaintScreen() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const user = auth.currentUser;

  // 🔥 AMBIL DATA DARI FIRESTORE
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(firestore, "complaints"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: Complaint[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Complaint, "id">),
      }));
      setComplaints(data);
    });

    return () => unsubscribe();
  }, []);

  // 🗑️ HAPUS DARI FIRESTORE
  const handleDelete = (id: string) => {
    Alert.alert(
      "Hapus Pengaduan",
      "Apakah Anda yakin ingin menghapus pengaduan ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(firestore, "complaints", id));
            } catch (error) {
              Alert.alert("Error", "Gagal menghapus pengaduan");
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: Complaint }) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.title}>{item.title}</Text>
        <TouchableOpacity onPress={() => handleDelete(item.id)}>
          <MaterialIcons name="delete" size={22} color="#e53935" />
        </TouchableOpacity>
      </View>

      <Text style={styles.description}>{item.description}</Text>

      <View style={styles.statusContainer}>
        <Text style={[styles.status, styles[item.status]]}>
          {item.status.toUpperCase()}
        </Text>
      </View>
    </View>
  );

  if (complaints.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <MaterialIcons name="inbox" size={64} color="#aaa" />
        <Text style={styles.emptyTitle}>Belum ada pengaduan</Text>
        <Text style={styles.emptyDesc}>
          Silakan buat pengaduan pertama Anda
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Pengaduan Saya</Text>

      <FlatList
        data={complaints}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f5f5" },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  title: { fontSize: 16, fontWeight: "600" },
  description: { marginTop: 6, color: "#666" },
  statusContainer: { marginTop: 10 },
  status: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
  },
  pending: { backgroundColor: "#fb8c00" },
  process: { backgroundColor: "#1e88e5" },
  done: { backgroundColor: "#43a047" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyTitle: { fontSize: 18, fontWeight: "bold", marginTop: 12 },
  emptyDesc: { textAlign: "center", marginTop: 6, color: "#777" },
});
