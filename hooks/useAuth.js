"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  checkIsAdmin,
  loginAdmin,
  logoutAdmin,
  subscribeToAuth,
} from "@/firebase/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      const admin = await checkIsAdmin(firebaseUser.uid);
      setUser(firebaseUser);
      setIsAdmin(admin);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = useCallback(async (email, password) => {
    const firebaseUser = await loginAdmin(email, password);
    setUser(firebaseUser);
    setIsAdmin(true);
    return firebaseUser;
  }, []);

  const logout = useCallback(async () => {
    await logoutAdmin();
    setUser(null);
    setIsAdmin(false);
    router.push("/login");
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      isAdmin,
      loading,
      login,
      logout,
    }),
    [user, isAdmin, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
