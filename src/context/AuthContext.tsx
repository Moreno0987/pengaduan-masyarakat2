import { createContext, useContext, useEffect, useState } from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebase";

type Role = "admin" | "user" | null;

type AuthState = {
  user: User | null;
  role: Role;
};

type AuthContextType = {
  auth: AuthState;
  setAuth: (auth: AuthState) => void;
  logout: () => Promise<void>;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    role: null,
  });

  const [loading, setLoading] = useState(true);

  // 🔥 Sinkron dengan Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setAuthState({ user: null, role: null });
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const setAuth = (auth: AuthState) => {
    setAuthState(auth);
  };

  const logout = async () => {
    await auth.signOut();
    setAuthState({ user: null, role: null });
  };

  return (
    <AuthContext.Provider
      value={{
        auth: authState,
        setAuth,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
