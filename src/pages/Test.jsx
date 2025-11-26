import React, { useState, useRef, useEffect } from "react";
import WebcamFeed from "../components/WebcamFeed";
import { predictPosture } from "../api";
import { supabase } from "../supabase";
import overlayImage from "../assets/images/overlay.png";
import { useAuth } from "../store/AuthContext";
import { useNavigate } from "react-router-dom";

const CALIBRATE_URL = "http://localhost:8000/calibrate";

const generateDefaultSessionName = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};

export default function Test() {
  const [phase, setPhase] = useState("idle");

  // 캘리브레이션 상태
  const [angles, setAngles] = useState({ shoulder: null, eye: null });
  const [calibMsg, setCalibMsg] = useState("");
  const stableStartRef = useRef(null);
  const [stableSeconds, setStableSeconds] = useState(0);
  const calibFramesRef = useRef([]);
  const MAX_CALIB_FRAMES = 120;
  const { user } = useAuth();
  const navigate = useNavigate();

  const [posture, setPosture] = useState("");
  const bufferRef = useRef([]);
  const MAX_BUFFER = 3;
  const [sessionPredictions, setSessionPredictions] = useState([]);

  //PIP 창
  const [pipOn, setPipOn] = useState(false);

  // analysis -> React 포즈  수신
  useEffect(() => {
    if (!window.electron) return;

    window.electron.onAnalysisPosture(async ({ flat }) => {
      try {
        // FastAPI 호출
        const res = await predictPosture(flat);
        const text = `${res.label_name} - ${res.suggestion}`;

        // 화면 업데이트
        setPosture(text);
        setSessionPredictions((prev) => [...prev, res]);

        // pip 창 갱신
        window.electron.send("pip-update", { text });

      } catch (err) {
        console.error("FastAPI 예측 오류:", err);
      }
    });
  }, []);


  useEffect(() => {
    if (!window.electron) return;

    window.electron.on("pip-closed", () => {
      setPipOn(false);

      // pip창이 닫히면 메인 창 다시 표시
      window.electron.send("show-main");
    });
  }, []);

  const openPipMode = () => {
    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
      const track = stream.getVideoTracks()[0];
      const deviceId = track.getSettings().deviceId;

      if (window.electron) {
        // PIP 창 띄우기
        window.electron.send("open-pip", { deviceId });

        // 백그라운드 분석 창 시작
        setTimeout(() => {
          window.electron.send("analysis-start", { deviceId });
        }, 300);

      }

      track.stop();
    });
  };



  // 소수점 첫째 자리 까지
  const fmt = (v) =>
    typeof v === "number" && Number.isFinite(v) ? v.toFixed(1) : "—";

  // x,y 좌표 추출
  const getXY = (flat, idx) => {
    const base = idx * 3;
    const x = flat?.[base],
      y = flat?.[base + 1];
    return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
  };

  // 각도 계산
  const angleDeg = (p1, p2) => {
    if (!p1 || !p2) return null;
    const dx = p2.x - p1.x,
      dy = p2.y - p1.y;
    let a = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (a < 0) a += 360;
    return a;
  };

  // 시작 버튼 클릭시 호출
  const startCalibration = () => {
    setPhase("calibrating");
    setCalibMsg("");
    setAngles({ shoulder: null, eye: null });
    setStableSeconds(0);
    stableStartRef.current = null;
    calibFramesRef.current = [];
    bufferRef.current = [];
    setSessionPredictions([]);
  };

  // 키포인트 감지될 때마다 호출
  const handleCalibration = async (flat) => {
    const L_SH = 11,
      R_SH = 12,
      L_EYE = 2,
      R_EYE = 5,
      L_EAR = 7,
      R_EAR = 8;

    // 어깨: 왼 -> 오른
    const lSh = getXY(flat, L_SH),
      rSh = getXY(flat, R_SH);
    let shoulder = angleDeg(lSh, rSh);

    // 눈: 왼 -> 오른, 없으면 귀로 대체
    let lEye = getXY(flat, L_EYE),
      rEye = getXY(flat, R_EYE);
    let eye = angleDeg(lEye, rEye);
    if (eye === null) {
      lEye = getXY(flat, L_EAR);
      rEye = getXY(flat, R_EAR);
      eye = angleDeg(lEye, rEye);
    }

    setAngles({ shoulder, eye });

    if (shoulder === null || eye === null) {
      stableStartRef.current = null;
      setStableSeconds(0);
      calibFramesRef.current = [];
      return;
    }

    // 안정성 판정
    const tol = 5; // 허용 오차
    const shoulderOK = Math.abs(shoulder - 180) <= tol; // 어깨 수평에 가까운지
    const eyeOK = Math.abs(eye - 180) <= tol; // 머리 수평에 가까운지
    const now = performance.now();

    if (shoulderOK && eyeOK) {
      if (stableStartRef.current === null) {
        // 안정 시작: 이전 프레임 버림
        stableStartRef.current = now;
        calibFramesRef.current = [];
      }
      // 3초 동안 유지
      const sec = (now - stableStartRef.current) / 1000;
      setStableSeconds(Math.min(3.1, sec));

      // 안정 중에만 프레임 누적
      calibFramesRef.current.push(flat);
      if (calibFramesRef.current.length > MAX_CALIB_FRAMES)
        calibFramesRef.current.shift();
    } else {
      stableStartRef.current = null;
      setStableSeconds(0);
      calibFramesRef.current = [];
    }

    // 3초 달성 시 서버 검증
    if (stableStartRef.current && (now - stableStartRef.current) / 1000 >= 3) {
      stableStartRef.current = null; // 중복 방지
      setCalibMsg("캘리브레이션 검증 중...");
      try {
        const res = await fetch(CALIBRATE_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ frames: calibFramesRef.current }),
        }).then((r) => r.json());

        // console.log("CALIB STATS:", res.stats);

        if (res?.pass) {
          setCalibMsg("캘리브레이션 완료!");
          setTimeout(() => setPhase("running"), 800); // 자세교정 모드
        } else {
          setCalibMsg("기준 불충족: 다시 정면을 맞춰주세요.");
          setStableSeconds(0);
          calibFramesRef.current = [];
        }
      } catch {
        setCalibMsg("네트워크 불안정: 로컬 판정으로 진행합니다.");
        setTimeout(() => setPhase("running"), 800);
      }
    }
  };
  const lastPredictTimeRef = useRef(0);

  const handleKeypoints = async (flat) => {

    if (phase === "calibrating") return handleCalibration(flat);
    if (phase !== "running") return;

    const now = performance.now();
    if (now - lastPredictTimeRef.current < 1000) {
      return; // 아직 1초 안 지났으니 이번 프레임은 건너뜀
    }
    lastPredictTimeRef.current = now;
    try {
      // 서버에 자세 예측 요청
      const res = await predictPosture(flat);
      const end = performance.now();
      // console.log("Frame delay:", (end - start).toFixed(2), "ms");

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
      const smoothedRes = bufferRef.current.find(
        (r) => String(r.label_code) === String(smoothedCode)
      );

      //결과 출력
      setPosture(`${smoothedRes.label_name} - ${smoothedRes.suggestion}`);
      setSessionPredictions((prev) => [...prev, smoothedRes]);

      // PIP로 텍스트 보내기
      if (window.electron) {
        window.electron.send("pip-update", {
          text: `${smoothedRes.label_name} - ${smoothedRes.suggestion}`,
        });
      }


    } catch {
      setPosture("에러 발생");
    }
  };

  const handleStopAndSave = async () => {
    setShowStopModal(false);

    // 로그인 체크
    if (!user) {
      alert("로그인 후 이용해 주세요.");
      setPhase("idle");
      setSessionPredictions([]);
      bufferRef.current = [];
      return;
    }

    if (sessionPredictions.length === 0) {
      alert("저장할 데이터가 없습니다.");
      setPhase("idle");
      setSessionPredictions([]);
      bufferRef.current = [];
      return;
    }

    try {
      const totalFrames = sessionPredictions.length;
      const GOOD_LABEL_CODE = 0;

      const correctFrames = sessionPredictions.filter(
        (p) => String(p.label_code) === String(GOOD_LABEL_CODE)
      ).length;

      const score =
        totalFrames > 0 ? Math.round((correctFrames / totalFrames) * 100) : 0;

      // 1) sessions 테이블에 세션 메타 저장
      const { data: sessionData, error: sessionError } = await supabase
        .from("sessions")
        .insert({
          duration_seconds: totalFrames,
          session_name: generateDefaultSessionName(),
          score,
          user_id: user.id,
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      const sessionId = sessionData.id;

      // 2) predictions 테이블에 프레임별 기록 저장
      const predictionRecords = sessionPredictions.map((p, index) => ({
        session_id: sessionId,
        timestamp_offset: index,
        predicted_class: p.label_code,
        confidence: p.confidence ?? null,
        probabilities: p.probabilities ?? null,
      }));

      const { error: predictionsError } = await supabase
        .from("predictions")
        .insert(predictionRecords);

      if (predictionsError) throw predictionsError;

      // 3) 상태 초기화 + 리포트 페이지로 이동
      setPhase("idle");
      setSessionPredictions([]);
      bufferRef.current = [];
      navigate(`/session/${sessionId}`);
    } catch (err) {
      console.error("세션 저장 실패:", err);
      alert("세션 저장에 실패했습니다: " + err.message);
      setPhase("idle");
      setSessionPredictions([]);
      bufferRef.current = [];
    }
  };

  const [showStopModal, setShowStopModal] = useState(false);

  const containerStyle = {
    minHeight: "100vh",
    width: "100%",
    backgroundColor: "var(--color-background)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "var(--padding-13xl)",
  };
  const cardStyle = {
    borderRadius: "var(--br-xl)",
    boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
    border: "4px solid var(--color-green-dark)",
    overflow: "hidden",
    backgroundColor: "var(--color-white)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "var(--padding-base)",
  };

  return (
    <div style={containerStyle}>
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

      {phase === "idle" && (
        <div style={{ ...cardStyle, padding: "48px 64px", gap: "16px" }}>
          <p style={{ fontSize: "var(--font-size-m)" }}>
            시작 전에 캘리브레이션을 진행합니다. 버튼을 눌러주세요.
          </p>
          <button
            onClick={startCalibration}
            style={{
              padding: "12px 20px",
              borderRadius: "12px",
              border: "none",
              cursor: "pointer",
              background: "var(--color-green-dark)",
              color: "var(--color-white)",
              fontWeight: 700,
              fontSize: "var(--font-size-m)",
            }}
          >
            캘리브레이션 시작
          </button>
        </div>
      )}

      {/* 캘리브레이션 */}
      {phase === "calibrating" && (
        <div style={{ ...cardStyle, width: 680, paddingBottom: 24 }}>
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
            <WebcamFeed
              onPoseDetected={handleKeypoints}
              stopSignal={!(phase === "calibrating" || phase === "running")}
            />
            {phase === "calibrating" && (
              <img
                src={overlayImage}
                alt="바른 자세 가이드라인"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  opacity: 0.5,
                  zIndex: 10,
                }}
              />
            )}
          </div>

          <h3
            style={{
              color: "var(--color-green-dark)",
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            캘리브레이션 중…
          </h3>
          <p style={{ fontSize: 16, margin: "6px 0" }}>
            어깨: <b>{fmt(angles.shoulder)}°</b> / 눈: <b>{fmt(angles.eye)}°</b>
          </p>
          <p style={{ fontSize: 15, color: "#555" }}>
            두 각도를 모두 <b>180° </b>로 <b>3초</b>간 유지하세요.
          </p>
          <p style={{ marginTop: 8, fontWeight: 700, color: "#333" }}>
            안정 시간: {fmt(stableSeconds)}초
          </p>
          {calibMsg && (
            <p style={{ marginTop: 10, color: "#1a7f37", fontWeight: "bold" }}>
              {calibMsg}
            </p>
          )}
        </div>
      )}

      {/* 자세교정 */}
      {phase === "running" && (
        <div style={{ ...cardStyle, width: 680, paddingBottom: 24 }}>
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
            <WebcamFeed
              onPoseDetected={handleKeypoints}
              stopSignal={!(phase === "calibrating" || phase === "running")}
            />

            {phase === "calibrating" && (
              <img
                src={overlayImage}
                alt="바른 자세 가이드라인"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  opacity: 0.5,
                  zIndex: 10,
                }}
              />
            )}
          </div>
          <h2
            style={{
              fontSize: "var(--font-size-l)",
              color: "var(--color-green-dark)",
              fontWeight: 600,
            }}
          >
            분석 결과: {posture}
          </h2>

          <div
            style={{
              marginTop: 16,
              display: "flex",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            {/* 분석 중단 버튼 */}
            <button
              onClick={() => setShowStopModal(true)}
              style={{
                padding: "10px 18px",
                borderRadius: "12px",
                background: "#EE0000",
                color: "white",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                minWidth: "130px",
              }}
            >
              분석 중단
            </button>

            {/* PIP 모드 버튼 */}
            <button
              onClick={() => {
                if (!pipOn) {
                  if (window.electron) window.electron.send("hide-main");
                  openPipMode();
                  setPipOn(true);
                } else {
                  if (window.electron) window.electron.send("pip-close");
                  if (window.electron) window.electron.send("show-main");
                  setPipOn(false);
                }
              }}
              style={{
                padding: "10px 18px",
                borderRadius: "12px",
                background: pipOn ? "#a3abf2ff" : "#444",
                color: "white",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                minWidth: "130px",
              }}
            >
              {pipOn ? "PIP 모드 종료" : "PIP 모드 실행"}
            </button>
          </div>

        </div>
      )}

      {/* 중단 확인 모달 */}
      {showStopModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999,
          }}
        >
          <div
            style={{
              background: "white",
              padding: "24px 30px",
              borderRadius: "12px",
              width: "360px",
              textAlign: "center",
              boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
            }}
          >
            <h3 style={{ marginBottom: 12, fontSize: "18px", fontWeight: 700 }}>
              자세 교정을 중단하시겠습니까?
            </h3>
            <p
              style={{ marginBottom: 20, fontSize: "15px", lineHeight: "1.4" }}
            >
              중단하면 카메라가 종료되고,
              <br />
              결과는 리포트 페이지에서 확인하실 수 있습니다.
            </p>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button
                onClick={() => setShowStopModal(false)}
                style={{
                  padding: "10px 20px",
                  borderRadius: "10px",
                  border: "1px solid #aaa",
                  background: "#f5f5f5",
                  cursor: "pointer",
                  fontWeight: 600,
                  width: "45%",
                }}
              >
                아니오
              </button>
              <button
                onClick={handleStopAndSave}
                style={{
                  padding: "10px 20px",
                  borderRadius: "10px",
                  background: "#EE0000",
                  color: "white",
                  fontWeight: 600,
                  border: "none",
                  cursor: "pointer",
                  width: "45%",
                }}
              >
                예
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}