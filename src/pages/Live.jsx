import React, { useState } from "react";
import WebcamFeed from "../components/WebcamFeed"; // 직접 만들 컴포넌트
import { predictPosture } from "../api";

export default function Live() {
    const [posture, setPosture] = useState("측정 중...");

    const handleKeypoints = async (keypoints) => {
    try {
        const res = await predictPosture(keypoints);
        setPosture(`${res.label_name} - ${res.suggestion}`);
        // 또는 setPosture(res.suggestion); 로 제안만 보여줄 수도 있어요
    } catch (e) {
        setPosture("에러 발생");
    }
    };


  return (
    <div>
      <h1>실시간 자세 교정</h1>
      <WebcamFeed onPoseDetected={handleKeypoints} />
      <h2>분석 결과: {posture}</h2>
    </div>
  );
}
