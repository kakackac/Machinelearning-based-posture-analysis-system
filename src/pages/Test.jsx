import React, { useState, useRef, useEffect } from "react";
import WebcamFeed from "../components/WebcamFeed";
import { predictPosture } from "../api";
import { supabase } from "../supabase";

export default function Test() {
  const [posture, setPosture] = useState("측정 대기 중");
  const [analysisState, setAnalysisState] = useState("initial"); // 'initial' | 'playing' | 'stopped'
  const [elapsedSec, setElapsedSec] = useState(0);

  const bufferRef = useRef([]); // 최근 결과 버퍼
  const timerRef = useRef(null); // 타이머 setInterval 핸들
  const runningRef = useRef(false); // 측정 중 여부(핫패스 체크용)
  const MAX_BUFFER = 5;

  // 초 → MM:SS
  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  };

  // 측정 시작
  const handleStart = () => {
    bufferRef.current = [];
    setPosture("측정 중...");
    setElapsedSec(0);
    setAnalysisState("playing");
    runningRef.current = true;

    // 1초 타이머
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
  };

  // 측정 종료
  const handleStop = async () => {
    runningRef.current = false;
    setAnalysisState("stopped");
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    try {
      // 1) 현재 로그인 유저 id
      const { data: userResp, error: authErr } = await supabase.auth.getUser();
      if (authErr) throw authErr;
      const userId = userResp?.user?.id;
      if (!userId) throw new Error("로그인 상태가 아닙니다.");

      const seconds = elapsedSec; // 이번 분석 시간(초)

      // 2) user_record 저장
      const { data: rec, error: recErr } = await supabase
        .from("user_record")
        .select("id,total_good_time")
        .eq("user_id", userId)
        .maybeSingle();
      if (recErr) throw recErr;

      const next = (rec.total_good_time ?? 0) + seconds;
      const { error: updateErr } = await supabase
        .from("user_record")
        .update({ total_good_time: next })
        .eq("id", rec.id);
      if (updateErr) throw updateErr;

      setPosture(`자세 측정 종료`);
    } catch (e) {
      console.error(e);
      setPosture("저장 오류가 발생했습니다.");
      alert(e.message ?? "저장 중 오류가 발생했습니다.");
    }
  };

  // 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // WebcamFeed → 키포인트 수신 핸들러
  const handleKeypoints = async (keypoints) => {
    // playing 상태가 아니면 무시
    if (!runningRef.current) return;

    const start = performance.now();
    try {
      // FastAPI에 좌표 보내서 예측 결과 받기
      const res = await predictPosture(keypoints);
      const end = performance.now();
      const delay = (end - start).toFixed(2);
      console.log("Frame delay:", delay, "ms");

      // 최근 결과 버퍼에 추가
      bufferRef.current.push(res);
      if (bufferRef.current.length > MAX_BUFFER) bufferRef.current.shift();

      // 최빈값(5개 예측 중 가장 많이 나온 라벨값 선택)으로 상태 업데이트
      const freq = {};
      bufferRef.current.forEach((r) => {
        freq[r.label_code] = (freq[r.label_code] || 0) + 1;
      });
      const smoothedCode = Object.entries(freq).sort(
        (a, b) => b[1] - a[1]
      )[0][0];
      const smoothedRes = [...bufferRef.current]
        .reverse()
        .find((r) => String(r.label_code) === String(smoothedCode));

      // 결과 출력
      if (smoothedRes) {
        setPosture(`${smoothedRes.label_name} - ${smoothedRes.suggestion}`);
      }
    } catch (e) {
      console.error(e);
      setPosture("에러 발생");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "var(--color-background)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "var(--padding-13xl)",
      }}
    >
      <h1
        style={{
          fontSize: "var(--font-size-xxl)",
          marginBottom: "var(--gap-13xl)",
          color: "var(--color-black)",
          fontWeight: "bold",
        }}
      >
        실시간 자세 교정
      </h1>

      <div
        style={{
          borderRadius: "var(--br-xl)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          border: "4px solid var(--color-green-dark)",
          overflow: "hidden",
          backgroundColor: "var(--color-white)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "var(--padding-base)",
          gap: "12px",
        }}
      >
        {/* 비디오 영역 */}
        <div
          style={{
            width: "640px",
            height: "480px",
            borderRadius: "var(--br-mini)",
            overflow: "hidden",
            marginBottom: "var(--gap-base)",
            position: "relative",
          }}
        >
          <WebcamFeed onPoseDetected={handleKeypoints} />

          {/* 타이머 배지 */}
          {analysisState !== "initial" && (
            <div
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                padding: "6px 10px",
                background: "rgba(0,0,0,0.6)",
                color: "#fff",
                borderRadius: 8,
                fontSize: 14,
              }}
            >
              경과 시간: {formatTime(elapsedSec)}
            </div>
          )}
        </div>

        {/* 분석 결과 */}
        <h2
          style={{
            fontSize: "var(--font-size-l)",
            color: "var(--color-green-dark)",
            fontWeight: 600,
            minHeight: 28,
          }}
        >
          분석 결과: {posture}
        </h2>

        {/* 컨트롤 버튼 */}
        <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
          {analysisState !== "playing" ? (
            <button
              onClick={handleStart}
              style={{
                padding: "10px 16px",
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                background: "var(--color-green-dark)",
                color: "#fff",
                fontWeight: 600,
              }}
            >
              ▶️ 분석 시작
            </button>
          ) : (
            <button
              onClick={handleStop}
              style={{
                padding: "10px 16px",
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                background: "#d9534f",
                color: "#fff",
                fontWeight: 600,
              }}
            >
              ⏹️ 분석 종료
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
