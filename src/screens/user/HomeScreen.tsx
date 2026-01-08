import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function HomeScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Aplikasi Pengaduan Masyarakat</Text>
        <Text style={styles.subtitle}>
          Sampaikan laporan Anda secara cepat dan transparan
        </Text>
      </View>

      {/* INFO */}
      <View style={styles.infoBox}>
        <MaterialIcons name="info-outline" size={22} color="#2563eb" />
        <Text style={styles.infoText}>
          Setiap pengaduan akan diverifikasi dan ditindaklanjuti oleh admin.
        </Text>
      </View>

      {/* CREATE */}
      <TouchableOpacity
        style={[styles.card, styles.primaryCard]}
        onPress={() => navigation.navigate("AddComplaint")}
      >
        <MaterialIcons name="post-add" size={36} color="#fff" />
        <Text style={styles.cardTitle}>Buat Pengaduan</Text>
        <Text style={styles.cardDesc}>
          Tambahkan laporan baru terkait permasalahan masyarakat
        </Text>
      </TouchableOpacity>

      {/* READ / UPDATE / DELETE */}
      <TouchableOpacity
        style={[styles.card, styles.secondaryCard]}
        onPress={() => navigation.navigate("MyComplaint")}
      >
        <MaterialIcons name="list-alt" size={36} color="#fff" />
        <Text style={styles.cardTitle}>Pengaduan Saya</Text>
        <Text style={styles.cardDesc}>
          Lihat, ubah, atau hapus pengaduan yang telah Anda buat
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0f172a",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#475569",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e0f2fe",
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
  },
  infoText: {
    marginLeft: 8,
    color: "#0369a1",
    fontSize: 13,
    flex: 1,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 5,
  },
  primaryCard: {
    backgroundColor: "#2563eb",
  },
  secondaryCard: {
    backgroundColor: "#16a34a",
  },
  cardTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 10,
  },
  cardDesc: {
    color: "#e5e7eb",
    fontSize: 13,
    marginTop: 4,
  },
});
