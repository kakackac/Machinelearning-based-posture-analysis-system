import React, { useRef, useEffect } from "react";
import Webcam from "react-webcam";
import { Pose } from "@mediapipe/pose";
import * as cam from "@mediapipe/camera_utils";

export default function WebcamFeed({ onPoseDetected }) {
  const webcamRef = useRef(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    const pose = new Pose({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`, //미디어파이프 연결
    });

    // 좌표에 smoothing 적용
    pose.setOptions({ modelComplexity: 0, smoothLandmarks: true });

    // 데이터셋과 동일하게 x,y,z,v 값 추출 후 전달
    pose.onResults((results) => {
      if (results.poseLandmarks) {
        const keypoints = results.poseLandmarks.flatMap((p) => [p.x, p.y, p.z, p.visibility]);
        onPoseDetected(keypoints);
      }
    });

    // 웹캠 연결 및 프레임 처리
    if (webcamRef.current) {
      cameraRef.current = new cam.Camera(webcamRef.current.video, {
        onFrame: async () => {
          await pose.send({ image: webcamRef.current.video });
        },
        width: 512,
        height: 512,
      });
      cameraRef.current.start();
    }
  }, []);

  return <Webcam ref={webcamRef} mirrored={true}
    style={{
    width: "640px",     
    height: "480px",  
    objectFit: "cover",  
    borderRadius: "var(--br-mini)"
  }} />; 
}
