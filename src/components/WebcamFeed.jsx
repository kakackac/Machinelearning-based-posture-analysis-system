import React, { useRef, useEffect } from "react";
import Webcam from "react-webcam";
import { Pose } from "@mediapipe/pose";
import * as cam from "@mediapipe/camera_utils";

export default function WebcamFeed({ onPoseDetected, stopSignal }) {
  const webcamRef = useRef(null);
  const cameraRef = useRef(null);
  const poseRef = useRef(null);

  useEffect(() => {
    if (stopSignal) {
      // ★ 카메라 종료
      if (cameraRef.current) {
        try { cameraRef.current.stop(); } catch {}
        cameraRef.current = null;     // ★ 초기화
      }

      // ★ Mediapipe 포즈 종료
      if (poseRef.current) {
        try { poseRef.current.close && poseRef.current.close(); } catch {}
        poseRef.current = null;       // ★ 초기화
      }

      return; // ★ 여기서 끝내야 다시 초기화 가능
    }

    const pose = new Pose({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`, //미디어파이프 연결
    });
    poseRef.current = pose;

    // 좌표에 smoothing 적용
    pose.setOptions({ modelComplexity: 0, smoothLandmarks: true });

    // 데이터셋과 동일하게 x,y,z,v 값 추출 후 전달
    pose.onResults((results) => {
      if (results.poseLandmarks) {
        const keypoints = results.poseLandmarks.flatMap((p) => [p.x, p.y, p.z]);
        onPoseDetected(keypoints);
      }
    });

    // 웹캠 연결 및 프레임 처리
    if (webcamRef.current && webcamRef.current.video) {
      cameraRef.current = new cam.Camera(webcamRef.current.video, {
        onFrame: async () => {

            if (!webcamRef.current || !webcamRef.current.video) return;
            if (!poseRef.current) return;
            await poseRef.current.send({ image: webcamRef.current.video });
          
        },
        width: 640,
        height: 480,
      });
      cameraRef.current.start();
    }

    return () => {
        if (cameraRef.current) {
          try {
            cameraRef.current.stop();
          } catch (e) {}
        }
      };
    }, [stopSignal]);

  return <Webcam ref={webcamRef} mirrored={true}
    style={{
    width: "100%",     
    height: "100%",  
    objectFit: "cover",  
    borderRadius: "var(--br-mini)"
  }} />; 
}