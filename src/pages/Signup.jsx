import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../store/AuthContext";
import './Signup.css';

export default function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const redirectTo = params.get("redirect") || "/";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    if (password !== password2) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }
    const ok = login(email, password);
    if (ok) navigate(redirectTo, { replace: true });
  };

  return (
    <main className="signup-wrap">
      <form className="signup-card" onSubmit={onSubmit}>
        <h2>회원가입</h2>
        <label>이름</label>
        <input className="signup-input" value={name} onChange={(e)=>setName(e.target.value)} placeholder="이름" />
        <label>이메일</label>
        <input className="signup-input" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="example@email.com" required/>
        <label>비밀번호</label>
        <input className="signup-input" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="8자 이상" required/>
        <label>비밀번호 확인</label>
        <input className="signup-input" type="password" value={password2} onChange={(e)=>setPassword2(e.target.value)} placeholder="비밀번호 재입력" required/>
        {error && <p className="signup-error">{error}</p>}
        <button className="signup-btn" type="submit">가입하기</button>
        <p className="signup-hint">이미 계정이 있으신가요? <Link to={"/login?redirect=" + encodeURIComponent(redirectTo)}>로그인</Link></p>
      </form>
    </main>
  );
}
