import React, { useRef, useEffect, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import { PoseLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { useNavigate } from "react-router-dom";
import {
  extractFeatures,
  normalizeFeatures,
  makePrediction,
} from "../featureUtils";
import { supabase } from "../supabaseClient";
import { useAuth } from "../store/AuthContext";
import "./Live.css";

// 초를 MM:SS 형식으로 변환하는 헬퍼 함수
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
};

// 현재 시간을 기본 세션 이름으로 생성하는 헬퍼 함수 (세션 단어 제거)
const generateDefaultSessionName = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`; // ' 세션' 제거
};

export default function Live() {
  // --- Refs and State ---
  const navigate = useNavigate();
  const { user } = useAuth();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [poseLandmarker, setPoseLandmarker] = useState(null);
  const [model, setModel] = useState(null);
  const [scaler, setScaler] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [sessionPredictions, setSessionPredictions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [analysisState, setAnalysisState] = useState("initial");
  // const [sessionName, setSessionName] = useState(''); // 세션 이름 상태 제거

  const poseClasses = [
    "바른 자세",
    "거북목",
    "어깨 기울어짐",
    "고개 숙임",
    "자세 구부정",
    "어깨 말림",
    "고개 꺾임",
  ];

  const poseClassesMessage = [
    "올바른 자세입니다.",
    "목이 앞으로 튀어나왔습니다.",
    "어깨가 기울어졌습니다.",
    "고개가 숙여졌습니다",
    "자세가 비뚤어졌습니다.",
    "어깨가 말렸습니다.",
    "고개가 꺾였습니다",
  ];

  // --- Initialization Effects ---
  useEffect(() => {
    const initializePose = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/mediapipe/pose_landmarker_lite.task",
          },
          runningMode: "VIDEO",
          numPoses: 1,
        });
        setPoseLandmarker(landmarker);
      } catch (err) {
        console.error("MediaPipe initialization error:", err);
        setError("MediaPipe initialization failed: " + err.message);
      }
    };
    initializePose();
  }, []);

  useEffect(() => {
    const loadModel = async () => {
      try {
        const [loadedModel, scalerResponse] = await Promise.all([
          tf.loadLayersModel("/model/model.json"),
          fetch("/assets/scaler.json").then((res) => res.json()),
        ]);
        setModel(loadedModel);
        setScaler(scalerResponse);
        setIsLoading(false);
      } catch (err) {
        console.error("Model loading failed: " + err.message);
        setIsLoading(false);
      }
    };
    loadModel();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      const startWebcam = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 800 },
              height: { ideal: 600 },
              facingMode: "user",
            },
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.onloadedmetadata = () => {
              videoRef.current.play().catch((err) => {
                console.error("Video play failed:", err);
                setError("Video play failed: " + err.message);
              });
            };
          }
        } catch (err) {
          console.error("Webcam access failed:", err);
          setError("Webcam access failed: " + err.message);
        }
      };
      startWebcam();
    }
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isLoading]);

  // --- Core Logic Effects ---
  useEffect(() => {
    let intervalId;
    if (analysisState === "playing" && poseLandmarker && model) {
      let lastTimestamp = 0;
      intervalId = setInterval(async () => {
        try {
          const video = videoRef.current;
          if (video.readyState >= 2) {
            const timestamp = performance.now();
            if (timestamp <= lastTimestamp) return;
            lastTimestamp = timestamp;
            const results = poseLandmarker.detectForVideo(
              video,
              Math.floor(timestamp)
            );
            if (results.landmarks && results.landmarks[0]) {
              const features = extractFeatures(results.landmarks[0]);
              const normalizedFeatures = normalizeFeatures(features, scaler);
              const predictionResult = await makePrediction(
                model,
                normalizedFeatures
              );
              setPrediction(predictionResult);
              setSessionPredictions((prev) => [...prev, predictionResult]);
            }
          }
        } catch (err) {
          console.error("Prediction error:", err);
        }
      }, 1000);
    }
    return () => clearInterval(intervalId);
  }, [analysisState, poseLandmarker, model, scaler]);

  useEffect(() => {
    if (isLoading) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext("2d");
    canvas.width = 800;
    canvas.height = 600;
    let animationFrameId;
    const drawLoop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (analysisState === "initial") {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#fff";
        ctx.font = "24px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
          "자세분석을 시작하세요!",
          canvas.width / 2,
          canvas.height / 2
        );
      } else {
        if (video.readyState >= 2 && video.videoWidth > 0) {
          ctx.save();
          ctx.scale(-1, 1);
          ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
          ctx.restore();
        }
        if (analysisState === "paused") {
          ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = "#fff";
          ctx.font = "24px Arial";
          ctx.textAlign = "center";
          ctx.fillText("일시정지됨", canvas.width / 2, canvas.height / 2);
        }
      }
      animationFrameId = requestAnimationFrame(drawLoop);
    };
    drawLoop();
    return () => cancelAnimationFrame(animationFrameId);
  }, [analysisState, isLoading]);

  // --- Button Handlers ---
  const handleStart = () => {
    setSessionPredictions([]);
    setPrediction(null);
    // setSessionName(generateDefaultSessionName()); // 세션 시작 시 기본 이름 설정 제거
    setAnalysisState("playing");
  };
  const handlePause = () => setAnalysisState("paused");
  const handleResume = () => setAnalysisState("playing");
  const handleSaveAndEnd = async () => {
    if (sessionPredictions.length === 0) {
      alert("저장할 데이터가 없습니다.");
      return;
    }

    // Calculate correct posture percentage
    const totalFrames = sessionPredictions.length;
    const correctPostureFrames = sessionPredictions.filter(
      (p) => p.class === 0 // Assuming 0 is "올바른 자세입니다."
    ).length;

    let score = 0;
    if (totalFrames > 0) {
      score = (correctPostureFrames / totalFrames) * 100;
      score = Math.round(score); // Round to the nearest integer
    }

    try {
      const { data: sessionData, error: sessionError } = await supabase
        .from("sessions")
        .insert({
          duration_seconds: sessionPredictions.length,
          session_name: generateDefaultSessionName(),
          score: score, // Add the calculated score here
          user_id: user.id,
        })
        .select()
        .single();
      if (sessionError) throw sessionError;
      const sessionId = sessionData.id;
      const predictionRecords = sessionPredictions.map((p, index) => ({
        session_id: sessionId,
        timestamp_offset: index,
        predicted_class: p.class,
        confidence: p.confidence,
        probabilities: p.probabilities,
      }));
      const { error: predictionsError } = await supabase
        .from("predictions")
        .insert(predictionRecords);
      if (predictionsError) throw predictionsError;
      navigate(`/session/${sessionId}`);
    } catch (error) {
      console.error("Failed to save session to Supabase:", error);
      alert("세션 저장에 실패했습니다: " + error.message);
    }
  };

  // --- Render Logic ---
  if (isLoading) return <div className="live-container">로딩중...</div>;
  if (error)
    return <div className="live-container error">오류 발생: {error}</div>;

  const elapsedTime = sessionPredictions.length;

  return (
    <div className="live-container">
      <h1>실시간 자세 분석</h1>

      {/* 세션 이름 입력 필드 제거 */}

      <div className="video-container">
        {/* 타이머 표시 */}
        <div
          className={`timer-container ${
            analysisState === "initial" ? "hidden" : ""
          }`}
        >
          <p>경과 시간: {formatTime(elapsedTime)}</p>
        </div>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{ display: "none" }}
        />
        <canvas ref={canvasRef} className="video-canvas" />
        <div className="recording-controls">
          {analysisState === "initial" && (
            <button onClick={handleStart} className="record-button start">
              ▶️ 분석 시작
            </button>
          )}
          {analysisState === "playing" && (
            <button onClick={handlePause} className="record-button stop">
              ⏸️ 일시 정지
            </button>
          )}
          {analysisState === "paused" && (
            <>
              <button onClick={handleResume} className="record-button start">
                ▶️ 다시 시작
              </button>
              <button onClick={handleSaveAndEnd} className="record-button save">
                💾 저장 & 종료
              </button>
            </>
          )}
        </div>
      </div>
      <div className="prediction-container">
        {prediction ? (
          <div>
            <h3>분석 결과</h3>
            <div className="prediction-result">
              <p>{poseClasses[prediction.class]}</p>
              <p>
                <strong>정확도:</strong>{" "}
                {(prediction.confidence * 100).toFixed(2)}%
              </p>
            </div>
            <div className="probabilities">
              <h4>자세 확률</h4>
              {prediction.probabilities.map((prob, index) => (
                <div key={index} className="probability-item">
                  <span>
                    {poseClasses[index]}: {(prob * 100).toFixed(2)}%
                  </span>
                  <div className="probability-bar">
                    <div
                      className="probability-fill"
                      style={{ width: `${prob * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p>
            {analysisState === "initial"
              ? "분석을 시작해주세요."
              : "자세 분석중..."}
          </p>
        )}
      </div>
    </div>
  );
}
