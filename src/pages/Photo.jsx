import React, { useState, useRef, useEffect } from "react";
import "./Photo.css";
import { useNavigate } from "react-router-dom";
import { PoseLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { supabase } from "../supabaseClient"; // ✅ Supabase 추가

import guideImage from "../assets/images/guide-front-standing.png";

const guideInfo = {
  title: "자세 촬영 가이드",
  description:
    "카메라를 정면에 두고 머리부터 발끝까지 전신이 나오도록 촬영하세요. 차렷 자세에서 힘을 빼고 편안하게 서주세요.",
  image: guideImage,
};

export default function PhotoPage() {
  const [previewData, setPreviewData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [poseLandmarker, setPoseLandmarker] = useState(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let landmarker = null;
    let isMounted = true;

    const initializePoseLandmarker = async (retryCount = 0) => {
      try {
        if (!isMounted) return;
        setIsModelLoading(true);

        const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");

        landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/mediapipe/pose_landmarker_lite.task",
            delegate: "GPU",
          },
          runningMode: "IMAGE",
          numPoses: 1,
        });

        if (isMounted) {
          setPoseLandmarker(landmarker);
          setIsModelLoading(false);
        } else {
          landmarker.close();
        }
      } catch (error) {
        console.error(`MediaPipe 로딩 실패 (시도 ${retryCount + 1}):`, error);

        if (retryCount < 2 && isMounted) {
          console.log("1초 후 재시도합니다...");
          setTimeout(() => initializePoseLandmarker(retryCount + 1), 1000);
        } else if (isMounted) {
          alert("분석 모듈 로딩에 실패했습니다. 페이지를 새로고침 해주세요.");
          setIsModelLoading(false);
        }
      }
    };

    const timeoutId = setTimeout(() => {
      initializePoseLandmarker();
    }, 500);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      if (landmarker) {
        landmarker.close();
      }
    };
  }, []);

  const handleBoxClick = () => {
    if (!previewData) {
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleTriggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreviewData({
        file,
        url: URL.createObjectURL(file),
      });
    }
    handleCloseModal();
  };

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    setPreviewData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAnalysisRequest = async (e) => {
    e.stopPropagation();

    if (!poseLandmarker) {
      if (isModelLoading) {
        alert("분석 모듈을 로딩 중입니다. 잠시만 기다려주세요.");
      } else {
        alert("분석 모듈 로드에 실패했습니다. 페이지를 새로고침 해주세요.");
      }
      return;
    }

    if (!previewData) {
      alert("분석할 사진이 없습니다.");
      return;
    }

    setIsLoading(true);

    try {
      // 📌 로그인 사용자 확인
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) throw new Error("로그인이 필요합니다.");

      const imageElement = document.createElement("img");
      imageElement.src = previewData.url;
      await new Promise((resolve) => {
        imageElement.onload = resolve;
      });

      const results = poseLandmarker.detect(imageElement);
      if (!results.landmarks || results.landmarks.length === 0) {
        throw new Error(
          "사진에서 자세를 감지할 수 없습니다. 전신이 나온 사진을 사용해주세요."
        );
      }

      const keypoints = results.landmarks[0].flatMap((lm) => [
        lm.x,
        lm.y,
        lm.z,
        lm.visibility,
      ]);

      // 📌 Supabase Storage 업로드
      const file = previewData.file;
      const ext = file.name.split(".").pop();
      const filePath = `${user.id}/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("picture_pose")
        .upload(filePath, file);

      if (uploadError) {
        console.error("Storage 업로드 오류:", uploadError);
        throw new Error("이미지 업로드 중 오류가 발생했습니다.");
      }

      // 📌 FastAPI 분석 요청 (imagePath, userId 추가)
      const response = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keypoints,
          userId: user.id,
          imagePath: filePath,
        }),
      });

      if (!response.ok) {
        throw new Error(`서버 오류: ${response.status}`);
      }

      const analysisResult = await response.json();

      // 📌 Supabase DB 저장
      const { error: insertError } = await supabase
        .from("photo_prediction")
        .insert({
          user_id: user.id,
          image_path: filePath,
          result: JSON.stringify(analysisResult),
        });

      if (insertError) {
        console.error("DB 저장 오류:", insertError);
      }

      // 결과 페이지로 이동
      navigate("/photo/result", {
        state: {
          previewSrc: previewData.url,
          analysisResult,
        },
      });
    } catch (error) {
      console.error("분석 중 오류 발생:", error);
      alert(error.message || "분석 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="photo-page-container">
      {(isLoading || (previewData && isModelLoading)) && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>
            {isLoading ? "사진을 분석하고 있습니다..." : "AI 모델 준비 중..."}
          </p>
        </div>
      )}

      <div className="upload-box-wrapper">
        <div className="upload-box" onClick={handleBoxClick}>
          {previewData ? (
            <div className="preview-container">
              <img
                src={previewData.url}
                alt="업로드된 자세 미리보기"
                className="preview-image"
              />
              <div className="overlay">
                <button className="remove-button" onClick={handleRemoveImage}>
                  사진 변경
                </button>
                <button
                  className="analyze-button"
                  onClick={handleAnalysisRequest}
                  disabled={isModelLoading}
                  style={{ opacity: isModelLoading ? 0.7 : 1 }}
                >
                  {isModelLoading ? "로딩 중..." : "분석하기"}
                </button>
              </div>
            </div>
          ) : (
            <div className="upload-placeholder">
              <span className="upload-icon">+</span>
              <span className="pose-title">사진으로 자세 분석</span>
              <span className="pose-desc">
                여기를 클릭하여 자세 사진을 업로드하세요.
              </span>
            </div>
          )}
        </div>
      </div>

      <input
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{guideInfo.title}</h2>
            <div className="guide-image-container">
              <img src={guideInfo.image} alt={guideInfo.title} />
            </div>
            <p className="guide-description">{guideInfo.description}</p>
            <button
              className="modal-select-button"
              onClick={handleTriggerFileInput}
            >
              사진 선택하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
