console.log("📡 analysis.js loaded");

let isRunning = false;
let pose = null;
let camera = null;

// pose 객체 로딩
function resolvePose() {
  console.log("🔧 resolvePose() called");

  if (window.Pose && window.Pose.Pose) return new window.Pose.Pose();
  if (window.mpPose && window.mpPose.Pose) return new window.mpPose.Pose();
  if (window.Pose) return new window.Pose();
  throw new Error("❌ MediaPipe Pose 객체를 찾을 수 없습니다.");
}

// camera 객체 로딩
function resolveCamera(videoElem, options) {
  console.log("🔧 resolveCamera() called");

  if (window.Camera) return new window.Camera(videoElem, options);
  if (window.cam && window.cam.Camera) return new window.cam.Camera(videoElem, options);
  throw new Error("❌ MediaPipe Camera 객체를 찾을 수 없습니다.");
}

// 숨김용 비디오 요소
let videoElem = document.createElement("video");
videoElem.style.display = "none";
document.body.appendChild(videoElem);

async function startAnalysis(deviceId) {
  console.log("🎬 [analysis] startAnalysis:", deviceId);
  isRunning = true;

  let stream;

  // -----------------------------
  // 1) 카메라 연결 시도 (강제 exact 제거)
  // -----------------------------
  try {
    const constraints = deviceId
      ? { video: { deviceId: deviceId } }   // exact ❌
      : { video: true };                   // 기본 카메라

    console.log("🎥 [analysis] getUserMedia constraints =", constraints);

    stream = await navigator.mediaDevices.getUserMedia(constraints);

  } catch (err) {
    console.log("❌ [analysis] getUserMedia 실패:", err.name, err);

    // -----------------------------
    // 2) Overconstraint → 기본 카메라로 fallback
    // -----------------------------
    if (err.name === "OverconstrainedError") {
      console.log("🔁 [analysis] 기본 카메라 fallback");
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
    } else {
      throw err;
    }
  }

  console.log("🎥 [analysis] getUserMedia OK");

  videoElem.srcObject = stream;

  try {
    await videoElem.play();
    console.log("▶️ [analysis] video.play() 성공");
  } catch (err) {
    console.log("❌ [analysis] video.play() 실패:", err);
  }

  // -----------------------------
  // MediaPipe Pose 초기화
  // -----------------------------
  pose = resolvePose();
  console.log("🤖 [analysis] pose 객체 생성됨:", pose);

  pose.setOptions({
    modelComplexity: 0,
    smoothLandmarks: true,
  });

  pose.onResults((results) => {
    if (!results.poseLandmarks) return;

    const flat = results.poseLandmarks.flatMap((p) => [p.x, p.y, p.z]);

    console.log("📤 [analysis] sending posture:", flat.slice(0,5)); // 앞 5개만 출력

    window.electron.send("analysis-posture", { flat });
  });


  // -----------------------------
  // MediaPipe 카메라 연결
  // -----------------------------
  camera = resolveCamera(videoElem, {
    onFrame: async () => {
      if (isRunning) await pose.send({ image: videoElem });
    },
    width: 640,
    height: 480,
  });

  console.log("🚀 [analysis] camera.start()");
  camera.start();
}

function stopAnalysis() {
  console.log("🛑 [analysis] stopAnalysis() called");
  isRunning = false;

  if (camera) camera.stop();

  if (videoElem.srcObject) {
    videoElem.srcObject.getTracks().forEach((t) => t.stop());
  }

  videoElem.srcObject = null;
}

window.electron.on("analysis-start", ({ id }) => {
  console.log("📩 [analysis] analysis-start event:", id);
  startAnalysis(id);
});

window.electron.on("analysis-stop", () => {
  console.log("📩 [analysis] analysis-stop event");
  stopAnalysis();
});
