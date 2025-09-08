import { Outlet, useLocation } from "react-router-dom";
import styled from "styled-components";
import NavBar from "../NavBar"; // ← 폴더 구조에 맞게 수정

const Main = styled.main`
  padding-top: var(--header-h);
  max-width: 1200px;
  margin: 0 auto;
  padding-left: 24px;
  padding-right: 24px;
`;

const SiteFooter = styled.footer`
  background: var(--color-green-dark, #2e7d32);
  color: white;
  text-align: center;
  padding: 40px 0;
  margin-top: 80px;
  font-size: 14px;
`;

export default function CommonLayout() {
  const { pathname } = useLocation();
  const hideFooter = pathname === "/"; // Home에서만 숨김

  return (
    <>
      <NavBar />
      <Main>
        <Outlet />
      </Main>
      {!hideFooter && (
        <SiteFooter>© {new Date().getFullYear()} Posture AI. All rights reserved.</SiteFooter>
      )}
    </>
  );
}