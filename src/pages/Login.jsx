import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../store/AuthContext";
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const redirectTo = params.get("redirect") || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    const ok = login(email, password);
    if (ok) navigate(redirectTo, { replace: true });
  };

  return (
    <main className="login-wrap">
      <form className="login-card" onSubmit={onSubmit}>
        <h2>로그인</h2>
        <input className="login-input" type="email" placeholder="이메일" value={email}
          onChange={(e)=>setEmail(e.target.value)} required/>
        <input className="login-input" type="password" placeholder="비밀번호" value={password}
          onChange={(e)=>setPassword(e.target.value)} required/>
        <button className="login-btn" type="submit">로그인</button>
        <p className="login-hint">비밀번호를 잊으셨나요? <Link to={"/forgot?redirect=" + encodeURIComponent(redirectTo)}>비밀번호 찾기</Link></p>
        <p className="login-hint">계정이 없으신가요? <Link to={"/signup?redirect=" + encodeURIComponent(redirectTo)}>회원가입</Link></p>
      </form>
    </main>
  );
}
