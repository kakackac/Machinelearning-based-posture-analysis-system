import { NavLink, useNavigate, useLocation } from "react-router-dom";
import styled from "styled-components";
import { useAuth } from "../store/AuthContext";
import logoImg from "../assets/images/logo.png"; // 로고 이미지 경로

// ✅ 공통 폰트/굵기 토큰
const FONT_FAMILY =
  "var(--font-main, 'Pretendard', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif)";
const FONT_WEIGHT = 500;

const Header = styled.header`
  background: var(--color-white);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--header-h, 64px);
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;

  /* ✅ 네비 전체 기본 폰트 통일 */
  font-family: ${FONT_FAMILY};
  font-weight: ${FONT_WEIGHT};
`;

const LogoWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
`;

const LogoImage = styled.img`
  width: 32px;
  height: 32px;
  object-fit: contain;
`;

const LogoText = styled.span`
  font-size: 20px;
  font-weight: normal;
  font-family: "Juache", var(--font-main, "Pretendard", sans-serif);
`;

const Nav = styled.nav`
  display: flex;
  gap: 16px;
  align-items: center;
  font-family: ${FONT_FAMILY};
  font-weight: ${FONT_WEIGHT};
`;

const StyledLink = styled(NavLink)`
  text-decoration: none;
  color: #111;
  padding: 6px 8px;
  border-radius: 8px;
  font-family: ${FONT_FAMILY};
  font-weight: ${FONT_WEIGHT};
  font-size: 14px;

  &.active {
    border-bottom: none;
  }
`;

const CTAButton = styled.button`
  background: transparent;
  color: #111;
  border: none;
  padding: 6px 8px;
  border-radius: 8px;
  cursor: pointer;

  /* ✅ 마이페이지도 메뉴와 완전 동일 */
  font-family: ${FONT_FAMILY};
  font-weight: ${FONT_WEIGHT};
  font-size: 14px;
`;

const LogoutButton = styled.button`
  background: #111;
  color: #fff;
  border: none;
  padding: 8px 12px;
  border-radius: 999px;
  cursor: pointer;

  /* ✅ 로그아웃도 동일 폰트 */
  font-family: ${FONT_FAMILY};
  font-weight: ${FONT_WEIGHT};
  font-size: 14px;
`;

export default function NavBar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthed, logout } = useAuth();

  const toWithRedirect = (base, redirect) => {
    const next = encodeURIComponent(redirect || pathname || "/");
    navigate(`${base}?redirect=${next}`);
  };

  const guard = (to) => (e) => {
    if (!isAuthed) {
      e.preventDefault();
      toWithRedirect("/login", to);
    }
  };

  const goLogo = () => navigate("/");

  const handleMy = (e) => {
    e.preventDefault();
    if (!isAuthed) {
      toWithRedirect("/login", "/mypage");
    } else {
      navigate("/mypage");
    }
  };

  return (
    <Header>
      <LogoWrap onClick={goLogo}>
        <LogoImage src={logoImg} alt="logo" />
        <LogoText>바자길</LogoText>
      </LogoWrap>

      <Nav>
        <StyledLink to="/live" onClick={guard("/live")}>
          실시간 자세교정
        </StyledLink>
        <StyledLink to="/photo" onClick={guard("/photo")}>
          사진 분석
        </StyledLink>
        <StyledLink to="/session" onClick={guard("/session")}>
          리포트
        </StyledLink>
        <StyledLink to="/chatbot" onClick={guard("/chatbot")}>
          챗봇
        </StyledLink>
        <StyledLink to="/rank" onClick={guard("/rank")}>
          배지
        </StyledLink>

        <CTAButton onClick={handleMy}>
          {isAuthed ? "마이페이지" : "로그인"}
        </CTAButton>

        {isAuthed && <LogoutButton onClick={logout}>로그아웃</LogoutButton>}
      </Nav>
    </Header>
  );
}
