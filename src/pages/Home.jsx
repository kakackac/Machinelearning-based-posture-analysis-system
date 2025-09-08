import { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { useNavigate } from "react-router-dom";  // ✅ 라우팅 추가
import circle_1 from "../assets/images/circle_1.png";
import circle_2 from "../assets/images/circle_2.png";
import circle_3 from "../assets/images/circle_3.png";
import circle_4 from "../assets/images/circle_4.png";
import circle_5 from "../assets/images/circle_5.png";
import circle_7 from "../assets/images/circle_7.png";
import circle_8 from "../assets/images/circle_8.png";
import circle_9 from "../assets/images/circle_9.png";
import circle_10 from "../assets/images/circle_10.png";
import realtimeIcon from "../assets/images/realtime.png";
import photoIcon from "../assets/images/photo.png";
import reportIcon from "../assets/images/report.png";


const Wrapper = styled.div`
  height: 100vh;
  width: 100%;
  overflow: hidden;
`;

const Outer = styled.div`
  height: 100vh;
  width: 100%;
  overflow-y: auto;
  scroll-behavior: smooth;
  &::-webkit-scrollbar {
    display: none;
  }
`;

const Inner = styled.div`
  height: 100vh;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;

  &.first  { background: #b4d6f8ff; }
  &.second { background: #D3E4CD; }
  &.third  { background: #ffe4adff; }
  
`;


const Divider = styled.div`
  width: 100%;
  height: 5px;

  &.first {
    background: #b4d6f8ff;;
  }
  &.second {
    background: #ffe4adff;;
  }
`;



/*첫번째 화면*/
/* ===== 애니메이션 ===== */
const pulse = keyframes`
  0%,100% { transform: scale(1); opacity: 1; }
  50%     { transform: scale(1.02); opacity: .92; }
`;
const floatY = keyframes`
  0%,100% { transform: translateY(0); }
  50%     { transform: translateY(-6px); }
`;
const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
`;

/* ===== Reveal-once hook ===== */
function useRevealOnce() {
  const ref = useRef(null);
  const [show, setShow] = useState(true); // 기본값 true로 안전 시작
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return setShow(true);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShow(true); io.disconnect(); }
    }, { threshold: .2 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, show];
}


const FirstContainer = styled.div`
  position: relative;
  display: flex; flex-direction: column; align-items: center;
  gap: 2.2rem;
  width: 100%; max-width: 980px;
  padding: 2rem 1rem;
  opacity: ${p => (p.show ? 1 : 0)};
  transform: translateY(${p => (p.show ? 0 : "10px")});
  transition: opacity .7s ease, transform .7s ease;
`;

const FirstTitle = styled.h1`
  font-size: 1.9rem; font-weight: 800; line-height: 1.35;
  color: #1f2b24; text-align: center;
  background: rgba(255,255,255,.6);
  padding: .6rem 1rem; border-radius: 10px;
`;

const CircleWrap = styled.div`
  position: relative;
  width: min(520px, 78vw);
  aspect-ratio: 1/1;
  display: grid; place-items: center;

  &:before{
    content:""; position:absolute; inset:0;
    border-radius:999px; border:10px solid #fff;
    box-shadow: 0 8px 22px rgba(0,0,0,.08) inset;
    animation: ${pulse} 3.5s ease-in-out infinite;
  }
  &:after{
    content:""; position:absolute; inset:24px;
    border-radius:999px; border:10px solid #cfe3c6;
    animation: ${pulse} 3.5s ease-in-out infinite;
    animation-delay: .2s;
  }
`;

const IllustCircle = styled.div`
  position: relative; width:72%; aspect-ratio:1/1; border-radius:999px;
  background:#fff; display:grid; place-items:center; overflow:hidden;
  transition: transform .25s ease, box-shadow .25s ease;
  will-change: transform;
  img { width:86%; height:auto; transition: transform .25s ease; }

  /* hover tilt */
  &:hover {
    transform: perspective(800px) rotateX(3deg) rotateY(-3deg);
    box-shadow: 0 14px 24px rgba(0,0,0,.12);
  }
  &:hover img { transform: scale(1.015); }
`;

const BadgeIn = styled.div`

`;

/* 공통 배지 + 순차 페이드인 + 부유 */
const FloatBadge = styled.div`
  position: absolute;
  display: inline-flex; align-items: center; gap: .45rem;
  background:#fff; border-radius:10px; padding:.55rem .8rem;
  font-size:.95rem; color:#2b3a31; box-shadow:0 6px 16px rgba(0,0,0,.10);

  /* 순차등장 + 둥둥 */
  opacity: 0;
  animation: ${fadeInUp} .7s ease forwards, ${floatY} 4.8s ease-in-out infinite;
  b { color:#5aa06a; font-weight:900; margin-right:.1rem; }
`;

const FBLeft = styled(FloatBadge)`
  left:-10%; top:48%;
  animation-delay:.15s, 0s;
  @media (max-width:980px){ left:2%; top:85%; }
`;
const FBRightTop = styled(FloatBadge)`
  right:-8%; top:20%;
  animation-delay:.30s, 0s;
  @media (max-width:980px){ right:4%; top:6%; }
`;
const FBRightBottom = styled(FloatBadge)`
  right:-6%; bottom:14%;
  animation-delay:.45s, 0s;
  @media (max-width:980px){ right:4%; bottom:6%; }
`;

const StartButton = styled.button`
  position: relative; overflow: hidden;
  background:#8fbf96; color:#fff; padding:.95rem 1.8rem;
  border-radius:999px; border:none; cursor:pointer;
  font-size:1rem; font-weight:800;
  box-shadow:0 6px 14px rgba(0,0,0,.10);
  transition: transform .08s ease, filter .2s ease;
  &:hover{ filter:brightness(1.03); }
  &:active{ transform: translateY(1px); }
  &:after{
    content:""; position:absolute; left:50%; top:50%;
    width:0; height:0; transform: translate(-50%,-50%);
    background: rgba(255,255,255,.5); border-radius:50%;
    transition: width .45s ease, height .45s ease, opacity .6s ease;
    opacity:0;
  }
  &:active:after{ width: 260%; height: 260%; opacity: 0; }
`;


/* --- 두 번째 화면 컨테이너 --- */
const SecondContainer = styled.div`
  display: flex;
  flex-direction: column;   // 제목 + 카드 세로 배치
  align-items: center;
  gap: 3rem;
  max-width: 1200px;
  margin: 0 auto;
  padding: 4rem 2rem;
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  font-weight: bold;
  color: #333;
  text-align: center;
`;

const CardWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: stretch;
  gap: 2rem;
  width: 100%;
`;

const FeatureCard = styled.div`
  flex: 1;
  background: #ffffff;
  border-radius: 16px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 6px 12px rgba(0,0,0,0.1);
  transition: transform 0.2s ease-in-out;

  &:hover {
    transform: translateY(-6px);
  }

  img {
    width: 80px;
    height: 80px;
    margin-bottom: 1.2rem;
  }

  h3 {
    font-size: 1.5rem;
    font-weight: bold;
    margin-bottom: 1rem;
  }

  p {
    font-size: 1.1rem;
    line-height: 1.6;
    color: #555;
  }
`;

/* --- 세 번째 화면 컨테이너 --- */
const ThirdContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;
  max-width: 700px;
  margin: 0 auto;
  padding: 3rem 2rem;
  text-align: center;
  font-size: 1.1rem;
  line-height: 1.6;

  p {
    margin: 0.3rem 0;
  }

  .highlight {
    font-weight: bold;
    color: #333;
  }

  .action {
    color: #BAD6B0;
    font-weight: bold;
    cursor: pointer;
  }
`;

const TypingText = styled.p`
  font-size: 1.1rem;
  line-height: 1.6;
  text-align: center;
  white-space: pre-line; /* 줄바꿈 유지 */
  margin: 0.5rem 0;
`;

const ArrowSpan = styled.span`
  color: #00fff2ff;
  font-weight: 700;
  cursor: pointer;
  margin-left: 4px;
  user-select: none;
`;

export default function Home() {
  const outerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();
  const [revealRef, revealed] = useRevealOnce();

  // 이미지 번갈아 표시
  const images = [circle_1, circle_2, circle_5, circle_3, circle_7, 
                 circle_4, circle_8, circle_10, circle_9 ];
  const [imgIndex, setImgIndex] = useState(0);

  const textLines = [
    "어제는 2시간 31분 바른 자세로 앉아 있었어요",
    "오늘은 아직 시작하지 않으셨군요?\n바른 자세로 앉아볼까요?\n→",
    "이번주에 바른 자세로 앉은 시간은 총 12시간 39분이에요\n목표까지 5시간 21분 남았습니다.\n바른 자세로 앉아볼까요?\n→",
    "어제 다른 사람들이 바른자세로 앉은 시간은 2시간 12분이에요\n○○님도 할 수 있겠죠…\n→"
  ];

  const [displayedText, setDisplayedText] = useState(["", "", "", ""]);

  useEffect(() => {
  let line = 0;
  let char = 0;
  const tick = () => {
    // 이미 모든 줄이 끝났다면 정지
    if (line >= textLines.length) return;

    const curr = textLines[line];
    if (char < curr.length) {
      const nextChar = curr[char];
      // nextChar가 없으면(방어) 그냥 다음으로
      if (typeof nextChar === "string") {
        setDisplayedText(prev => {
          const copy = [...prev];
          copy[line] = (copy[line] || "") + nextChar;
          return copy;
        });
      }
      char += 1;
    } else {
      line += 1;
      char = 0;
      if (line >= textLines.length) {
        clearInterval(timer);
      }
    }
  };
  const timer = setInterval(tick, 50);
  return () => clearInterval(timer);
}, []);


  // ✅ 기존 스크롤 이벤트 유지
  useEffect(() => {
    const DIVIDER_HEIGHT = 5;
    const wheelHandler = (e) => {
      e.preventDefault();
      const { deltaY } = e;
      const { scrollTop } = outerRef.current;
      const pageHeight = window.innerHeight;

      if (deltaY > 0) {
        if (scrollTop >= 0 && scrollTop < pageHeight) {
          outerRef.current.scrollTo({
            top: pageHeight + DIVIDER_HEIGHT,
            behavior: "smooth",
          });
          setCurrentPage(2);
        } else if (scrollTop >= pageHeight && scrollTop < pageHeight * 2) {
          outerRef.current.scrollTo({
            top: pageHeight * 2 + DIVIDER_HEIGHT * 2,
            behavior: "smooth",
          });
          setCurrentPage(3);
        }
      } else {
        if (scrollTop >= pageHeight && scrollTop < pageHeight * 2) {
          outerRef.current.scrollTo({
            top: 0,
            behavior: "smooth",
          });
          setCurrentPage(1);
        } else if (scrollTop >= pageHeight * 2) {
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
  
  useEffect(() => {
    const interval = setInterval(() => {
      setImgIndex((prev) => (prev + 1) % images.length);
    }, 3000); // 3초마다 교체
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const DIVIDER_HEIGHT = 5;

    const wheelHandler = (e) => {
      e.preventDefault();
      const { deltaY } = e;
      const { scrollTop } = outerRef.current;
      const pageHeight = window.innerHeight;

      if (deltaY > 0) {
        if (scrollTop >= 0 && scrollTop < pageHeight) {
          outerRef.current.scrollTo({
            top: pageHeight + DIVIDER_HEIGHT,
            behavior: "smooth",
          });
          setCurrentPage(2);
        } else if (scrollTop >= pageHeight && scrollTop < pageHeight * 2) {
          outerRef.current.scrollTo({
            top: pageHeight * 2 + DIVIDER_HEIGHT * 2,
            behavior: "smooth",
          });
          setCurrentPage(3);
        }
      } else {
        if (scrollTop >= pageHeight && scrollTop < pageHeight * 2) {
          outerRef.current.scrollTo({
            top: 0,
            behavior: "smooth",
          });
          setCurrentPage(1);
        } else if (scrollTop >= pageHeight * 2) {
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


<Inner className="first">
  <FirstContainer ref={revealRef} show={revealed}>
    <FirstTitle>당신의 자세, AI가 실시간으로 분석해드립니다</FirstTitle>

    <div style={{ position: "relative" }}>
      <CircleWrap>
        <IllustCircle>
          <img src={images?.[imgIndex]} alt="Posture Illustration" />
        </IllustCircle>
      </CircleWrap>

      {/* 체크 배지 3개 */}
      <FBLeft><b>✓</b> 카메라 통해 자세 인식</FBLeft>
      <FBRightTop><b>✓</b> 잘못된 자세 실시간 탐지/알림</FBRightTop>
      <FBRightBottom><b>✓</b> 자세 습관 개선으로 편안함</FBRightBottom>
    </div>

    <StartButton onClick={() => navigate("/live")}>
      실시간 분석 시작하기
    </StartButton>
  </FirstContainer>
</Inner>



        <Divider className="first" />
        
        <Inner className="second">
          <SecondContainer>
            <SectionTitle>주요 기능</SectionTitle>

            <CardWrapper>
              <FeatureCard>
                <img src={realtimeIcon} alt="실시간 분석" />
                <h3>실시간 분석</h3>
                <p>카메라로 자세를<br/>실시간으로 체크합니다</p>
              </FeatureCard>

              <FeatureCard>
                <img src={photoIcon} alt="사진 분석" />
                <h3>사진 분석</h3>
                <p>한 장의 사진으로<br/>자세 개선 포인트를 진단합니다</p>
              </FeatureCard>

              <FeatureCard>
                <img src={reportIcon} alt="리포트" />
                <h3>리포트 & 피드백</h3>
                <p>점수와 분석 결과를 통해<br/>자세 습관을 개선할 수 있습니다</p>
              </FeatureCard>
            </CardWrapper>
          </SecondContainer>
        </Inner>

        <Divider className="second" />
         <Inner className="third">
  <div>
    {displayedText.map((line, idx) => {
      // 원본 문장에 화살표가 있었는지 (이건 고정)
      const originalHasArrow = textLines[idx].includes("→");
      // 현재까지 타이핑된 문자열에서 화살표 위치(없으면 -1)
      const arrowPos = line.indexOf("→");

      // 1) 애초에 화살표가 없는 문장: 그냥 출력
      if (!originalHasArrow) {
        return <TypingText key={idx}>{line}</TypingText>;
      }

      // 2) 화살표가 있는 문장:
      //    아직 화살표가 타이핑되지 않았다면(arrowPos === -1) → 앞부분만 출력
      if (arrowPos === -1) {
        return <TypingText key={idx}>{line}</TypingText>;
      }

      // 3) 화살표가 타이핑된 이후: 앞부분 + 클릭 가능한 화살표 + (있다면) 화살표 뒤 텍스트
      const before = line.slice(0, arrowPos);
      const after = line.slice(arrowPos + 1); // 뒤쪽이 아직 없으면 빈 문자열("")
      return (
        <TypingText key={idx}>
          {before}
          <ArrowSpan
            role="button"
            tabIndex={0}
            onClick={() => navigate("/live")}
            onKeyDown={(e) => (e.key === "Enter" ? navigate("/live") : null)}
            aria-label="실시간 교정으로 이동"
            title="실시간 교정으로 이동"
          >
            →
          </ArrowSpan>
          {after}
        </TypingText>
      );
    })}
  </div>
</Inner>
      </Outer>
    </Wrapper>
  );
};