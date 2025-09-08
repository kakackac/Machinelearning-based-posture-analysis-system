import React, { useState, useRef } from "react";
import WebcamFeed from "../components/WebcamFeed";
import { predictPosture } from "../api";

export default function Test() {
    const [posture, setPosture] = useState("측정 중...");
    const bufferRef = useRef([]); // 최근 결과 버퍼
    const MAX_BUFFER = 5;

    const handleKeypoints = async (keypoints) => {
        try { // FastAPI에 좌표 보내서 예측 결과 받기
        const res = await predictPosture(keypoints);

        // 최근 결과 버퍼에 추가
        bufferRef.current.push(res);
        if (bufferRef.current.length > MAX_BUFFER) {
            bufferRef.current.shift();
        }

        // 최빈값(5개 예측 중 가장 많이 나온 라벨값 선택)으로 상태 업데이트
        const freq = {};
        bufferRef.current.forEach((r) => {
            freq[r.label_code] = (freq[r.label_code] || 0) + 1;
        });

        const smoothedCode = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
        const smoothedRes = bufferRef.current.find((r) => r.label_code == smoothedCode);

        // 결과 출력
        setPosture(`${smoothedRes.label_name} - ${smoothedRes.suggestion}`);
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
