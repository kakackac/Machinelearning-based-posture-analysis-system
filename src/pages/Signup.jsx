import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../store/AuthContext";
import './Login.css'; // Reuse login styles

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password, name);
      setSuccess(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main className="login-wrap">
        <div className="login-card">
          <h2>회원가입 성공</h2>
          <p>입력하신 이메일 주소로 인증 메일을 보냈습니다. 메일을 확인하고 계속 진행해주세요.</p>
          <Link to="/login" className="login-btn">로그인 페이지로</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="login-wrap">
      <form className="login-card" onSubmit={onSubmit}>
        <h2>회원가입</h2>
        {error && <p className="login-error">{error}</p>}
        <input className="login-input" type="text" placeholder="이름" value={name}
          onChange={(e) => setName(e.target.value)} required />
        <input className="login-input" type="email" placeholder="이메일" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input className="login-input" type="password" placeholder="비밀번호" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        <input className="login-input" type="password" placeholder="비밀번호 확인" value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)} required />
        <button className="login-btn" type="submit" disabled={loading}>
          {loading ? '가입하는 중...' : '회원가입'}
        </button>
        <p className="login-hint">이미 계정이 있으신가요? <Link to="/login">로그인</Link></p>
      </form>
    </main>
  );
}