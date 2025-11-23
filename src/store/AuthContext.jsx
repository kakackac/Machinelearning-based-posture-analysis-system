import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "../supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const signUp = async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
        },
      },
    });
    if (error) throw error;
    return data;
  };

  const updateUserName = async (name) => {
    const { data, error } = await supabase.auth.updateUser({
      data: { name },
    });
    if (error) throw error;
    return data;
  };

  const updateUserPassword = async (password) => {
    const { data, error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    return data;
  };

  const value = useMemo(
    () => ({
      session,
      user,
      login,
      logout,
      signUp,
      updateUserName,
      updateUserPassword,
      isAuthed: !!user,
    }),
    [session, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

export async function checkConsecutiveVisitOnLogin(userId) {
  // 1) 현재 기록 조회
  const { data: rec, error: fetchErr } = await supabase
    .from("user_record")
    .select("last_visit, consecutive_visit")
    .eq("user_id", userId)
    .single();
  if (fetchErr) throw fetchErr;

  // 2) 날짜 차이 계산 (UTC 기준 일 단위 비교)
  const today = new Date();
  const last = new Date(rec.last_visit);

  const toYMD = (d) =>
    `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getUTCDate()).padStart(2, "0")}`;

  const diffDays =
    (Date.parse(toYMD(today)) - Date.parse(toYMD(last))) /
    (1000 * 60 * 60 * 24);

  let next = rec.consecutive_visit;
  if (diffDays === 1) next += 1; // 어제
  else if (diffDays > 1) next = 1; // 어제 이전
  // diffDays === 0 (오늘) 이면 그대로 유지

  // 3) 갱신
  const { error: updErr } = await supabase
    .from("user_record")
    .update({ consecutive_visit: next, last_visit: new Date().toISOString() })
    .eq("user_id", userId);
  if (updErr) throw updErr;

  return next;
}
