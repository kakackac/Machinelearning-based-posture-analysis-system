import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth, checkConsecutiveVisitOnLogin } from "../store/AuthContext";
import "./Login.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const redirectTo = params.get("redirect") || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data } = await login(email, password);
      await checkConsecutiveVisitOnLogin(data.user.id);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-wrap">
      <form className="login-card" onSubmit={onSubmit}>
        <h2>로그인</h2>
        {error && <p className="login-error">{error}</p>}
        <input
          className="login-input"
          type="email"
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="login-input"
          type="password"
          placeholder="비밀번호"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="login-btn" type="submit" disabled={loading}>
          {loading ? "로그인 중..." : "로그인"}
        </button>
        <p className="login-hint">
          비밀번호를 잊으셨나요?{" "}
          <Link to={"/forgot?redirect=" + encodeURIComponent(redirectTo)}>
            비밀번호 찾기
          </Link>
        </p>
        <p className="login-hint">
          계정이 없으신가요?{" "}
          <Link to={"/signup?redirect=" + encodeURIComponent(redirectTo)}>
            회원가입
          </Link>
        </p>
      </form>
    </main>
  );
}
