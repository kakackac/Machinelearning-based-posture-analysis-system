import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthed, setIsAuthed] = useState(() => {
    try { return localStorage.getItem("demo_isAuthed") === "true"; } catch { return false; }
  });

  useEffect(() => {
    try { localStorage.setItem("demo_isAuthed", String(isAuthed)); } catch {}
  }, [isAuthed]);

  const login = (email, password) => {
    // 프론트 데모: 어떤 입력이든 로그인 처리
    setIsAuthed(true);
    return true;
  };
  const logout = () => setIsAuthed(false);

  const value = useMemo(() => ({ isAuthed, login, logout }), [isAuthed]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}