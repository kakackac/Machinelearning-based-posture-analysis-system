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
        `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
    });

    pose.setOptions({ modelComplexity: 0, smoothLandmarks: true });
    pose.onResults((results) => {
      if (results.poseLandmarks) {
        const keypoints = results.poseLandmarks.flatMap((p) => [p.x, p.y, p.z]);
        onPoseDetected(keypoints);
      }
    });

    if (webcamRef.current) {
      cameraRef.current = new cam.Camera(webcamRef.current.video, {
        onFrame: async () => {
          await pose.send({ image: webcamRef.current.video });
        },
        width: 1020,
        height: 1020,
      });
      cameraRef.current.start();
    }
  }, []);

  return <Webcam ref={webcamRef} mirrored={true} />;
}
