import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import "./ForgotPassword.css";

export default function ForgotPassword() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const redirectTo = params.get("redirect") || "/";
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    // 실제 전송 로직 자리
    setSent(true);
  };

  return (
    <main className="fp-wrap">
      <form className="fp-card" onSubmit={onSubmit}>
        <h2 className="fp-title">비밀번호 찾기</h2>

        {!sent ? (
          <>
            <p className="fp-guide">
              가입하신 이메일을 입력하시면 비밀번호 재설정 링크를 보내드려요.
            </p>

            <input
              className="fp-input"
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button className="fp-btn" type="submit">
              재설정 메일 보내기
            </button>

            <p className="fp-hint">
              비밀번호를 기억하셨나요?{" "}
              <Link to={"/login?redirect=" + encodeURIComponent(redirectTo)}>
                로그인
              </Link>
            </p>
          </>
        ) : (
          <>
            <div className="fp-success">
              입력하신 주소로 비밀번호 재설정 안내를 보냈습니다. 메일함을 확인해 주세요.
            </div>

            <button
              className="fp-btn"
              type="button"
              onClick={() =>
                navigate("/login?redirect=" + encodeURIComponent(redirectTo))
              }
            >
              로그인 화면으로
            </button>

            <p className="fp-hint">
              메일이 오지 않았다면 스팸함을 확인하거나{" "}
              <button
                type="button"
                className="fp-resend"
                onClick={() => setSent(false)}
              >
                다시 보내기
              </button>
            </p>
          </>
        )}
      </form>
    </main>
  );
}
