import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import "./ForgotPassword.css";

/**
 * 화면 동작 개요
 * 1) 이름 + 이메일 입력 → 제출
 * 2) (실서비스에선 서버에서 검증 후) 임시 비밀번호 발급/표시
 * 3) 로그인 버튼으로 이동
 *
 * ※ 백엔드 연동:
 *  - 아래 mockIssueTempPassword 부분을 fetch로 교체하세요.
 *    예: const res = await fetch("/api/auth/issue-temp-password", { method:"POST", body: JSON.stringify({ name, email }) })
 *        const data = await res.json(); setTempPwd(data.tempPassword);
 */

export default function ForgotPassword() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const redirectTo = params.get("redirect") || "/";
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [tempPwd, setTempPwd] = useState(""); // 발급된 임시 비밀번호 (표시 단계 전환용)
  const [error, setError] = useState("");

  // 데모용: 임시 비밀번호 생성기 (백엔드로 대체 가능)
  const generateTempPassword = (len = 10) => {
    const chars =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@$%*?";
    return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join(
      ""
    );
  };

  // 데모용: 서버 통신 흉내 (실제 서비스에서는 제거하고 fetch로 교체)
  const mockIssueTempPassword = async ({ name, email }) => {
    // 간단한 유효성 검증 흉내
    await new Promise((r) => setTimeout(r, 600));
    if (!name || !email.includes("@")) {
      const err = new Error("가입 정보를 다시 확인해 주세요.");
      err.code = "VALIDATION";
      throw err;
    }
    // 정상 발급
    return { tempPassword: generateTempPassword(10) };
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // 실제 서비스에선 이 부분을 fetch 호출로 교체하세요.
      const { tempPassword } = await mockIssueTempPassword({ name, email });
      setTempPwd(tempPassword);
    } catch (err) {
      setError(err?.message || "임시 비밀번호 발급 중 오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(tempPwd);
      alert("임시 비밀번호가 복사되었습니다.");
    } catch {
      alert("복사에 실패했어요. 직접 선택해 복사해 주세요.");
    }
  };

  const goLogin = () =>
    navigate("/login?redirect=" + encodeURIComponent(redirectTo));

  return (
    <main className="fp-wrap">
      <form className="fp-card" onSubmit={onSubmit}>
        <h2 className="fp-title">비밀번호 찾기</h2>

        {!tempPwd ? (
          <>
            <p className="fp-guide">
              가입 시 입력하신 <strong>이름</strong>과 <strong>이메일</strong>을
              입력하면 <strong>임시 비밀번호</strong>를 발급해 드려요.
            </p>

            <label className="fp-label" htmlFor="name">이름</label>
            <input
              id="name"
              className="fp-input"
              type="text"
              placeholder="이름을 입력하세요"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label className="fp-label" htmlFor="email">이메일</label>
            <input
              id="email"
              className="fp-input"
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {error && <div className="fp-error">{error}</div>}

            <button className="fp-btn" type="submit" disabled={loading}>
              {loading ? "발급 중..." : "비밀번호 찾기"}
            </button>

            <p className="fp-hint">
              이미 기억나셨다면{" "}
              <Link to={"/login?redirect=" + encodeURIComponent(redirectTo)}>
                로그인
              </Link>
            </p>
          </>
        ) : (
          <>
            <div className="fp-success-title">회원님의 임시 비밀번호 입니다</div>

            <div className="fp-tempbox">
              <code className="fp-tempcode">{tempPwd}</code>
              <button type="button" className="fp-copy" onClick={copyToClipboard}>
                복사
              </button>
            </div>

            <p className="fp-note">
              ※ 안전을 위해 로그인 후 <strong>마이페이지 &gt; 비밀번호 변경</strong>에서
              새 비밀번호로 꼭 바꿔 주세요.
            </p>

            <button className="fp-btn" type="button" onClick={goLogin}>
              로그인
            </button>

            <p className="fp-hint">
              다른 계정으로 찾기{" "}
              <button
                type="button"
                className="fp-resend"
                onClick={() => {
                  setTempPwd("");
                  setName("");
                  setEmail("");
                }}
              >
                다시 시도
              </button>
            </p>
          </>
        )}
      </form>
    </main>
  );
}
