import React, { useRef, useEffect, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import { PoseLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import {
  extractFeatures,
  normalizeFeatures,
  makePrediction,
} from "../featureUtils";
import "./Live.css";

export default function Live() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [poseLandmarker, setPoseLandmarker] = useState(null);
  const [model, setModel] = useState(null);
  const [scaler, setScaler] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [animationId, setAnimationId] = useState(null);

  const poseClasses = [
    "올바른 자세입니다.",
    "목이 앞으로 튀어나왔습니다.",
    "어깨가 기울어졌습니다.",
    "고개가 숙여졌습니다",
    "자세가 비뚤어졌습니다.",
    "어깨가 말렸습니다.",
    "고개가 꺾였습니다",
  ];

  // MediaPipe Pose 초기설정
  useEffect(() => {
    const initializePose = async () => {
      try {
        console.log("Initializing MediaPipe...");

        const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
        console.log("FilesetResolver loaded");

        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/mediapipe/pose_landmarker_lite.task",
          },
          runningMode: "VIDEO",
          numPoses: 1,
        });
        console.log("PoseLandmarker created successfully");
        setPoseLandmarker(landmarker);
      } catch (err) {
        console.error("MediaPipe initialization error:", err);
        setError("MediaPipe initialization failed: " + err.message);
      }
    };

    initializePose();
  }, []);

  // 모델 및 스케일러 로드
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
        setError("Model loading failed: " + err.message);
        setIsLoading(false);
      }
    };

    loadModel();
  }, []);

  // 웹캠 시작
  useEffect(() => {
    const startWebcam = async () => {
      try {
        console.log("Requesting webcam access...");

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user",
          },
        });
        console.log("Webcam stream obtained:", stream);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          console.log("Stream assigned to video element");

          videoRef.current.onloadedmetadata = () => {
            console.log("Video metadata loaded:", {
              width: videoRef.current.videoWidth,
              height: videoRef.current.videoHeight,
              readyState: videoRef.current.readyState,
            });
          };

          videoRef.current.onloadeddata = () => {
            console.log("Video data loaded");
          };

          videoRef.current.oncanplay = () => {
            console.log("Video can play");
            videoRef.current
              .play()
              .then(() => {
                console.log("Video playing successfully");
              })
              .catch((err) => {
                console.error("Video play failed:", err);
              });
          };

          videoRef.current.onplaying = () => {
            console.log("Video is now playing");
          };
        }
      } catch (err) {
        console.error("Webcam error:", err);
        setError("Webcam access failed: " + err.message);
      }
    };

    startWebcam();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // 실시간 자세 분석
  useEffect(() => {
    if (!poseLandmarker || !model || !videoRef.current || !isPlaying) return;

    let lastTimestamp = 0;

    const interval = setInterval(async () => {
      try {
        const video = videoRef.current;
        if (video.readyState >= 2 && isPlaying) {
          // Use performance.now() and ensure monotonic increase
          const timestamp = performance.now();
          if (timestamp <= lastTimestamp) {
            return; // Skip this frame to avoid timestamp conflicts
          }
          lastTimestamp = timestamp;

          // Detect pose with MediaPipe
          const results = poseLandmarker.detectForVideo(
            video,
            Math.floor(timestamp)
          );

          if (results.landmarks && results.landmarks[0]) {
            // Extract features
            const features = extractFeatures(results.landmarks[0]);

            // Normalize features
            const normalizedFeatures = normalizeFeatures(features, scaler);

            // Make prediction using the separated function
            const predictionResult = await makePrediction(
              model,
              normalizedFeatures
            );
            setPrediction(predictionResult);
          } else {
            console.log("No pose landmarks detected");
          }
        }
      } catch (err) {
        console.error("Prediction error:", err);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [poseLandmarker, model, scaler, isPlaying]);

  // 분석 시작/중지
  const startCanvas = () => {
    if (!isPlaying) {
      setIsPlaying(true);
      console.log("Canvas playback started");
    }
  };

  const stopCanvas = () => {
    if (isPlaying) {
      setIsPlaying(false);
      setPrediction(null); // Clear prediction when stopped
      if (animationId) {
        cancelAnimationFrame(animationId);
        setAnimationId(null);
      }
      console.log("Canvas playback stopped");
    }
  };

  // 화면 출력
  useEffect(() => {
    let currentAnimationId;

    const drawVideo = () => {
      if (isPlaying && videoRef.current && canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        const video = videoRef.current;

        canvas.width = 640;
        canvas.height = 480;

        if (video.readyState >= 2 && video.videoWidth > 0) {
          ctx.save();
          ctx.scale(-1, 1);
          ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
          ctx.restore();
        } else {
          // Draw placeholder when video is not ready
          ctx.fillStyle = "#f0f0f0";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = "#666";
          ctx.font = "18px Arial";
          ctx.textAlign = "center";
          ctx.fillText(
            "Loading camera...",
            canvas.width / 2,
            canvas.height / 2
          );

          // Debug info
          ctx.font = "12px Arial";
          ctx.fillText(
            `ReadyState: ${video.readyState}, VideoWidth: ${video.videoWidth}`,
            canvas.width / 2,
            canvas.height / 2 + 30
          );
          console.log("Video not ready:", {
            readyState: video.readyState,
            videoWidth: video.videoWidth,
            videoHeight: video.videoHeight,
            srcObject: !!video.srcObject,
          });
        }

        currentAnimationId = requestAnimationFrame(drawVideo);
        setAnimationId(currentAnimationId);
      } else if (!isPlaying && canvasRef.current) {
        // Draw paused state
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        canvas.width = 640;
        canvas.height = 480;

        ctx.fillStyle = "#333";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#fff";
        ctx.font = "24px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
          "자세분석을 시작하세요!",
          canvas.width / 2,
          canvas.height / 2
        );
        ctx.font = "16px Arial";
        ctx.fillText(
          "시작하려면 클릭하세요",
          canvas.width / 2,
          canvas.height / 2 + 40
        );
      }
    };

    if (isPlaying) {
      drawVideo();
    } else {
      drawVideo(); // Draw paused state once
    }

    return () => {
      if (currentAnimationId) {
        cancelAnimationFrame(currentAnimationId);
      }
    };
  }, [isPlaying]);

  if (isLoading) {
    return <div className="live-container">로딩중...</div>;
  }

  if (error) {
    return <div className="live-container error">오류 발생: {error}</div>;
  }

  return (
    <div className="live-container">
      <h1>실시간 자세 분석</h1>

      <div className="video-container">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{ display: "none" }}
        />
        <canvas ref={canvasRef} className="video-canvas" />

        {/* Canvas Controls */}
        <div className="recording-controls">
          {!isPlaying ? (
            <button onClick={startCanvas} className="record-button start">
              ▶️ 분석 시작
            </button>
          ) : (
            <button onClick={stopCanvas} className="record-button stop">
              ⏸️ 일시 정지
            </button>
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
              <h4>Class Probabilities:</h4>
              {prediction.probabilities.map((prob, index) => (
                <div key={index} className="probability-item">
                  <span>
                    Class {index}: {(prob * 100).toFixed(2)}%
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
          <p>자세 분석중...</p>
        )}
      </div>
    </div>
  );
}
