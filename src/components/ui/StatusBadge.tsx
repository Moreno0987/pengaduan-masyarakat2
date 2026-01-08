import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { ComplaintStatus } from "../../constants/status";

interface StatusBadgeProps {
  status: ComplaintStatus;
}

// 🔹 konfigurasi badge
const STATUS_CONFIG: Record<
  ComplaintStatus,
  { label: string; bg: string; text: string }
> = {
  pending: {
    label: "Menunggu",
    bg: "#FEF3C7",
    text: "#92400E",
  },
  process: {
    label: "Diproses",
    bg: "#DBEAFE",
    text: "#1E40AF",
  },
  resolved: {
    label: "Selesai",
    bg: "#DCFCE7",
    text: "#166534",
  },
  rejected: {
    label: "Ditolak",
    bg: "#FEE2E2",
    text: "#991B1B",
  },
};

// 🔹 mapping dari Firestore status string ke STATUS_CONFIG key
const mapStatus = (status: string): ComplaintStatus => {
  switch (status.toLowerCase()) {
    case "pending":
      return "pending";
    case "diproses":
    case "process":
      return "process";
    case "selesai":
    case "resolved":
      return "resolved";
    case "ditolak":
    case "rejected":
      return "rejected";
    default:
      return "pending"; // fallback aman
  }
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const safeStatus = mapStatus(status);
  const config = STATUS_CONFIG[safeStatus];

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.text }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
