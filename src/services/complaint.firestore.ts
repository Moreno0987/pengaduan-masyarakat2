import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

import { firestore } from "./firebase";

export const ComplaintService = {
  // CREATE
  createComplaint: async (data: {
    title: string;
    description: string;
    images: string[];
    userId: string;
  }) => {
    const docRef = await addDoc(collection(firestore, "complaints"), {
      ...data,
      status: "pending",
      createdAt: serverTimestamp(),
    });

    return docRef.id;
  },

  // READ
  getAllComplaints: async () => {
    const snapshot = await getDocs(collection(firestore, "complaints"));
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  },

  // UPDATE
  updateComplaint: async (id: string, data: any) => {
    const ref = doc(firestore, "complaints", id);
    await updateDoc(ref, data);
  },

  // DELETE
  deleteComplaint: async (id: string) => {
    const ref = doc(firestore, "complaints", id);
    await deleteDoc(ref);
  },
};
