import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext";

export default function Header({ onOpenLogin }) {
  const navigate = useNavigate();
  const { isAuthed, logout } = useAuth();

  const items = [
    { key: "features", label: "기능", to: "/features" },
    { key: "report", label: "리포트", to: "/report" },
    { key: "live", label: "실시간", to: "/live" },
  ];

  const handleClick = (to) => (e) => {
    e.preventDefault();
    if (!isAuthed) {
      onOpenLogin?.();
    } else {
      navigate(to);
    }
  };

  const handleMyMenu = (e) => {
    e.preventDefault();
    if (!isAuthed) {
      onOpenLogin?.();
    } else {
      navigate("/mypage");
    }
  };

  return (
    <header style={h.root}>
      <Link to="/" style={h.logo}>
        <strong>POSTURE</strong>
      </Link>

      <nav style={h.nav}>
        {items.map((it) => (
          <a key={it.key} href={it.to} onClick={handleClick(it.to)} style={h.link}>
            {it.label}
          </a>
        ))}

        <a href={isAuthed ? "/mypage" : "/login"} onClick={handleMyMenu} style={h.cta}>
          {isAuthed ? "마이페이지" : "로그인"}
        </a>

        {isAuthed && (
          <button onClick={logout} style={h.logout}>로그아웃</button>
        )}
      </nav>
    </header>
  );
}

const h = {
  root: {
    position: "sticky",
    top: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 16px",
    background: "#ffffffcc",
    backdropFilter: "saturate(180%) blur(8px)",
    borderBottom: "1px solid #eee",
    zIndex: 10,
  },
  logo: { textDecoration: "none", color: "#111", fontSize: 18 },
  nav: { display: "flex", gap: 14, alignItems: "center" },
  link: { textDecoration: "none", color: "#222" },
  cta: {
    textDecoration: "none",
    color: "#fff",
    background: "#111",
    padding: "8px 12px",
    borderRadius: 999,
    fontWeight: 600,
  },
  logout: {
    background: "transparent",
    border: "1px solid #ddd",
    padding: "6px 10px",
    borderRadius: 999,
    cursor: "pointer",
  },
};