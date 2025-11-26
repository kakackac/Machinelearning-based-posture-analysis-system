import { Outlet, useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import NavBar from "../NavBar";
import { useEffect } from "react";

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
  padding: 24px;
  margin-top: 32px;
`;

export default function CommonLayout() {
  const { pathname } = useLocation();
  const hideFooter = pathname === "/";
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "posture_go_live") {
        navigate("/live");  // 새로고침 없이 이동
      }
    };

    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [navigate]);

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