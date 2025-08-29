import { useEffect, useRef, useState } from "react";
import styled from "styled-components";

const Wrapper = styled.div`
  height: 100vh;
  overflow: hidden;
`;

const Outer = styled.div`
  height: 100vh;
  overflow-y: auto;
  scroll-behavior: smooth;
  &::-webkit-scrollbar {
    display: none; /* 스크롤바 숨김 */
  }
`;

const Inner = styled.div`
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;

  &.first {
    background: #fdfdfd;
  }
  &.second {
    background: #e3f2fd;
  }
  &.third {
    background: #fff3e0;
  }
`;

const Divider = styled.div`
  width: 100%;
  height: 5px;

  &.first {
    background: #90caf9;
  }
  &.second {
    background: #ffcc80;
  }
`;

export default function Home() {
  const outerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const DIVIDER_HEIGHT = 5;

    const wheelHandler = (e) => {
      e.preventDefault();
      const { deltaY } = e; // 스크롤 방향
      const { scrollTop } = outerRef.current; // 현재 스크롤 위치
      const pageHeight = window.innerHeight; // 한 화면 높이

      // 스크롤 내리기
      if (deltaY > 0) {
        if (scrollTop >= 0 && scrollTop < pageHeight) {
          // 현재 1페이지
          outerRef.current.scrollTo({
            top: pageHeight + DIVIDER_HEIGHT,
            behavior: "smooth",
          });
          setCurrentPage(2);
        } else if (scrollTop >= pageHeight && scrollTop < pageHeight * 2) {
          // 현재 2페이지
          outerRef.current.scrollTo({
            top: pageHeight * 2 + DIVIDER_HEIGHT * 2,
            behavior: "smooth",
          });
          setCurrentPage(3);
        } else {
          // 이미 3페이지 → 더 내려가지 않음
          outerRef.current.scrollTo({
            top: pageHeight * 2 + DIVIDER_HEIGHT * 2,
            behavior: "smooth",
          });
        }
      }
      // 스크롤 올리기
      else {
        if (scrollTop >= 0 && scrollTop < pageHeight) {
          // 현재 1페이지 → 그대로
          outerRef.current.scrollTo({
            top: 0,
            behavior: "smooth",
          });
        } else if (scrollTop >= pageHeight && scrollTop < pageHeight * 2) {
          // 현재 2페이지 → 1페이지로
          outerRef.current.scrollTo({
            top: 0,
            behavior: "smooth",
          });
          setCurrentPage(1);
        } else {
          // 현재 3페이지 → 2페이지로
          outerRef.current.scrollTo({
            top: pageHeight + DIVIDER_HEIGHT,
            behavior: "smooth",
          });
          setCurrentPage(2);
        }
      }
    };

    const outer = outerRef.current;
    outer.addEventListener("wheel", wheelHandler, { passive: false });
    return () => outer.removeEventListener("wheel", wheelHandler);
  }, []);

  return (
    <Wrapper>
      <Outer ref={outerRef}>
        <Inner className="first">첫 번째 화면</Inner>
        <Divider className="first" />
        <Inner className="second">두 번째 화면</Inner>
        <Divider className="second" />
        <Inner className="third">세 번째 화면</Inner>
      </Outer>
    </Wrapper>
  );
}
