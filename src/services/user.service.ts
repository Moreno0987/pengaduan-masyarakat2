// services/user.service.ts
import { db } from "./firebase";
import { ref, get, update } from "firebase/database";

export const UserService = {
  // 🔹 Ambil data user berdasarkan ID (UID)
  getUserById: async (id: string) => {
    try {
      const userRef = ref(db, `users/${id}`);
      const snapshot = await get(userRef);

      if (snapshot.exists()) {
        return { id, ...snapshot.val() };
      } else {
        throw new Error("User tidak ditemukan");
      }
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // 🔹 Ambil ROLE user (admin / user)
  getUserRole: async (uid: string): Promise<string | null> => {
    try {
      const roleRef = ref(db, `users/${uid}/role`);
      const snapshot = await get(roleRef);

      if (snapshot.exists()) {
        return snapshot.val(); // "admin" | "user"
      }

      return null;
    } catch (error) {
      console.error("Gagal ambil role user:", error);
      return null;
    }
  },

  // 🔹 Ambil semua user
  getAllUsers: async () => {
    try {
      const usersRef = ref(db, "users");
      const snapshot = await get(usersRef);
      const users: any[] = [];

      if (snapshot.exists()) {
        const data = snapshot.val();
        for (const key in data) {
          users.push({ id: key, ...data[key] });
        }
      }

      return users;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // 🔹 Update profil user
  updateUser: async (id: string, data: any) => {
    try {
      const userRef = ref(db, `users/${id}`);
      await update(userRef, data);
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
};
