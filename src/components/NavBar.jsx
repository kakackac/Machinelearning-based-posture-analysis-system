import { NavLink, useNavigate, useLocation } from "react-router-dom";
import styled from "styled-components";
import { useAuth } from "../store/AuthContext";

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
`;

const LogoButton = styled.button`
  background: none;
  border: none;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
`;

const Nav = styled.nav`
  display: flex;
  gap: 16px;
  align-items: center;
`;

const StyledLink = styled(NavLink)`
  text-decoration: none;
  color: #111;
  padding: 6px 8px;
  border-radius: 8px;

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
  font-weight: 600;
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

  const handleSignup = (e) => {
    e.preventDefault();
    toWithRedirect("/signup", pathname);
  };

  return (
    <Header>
      <LogoButton onClick={goLogo}>로고</LogoButton>
      <Nav>
        <StyledLink to="/live" onClick={guard("/live")}>실시간 자세교정</StyledLink>
        <StyledLink to="/photo" onClick={guard("/photo")}>사진 분석</StyledLink>
        <StyledLink to="/report" onClick={guard("/report")}>리포트</StyledLink>
        <StyledLink to="/chatbot" onClick={guard("/chatbot")}>챗봇</StyledLink>
        <StyledLink to="/rank" onClick={guard("/rank")}>업적</StyledLink>

        <CTAButton onClick={handleMy}>{isAuthed ? "마이페이지" : "로그인"}</CTAButton>
{isAuthed && (
  <button
    onClick={logout}
    style={{
      background: "#111", color: "#fff",
      border: "none", padding: "8px 12px",
      borderRadius: 999, cursor: "pointer", fontWeight: 600
    }}
  >
    로그아웃
  </button>
)}
      </Nav>
    </Header>
  );
}