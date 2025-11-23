import { useEffect, useRef, useState, useCallback } from "react";
import styled, { keyframes } from "styled-components";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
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
import { useAuth } from "../store/AuthContext";
/* ===== 레이아웃 ===== */
const Wrapper = styled.div`
  min-height: 100vh;
  position: relative;

  /* 전체 폭 꽉 채우기 */
  left: 50%;
  right: 50%;
  margin-left: calc(-50vw + 0px);
  margin-right: calc(-50vw + 0px);
  width: 100vw;

  overflow: hidden;
`;

const Outer = styled.div`
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  position: relative;
`;

/* page 값에 따라 수직 이동 */
const Stack = styled.div`
  height: 100%;
  width: 100%;
  will-change: transform;
  transform: translateY(${(p) => `-${p.page * 100}vh`});
  transition: transform 700ms ease;
`;

/* 각 섹션 */
const Inner = styled.section`
  height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;

  &.first {
    background: #b4d6f8ff;
  }
  &.second {
    background: #d3e4cd;
  }
  &.third {
    background: #ffe4adff;
  }
`;

/* ===== 구분 라인 ===== */
const Divider = styled.div`
  width: 100vw;
  pointer-events: none;
`;

/* ===== 애니메이션 ===== */
const pulse = keyframes`0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.02);opacity:.92}}`;
const floatY = keyframes`0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}`;
const fadeInUp = keyframes`from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`;
const fadeSwap = keyframes`0%{opacity:0;transform:translateY(6px)}10%{opacity:1;transform:translateY(0)}90%{opacity:1}100%{opacity:0;transform:translateY(-6px)}}`;

/* ===== Reveal-once ===== */
function useRevealOnce() {
  const ref = useRef(null);
  const [show, setShow] = useState(true);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return setShow(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, show];
}

/* ===== 1번째 화면 ===== */
const FirstContainer = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center; /* 세로 중앙 */
  align-items: center; /* 가로 중앙 */
  width: 100%;
  max-width: 980px;
  height: 100%; /* 부모(Inner) 높이 꽉 채움 */
  gap: 1.5rem;
  padding: 0; /* 여백 제거 */
  opacity: ${(p) => (p.show ? 1 : 0)};
  transform: translateY(${(p) => (p.show ? 0 : "10px")});
  transition: opacity 0.7s ease, transform 0.7s ease;
`;

const FirstTitle = styled.h1`
  font-size: 2.2rem;
  font-weight: 800;
  line-height: 1.35;
  color: #1f2b24;
  text-align: center;
  background: rgba(255, 255, 255, 0.6);
  padding: 0.8rem 1.2rem;
  border-radius: 12px;
`;

const CircleWrap = styled.div`
  position: relative;
  width: min(420px, 70vw);
  aspect-ratio: 1/1;
  display: grid;
  place-items: center;
  &:before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 999px;
    border: 8px solid #fff;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08) inset;
    animation: ${pulse} 3.5s ease-in-out infinite;
  }
  &:after {
    content: "";
    position: absolute;
    inset: 18px;
    border-radius: 999px;
    border: 8px solid #cfe3c6;
    animation: ${pulse} 3.5s ease-in-out infinite;
    animation-delay: 0.2s;
  }
`;

const IllustCircle = styled.div`
  position: relative;
  width: 72%;
  aspect-ratio: 1/1;
  border-radius: 999px;
  background: #fff;
  display: grid;
  place-items: center;
  overflow: hidden;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  will-change: transform;
  img {
    width: 86%;
    height: auto;
    transition: transform 0.25s ease;
  }
  &:hover {
    transform: perspective(800px) rotateX(3deg) rotateY(-3deg);
    box-shadow: 0 14px 24px rgba(0, 0, 0, 0.12);
  }
  &:hover img {
    transform: scale(1.015);
  }
`;

const FloatBadge = styled.div`
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  background: #fff;
  border-radius: 10px;
  padding: 0.55rem 0.8rem;
  font-size: 0.95rem;
  color: #2b3a31;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
  opacity: 0;
  animation: ${fadeInUp} 0.7s ease forwards, ${floatY} 4.8s ease-in-out infinite;
  b {
    color: #5aa06a;
    font-weight: 900;
    margin-right: 0.1rem;
  }
`;
const FBLeft = styled(FloatBadge)`
  left: -10%;
  top: 40%;
  animation-delay: 0.15s, 0s;
  @media (max-width: 980px) {
    left: 2%;
    top: 70%;
  }
`;
const FBRightTop = styled(FloatBadge)`
  right: -8%;
  top: 10%;
  animation-delay: 0.3s, 0s;
  @media (max-width: 980px) {
    right: 4%;
    top: 4%;
  }
`;
const FBRightBottom = styled(FloatBadge)`
  right: -6%;
  bottom: 10%;
  animation-delay: 0.45s, 0s;
  @media (max-width: 980px) {
    right: 4%;
    bottom: 10%;
  }
`;

const StartButton = styled.button`
  position: relative;
  margin-top: 1rem;
  overflow: hidden;
  background: #8fbf96;
  color: #fff;
  padding: 0.95rem 1.8rem;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 800;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.1);
  transition: transform 0.08s ease, filter 0.2s ease;
  &:hover {
    filter: brightness(1.03);
  }
  &:active {
    transform: translateY(1px);
  }
  &:after {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    width: 0;
    height: 0;
    transform: translate(-50%, -50%);
    background: rgba(255, 255, 255, 0.5);
    border-radius: 50%;
    transition: width 0.45s ease, height 0.45s ease, opacity 0.6s ease;
    opacity: 0;
  }
  &:active:after {
    width: 260%;
    height: 260%;
    opacity: 0;
  }
`;

/* ===== 2번째 화면 ===== */
const SecondContainer = styled.div`
  display: flex;
  flex-direction: column;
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
  background: #fff;
  border-radius: 16px;
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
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

/* ===== 3번째 화면 (동기부여형) ===== */
const ThirdContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.6rem;
  width: min(980px, 92vw);
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
`;
const MotivGrid = styled.div`
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 1.6rem;
  width: 100%;
  align-items: stretch;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;
const QuoteBoard = styled.div`
  background: #fff;
  border-radius: 16px;
  padding: 2rem 1.6rem;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 220px;
  position: relative;
  overflow: hidden;
`;
const QuoteText = styled.p`
  font-size: 1.4rem;
  font-weight: 800;
  color: #2b2b2b;
  line-height: 1.5;
  letter-spacing: -0.2px;
  white-space: pre-line;
  margin: 0;
  /* animation: ${fadeSwap} 3s ease-in-out both; */
  animation: ${fadeInUp} 0.5s ease-out;
`;
const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1.2rem;
  justify-content: center;
`;
const Chip = styled.span`
  background: ${(p) =>
    p.type === "streak"
      ? "#ffcf5b"
      : p.type === "goal"
      ? "#b4d6f8"
      : "#d3e4cd"};
  color: #1f2b24;
  font-weight: 800;
  font-size: 0.95rem;
  padding: 0.5rem 0.8rem;
  border-radius: 999px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
`;
const SideCard = styled.div`
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.95),
    rgba(255, 255, 255, 0.9)
  );
  border-radius: 16px;
  padding: 1.6rem;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
`;
const Mascot = styled.div`
  width: 140px;
  height: 140px;
  border-radius: 999px;
  background: #fff;
  display: grid;
  place-items: center;
  box-shadow: inset 0 6px 18px rgba(0, 0, 0, 0.06);
  animation: ${floatY} 5s ease-in-out infinite;
  svg {
    width: 74%;
    height: 74%;
  }
`;
const SmallTitle = styled.p`
  font-weight: 900;
  font-size: 1.05rem;
  color: #2b2b2b;
  margin: 1rem 0 0.6rem 0;
`;
const MiniMeter = styled.div`
  width: 100%;
  height: 10px;
  background: #eee;
  border-radius: 999px;
  overflow: hidden;
  > span {
    display: block;
    height: 100%;
    width: ${(p) => p.ratio || 0}%;
    background: #8fbf96;
  }
`;
const CTA = styled.button`
  margin-top: 1rem;
  width: 100%;
  background: #00bfa5;
  color: #fff;
  font-weight: 900;
  border: none;
  border-radius: 12px;
  padding: 0.9rem 1rem;
  cursor: pointer;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
  transition: transform 0.08s ease, filter 0.2s ease;
  &:hover {
    filter: brightness(1.03);
  }
  &:active {
    transform: translateY(1px);
  }
`;
const DimNote = styled.p`
  font-size: 0.95rem;
  color: rgba(0, 0, 0, 0.55);
  margin: 0.2rem 0 0 0;
`;

export default function Home() {
  const navigate = useNavigate();
  const { isAuthed } = useAuth();
  /* ======= Home에서만 스크롤바 숨기기 ======= */
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll || "";
    };
  }, []);

  /* ======= 섹션 페이징 상태 ======= */
  const [page, setPage] = useState(0);
  const numPages = 3;
  const isAnimatingRef = useRef(false);
  const touchStartYRef = useRef(null);
  const lastIntentRef = useRef(0);
  const [quotes, setQuotes] = useState([]);

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const goToPage = useCallback((next) => {
    const now = Date.now();
    if (isAnimatingRef.current || now - lastIntentRef.current < 500) return;
    isAnimatingRef.current = true;
    lastIntentRef.current = now;

    setPage((prev) => clamp(next, 0, numPages - 1));

    setTimeout(() => {
      isAnimatingRef.current = false;
    }, 700);
  }, []);

  /* ======= 입력 핸들러 ======= */
  useEffect(() => {
    const onWheel = (e) => {
      e.preventDefault();
      const dy = e.deltaY || 0;
      if (Math.abs(dy) < 8) return;
      if (dy > 0) goToPage(page + 1);
      else goToPage(page - 1);
    };

    const onKey = (e) => {
      if (["ArrowDown", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        goToPage(page + 1);
      }
      if (["ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        goToPage(page - 1);
      }
      if (e.key === "Home") {
        e.preventDefault();
        goToPage(0);
      }
      if (e.key === "End") {
        e.preventDefault();
        goToPage(numPages - 1);
      }
    };

    const onTouchStart = (e) => {
      if (!e.touches || !e.touches[0]) return;
      touchStartYRef.current = e.touches[0].clientY;
    };
    const onTouchMove = (e) => {
      if (touchStartYRef.current == null || !e.touches || !e.touches[0]) return;
      const dy = touchStartYRef.current - e.touches[0].clientY;
      if (Math.abs(dy) < 40) return;
      e.preventDefault();
      if (dy > 0) goToPage(page + 1);
      else goToPage(page - 1);
      touchStartYRef.current = null;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [page, goToPage]);

  useEffect(() => {}, [page]);

  /* ===== 1번째 화면 이미지 순환 ===== */
  const images = [
    circle_1,
    circle_2,
    circle_5,
    circle_3,
    circle_7,
    circle_4,
    circle_8,
    circle_10,
    circle_9,
  ];
  const [imgIndex, setImgIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(
      () => setImgIndex((p) => (p + 1) % images.length),
      3000
    );
    return () => clearInterval(interval);
  }, [images.length]);

  /* ===== 3번째 화면: 동기부여 문구 로테이션 ===== */
  const [qIndex, setQIndex] = useState(0);
  useEffect(() => {
    if (quotes.length <= 1) {
      setQIndex(0);
      return;
    }
    const t = setInterval(
      () => setQIndex((i) => (i + 1) % quotes.length),
      3000
    );
    return () => clearInterval(t);
  }, [quotes.length]);

  /* 가짜 수치 */
  const [streak, setStreak] = useState(3);
  const [goalMin, setGoalMin] = useState(60);
  const [doneMin, setDoneMin] = useState(12);
  useEffect(() => {
    const id = setTimeout(() => {
      setDoneMin((m) => Math.min(goalMin, m + 1));
    }, 1500);
    return () => clearTimeout(id);
  }, [goalMin]);
  const ratio = Math.min(100, Math.round((doneMin / goalMin) * 100));

  /* 첫 화면 등장 애니메이션용 */
  const [revealRef, revealed] = useRevealOnce();

  // 어제 바른 자세 시간 → 첫 번째 문구에 반영
  useEffect(() => {
    // 비로그인: 안내 문구 1개짜리 배열
    if (!isAuthed) {
      setQuotes(["지금 로그인하고 첫 기록을 남겨볼까요?"]);
      return;
    }

    // 로그인: 어제 sessions 합산해서 문구 생성
    (async () => {
      try {
        const {
          data: { user },
          error: userErr,
        } = await supabase.auth.getUser();
        if (userErr || !user) throw userErr || new Error("no user");

        const userId = user.id;

        const now = new Date();
        const startOfToday = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate()
        );
        const startOfYesterday = new Date(
          startOfToday.getTime() - 24 * 60 * 60 * 1000
        );

        const { data, error } = await supabase
          .from("sessions")
          .select("duration_seconds, created_at")
          .eq("user_id", userId)
          .gte("created_at", startOfYesterday.toISOString())
          .lt("created_at", startOfToday.toISOString());

        if (error) throw error;

        const totalSec =
          data?.reduce((sum, row) => sum + (row.duration_seconds ?? 0), 0) ?? 0;

        const formatHM = (sec) => {
          const h = Math.floor(sec / 3600);
          const m = Math.floor((sec % 3600) / 60);
          if (h > 0) return `${h}시간 ${m}분`;
          return `${m}분`;
        };

        let mainQuote;
        if (totalSec > 0) {
          mainQuote =
            `어제는 ${formatHM(totalSec)} 바른 자세로 앉아 있었어요.\n` +
            "오늘은 아직 시작하지 않으셨군요?\n바른 자세로 앉아볼까요?";
        } else {
          mainQuote =
            "어제는 바른 자세 기록이 없어요.\n오늘은 첫 기록을 남겨볼까요?";
        }

        // ✅ 전체 quotes 배열을 실제 문구로만 구성
        setQuotes([mainQuote]);
      } catch (e) {
        console.error("어제 자세 시간 조회 실패:", e);
        setQuotes([
          "어제 기록을 불러오지 못했어요.\n잠시 후 다시 시도해 주세요.",
        ]);
      }
    })();
  }, [isAuthed]);

  return (
    <Wrapper>
      <Outer>
        <Stack page={page}>
          {/* 1번째 화면 */}
          <Inner className="first">
            <FirstContainer ref={revealRef} show={revealed}>
              <FirstTitle>
                당신의 자세, AI가 실시간으로 분석해드립니다
              </FirstTitle>
              <div style={{ position: "relative" }}>
                <CircleWrap>
                  <IllustCircle>
                    <img src={images[imgIndex]} alt="Posture Illustration" />
                  </IllustCircle>
                </CircleWrap>
                <FBLeft>
                  <b>✓</b> 카메라 통해 자세 인식
                </FBLeft>
                <FBRightTop>
                  <b>✓</b> 잘못된 자세 실시간 탐지/알림
                </FBRightTop>
                <FBRightBottom>
                  <b>✓</b> 자세 습관 개선으로 편안함
                </FBRightBottom>
              </div>
              <StartButton
                onClick={() => {
                  if (isAuthed) navigate("/live");
                  else navigate("/login?redirect=/live");
                }}
              >
                실시간 분석 시작하기
              </StartButton>
            </FirstContainer>
          </Inner>

          <Divider />

          {/* 2번째 화면 */}
          <Inner className="second">
            <SecondContainer>
              <SectionTitle>주요 기능</SectionTitle>
              <CardWrapper>
                <FeatureCard>
                  <img src={realtimeIcon} alt="실시간 분석" />
                  <h3>실시간 분석</h3>
                  <p>
                    카메라로 자세를
                    <br />
                    실시간으로 체크합니다
                  </p>
                </FeatureCard>
                <FeatureCard>
                  <img src={photoIcon} alt="사진 분석" />
                  <h3>사진 분석</h3>
                  <p>
                    한 장의 사진으로
                    <br />
                    자세 개선 포인트를
                    <br />
                    진단합니다
                  </p>
                </FeatureCard>
                <FeatureCard>
                  <img src={reportIcon} alt="리포트" />
                  <h3>
                    리포트 <br />& <br />
                    피드백
                  </h3>
                  <p>
                    점수와 분석 결과를
                    <br />
                    통해 자세 습관을
                    <br />
                    개선할 수 있습니다
                  </p>
                </FeatureCard>
              </CardWrapper>
            </SecondContainer>
          </Inner>

          <Divider />

          {/* 3번째 화면 */}
          <Inner className="third">
            <ThirdContainer>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.2fr .8fr",
                  gap: "1.6rem",
                  width: "100%",
                  alignItems: "stretch",
                }}
              >
                {/* 좌측: 문구 보드 */}
                <QuoteBoard>
                  {quotes.length > 0 && (
                    <QuoteText key={qIndex}>{quotes[qIndex]}</QuoteText>
                  )}
                  <Chips>
                    <Chip type="streak">연속 {streak}일</Chip>
                    <Chip type="goal">오늘 목표 {goalMin}분</Chip>
                    <Chip type="done">진행 {doneMin}분</Chip>
                  </Chips>
                </QuoteBoard>

                {/* 우측: 캐릭터 + 미니 진행도 + CTA */}
                <SideCard>
                  <Mascot aria-hidden>
                    <svg
                      viewBox="0 0 120 120"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle cx="60" cy="40" r="20" fill="#FFE3A3" />
                      <rect
                        x="38"
                        y="58"
                        width="44"
                        height="32"
                        rx="8"
                        fill="#8FBF96"
                      />
                      <rect
                        x="50"
                        y="90"
                        width="20"
                        height="10"
                        rx="3"
                        fill="#2b3a31"
                      />
                      <circle cx="52" cy="38" r="3" fill="#2b3a31" />
                      <circle cx="68" cy="38" r="3" fill="#2b3a31" />
                      <path
                        d="M52,46 C58,50 62,50 68,46"
                        stroke="#2b3a31"
                        strokeWidth="3"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </Mascot>

                  <SmallTitle>오늘의 목표에 한 걸음!!!</SmallTitle>
                  <MiniMeter ratio={ratio}>
                    <span />
                  </MiniMeter>
                  <DimNote>
                    {doneMin}분 / {goalMin}분
                  </DimNote>

                  <CTA
                    onClick={() => {
                      if (isAuthed) navigate("/live");
                      else navigate("/login?redirect=/live");
                    }}
                  >
                    지금 바로 바른 자세 시작하기
                  </CTA>
                </SideCard>
              </div>
            </ThirdContainer>
          </Inner>
        </Stack>
      </Outer>
    </Wrapper>
  );
}
