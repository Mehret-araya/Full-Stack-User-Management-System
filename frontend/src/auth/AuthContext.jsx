import { useCallback, useEffect, useState } from "react";
import { authApi } from "../services/api";
import { AuthContext } from "./context";

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;
    const handleUnauthorized = () => {
      setAdmin(null);
      setStatus("unauthenticated");
    };

    window.addEventListener("userspace:unauthorized", handleUnauthorized);
    authApi
      .get("/me")
      .then(({ data }) => {
        if (!active) return;
        setAdmin(data.admin);
        setStatus("authenticated");
      })
      .catch(() => {
        if (!active) return;
        setAdmin(null);
        setStatus("unauthenticated");
      });

    return () => {
      active = false;
      window.removeEventListener("userspace:unauthorized", handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await authApi.post("/login", credentials);
    setAdmin(data.admin);
    setStatus("authenticated");
    return data.admin;
  }, []);

  const logout = useCallback(async () => {
    await authApi.post("/logout");
    setAdmin(null);
    setStatus("unauthenticated");
  }, []);

  return (
    <AuthContext.Provider value={{ admin, status, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
