import React, { useRef, useEffect, useState } from "react";
import Webcam from "react-webcam";
import { Pose } from "@mediapipe/pose";
import * as cam from "@mediapipe/camera_utils";

export default function WebcamFeed({ onPoseDetected, stopSignal }) {
  const webcamRef = useRef(null);
  const cameraRef = useRef(null);
  const poseRef = useRef(null);

  useEffect(() => {
    if (stopSignal) {
      // 카메라 종료
      if (cameraRef.current) {
        try {
          cameraRef.current.stop();
        } catch {}
        cameraRef.current = null;
      }

      if (poseRef.current) {
        try {
          poseRef.current.close && poseRef.current.close();
        } catch {}
        poseRef.current = null;
      }

      return;
    }

    const pose = new Pose({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
    });
    poseRef.current = pose;

    pose.setOptions({ modelComplexity: 0, smoothLandmarks: true });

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

  return (
    <Webcam
      ref={webcamRef}
      mirrored={true}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        borderRadius: "var(--br-mini)",
      }}
    />
  );
}
