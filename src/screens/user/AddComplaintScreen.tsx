import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
  TouchableOpacity,
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import { MaterialIcons } from "@expo/vector-icons";

// 🔥 Firebase
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { onAuthStateChanged } from "firebase/auth";
import { auth, firestore, storage } from "../../services/firebase";

// UI
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

export default function AddComplaintScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  /* ================= AUTH READY ================= */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      console.log("AUTH READY:", user?.uid);
      setUid(user?.uid ?? null);
    });
    return unsub;
  }, []);

  /* ================= IMAGE PICKER ================= */
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (err) {
      console.log("IMAGE PICK ERROR:", err);
      Alert.alert("Error", "Gagal memilih gambar");
    }
  };

  /* ================= URI → BLOB (EXPO SAFE) ================= */
  const uriToBlob = (uri: string): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = () => resolve(xhr.response);
      xhr.onerror = () => reject(new Error("Blob failed"));
      xhr.responseType = "blob";
      xhr.open("GET", uri, true);
      xhr.send(null);
    });
  };

  /* ================= UPLOAD IMAGE ================= */
  const uploadImage = async (uri: string) => {
    if (!uid) throw new Error("Auth belum siap");

    console.log("UPLOAD START:", uri);

    const blob = await uriToBlob(uri);
    const fileRef = ref(storage, `complaints/${uid}/${Date.now()}.jpg`);

    await uploadBytes(fileRef, blob);

    // @ts-ignore
    blob.close?.();

    const url = await getDownloadURL(fileRef);
    console.log("UPLOAD SUCCESS:", url);

    return url;
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    console.log("AUTH CHECK:", uid);

    if (!uid) {
      Alert.alert("Auth", "User belum siap, coba ulangi");
      return;
    }

    if (!title || !description || !image) {
      Alert.alert("Validasi", "Semua field & 1 gambar wajib diisi");
      return;
    }

    setLoading(true);

    try {
      const imageUrl = await uploadImage(image);

      await addDoc(collection(firestore, "complaints"), {
        title: title.trim(),
        description: description.trim(),
        images: [imageUrl], // ✅ WAJIB ARRAY (SESUI RULES)
        userId: uid, // ✅ UID LOGIN
        status: "pending", // ✅ HARUS "pending"
        createdAt: serverTimestamp(), // ✅ FIRESTORE TIMESTAMP
      });

      setTitle("");
      setDescription("");
      setImage(null);

      Alert.alert("Sukses", "Pengaduan berhasil dikirim");
    } catch (err: any) {
      console.log("SUBMIT ERROR:", err);
      Alert.alert("Gagal", err.message || "Upload gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Buat Pengaduan</Text>

        <Input label="Judul" value={title} onChangeText={setTitle} />

        <Input
          label="Deskripsi"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Text style={styles.section}>Bukti Gambar (1)</Text>

        <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
          <MaterialIcons name="add-photo-alternate" size={30} color="#555" />
          <Text>Pilih Gambar</Text>
        </TouchableOpacity>

        {image && <Image source={{ uri: image }} style={styles.image} />}

        <Button
          title="Kirim Pengaduan"
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { padding: 24 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  section: { marginVertical: 10, fontWeight: "600" },
  uploadBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
    marginBottom: 10,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginBottom: 16,
  },
});
