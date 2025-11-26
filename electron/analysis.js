//미디어파이프 엔진(백그라운드)

let isRunning = false;
let pose = null; //미디어파이프 포즈 인스턴스
let camera = null; // 미디어파이프용 카메라 객체

// 미디어파이프 포즈 객체 로딩
function resolvePose() {
  if (window.Pose && window.Pose.Pose) return new window.Pose.Pose();
  if (window.mpPose && window.mpPose.Pose) return new window.mpPose.Pose();
  if (window.Pose) return new window.Pose();
  throw new Error("MediaPipe Pose 객체를 찾을 수 없습니다.");
}

// 카메라 객체 로딩
function resolveCamera(videoElem, options) {
  if (window.Camera) return new window.Camera(videoElem, options);
  if (window.cam && window.cam.Camera) return new window.cam.Camera(videoElem, options);
  throw new Error("MediaPipe Camera 객체를 찾을 수 없습니다.");
}

// 숨김용 비디오 요소
let videoElem = document.createElement("video");
videoElem.style.display = "none";
document.body.appendChild(videoElem);

//분석 함수
async function startAnalysis(deviceId) {
  isRunning = true;
  let stream;

  //카메라 연결
  try {
    const constraints = deviceId
      ? { video: { deviceId: deviceId } }   
      : { video: true };                  

    stream = await navigator.mediaDevices.getUserMedia(constraints);

  } catch (err) {
    console.log(" [analysis] getUserMedia 실패:", err.name, err);

    // 카메라 없을 때 기본 카메라로 재시도
    if (err.name === "OverconstrainedError") {
      console.log("[analysis] 기본 카메라 fallback");
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
    } else {
      throw err;
    }
  }
  //웹캠연결
  videoElem.srcObject = stream;

  try {
    await videoElem.play();
    console.log("▶[analysis] video.play() 성공");
  } catch (err) {
    console.log("[analysis] video.play() 실패:", err);
  }

  // MediaPipe Pose 초기화
  pose = resolvePose();

  pose.setOptions({
    modelComplexity: 0,
    smoothLandmarks: true,
  });

  pose.onResults((results) => {
    if (!results.poseLandmarks) return;

    const flat = results.poseLandmarks.flatMap((p) => [p.x, p.y, p.z]);

    //main.js 로 데이터 보냄
    window.electron.send("analysis-posture", { flat });
  });


  // MediaPipe 카메라 연결
  camera = resolveCamera(videoElem, {
    onFrame: async () => {
      if (isRunning) await pose.send({ image: videoElem });
    },
    width: 640,
    height: 480,
  });

  camera.start();
}

//분석 중단 함수
function stopAnalysis() {
  isRunning = false;

  if (camera) camera.stop();

  if (videoElem.srcObject) {
    videoElem.srcObject.getTracks().forEach((t) => t.stop());
  }

  videoElem.srcObject = null;
}

//main 이벤트 받는 부분
window.electron.on("analysis-start", ({ id }) => {
  startAnalysis(id);
});

window.electron.on("analysis-stop", () => {
  stopAnalysis();
});
