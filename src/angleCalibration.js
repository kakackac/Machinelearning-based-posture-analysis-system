export function estimateCameraAngles(landmarks) {
  // 카메라 시점에서 사용자의 방향벡터를 출력

  // MediaPipe 인덱스
  const L_SHOULDER = 11,
    R_SHOULDER = 12;
  const L_EAR = 7,
    R_EAR = 8;

  // 좌표 추출
  const Ls = landmarks[L_SHOULDER];
  const Rs = landmarks[R_SHOULDER];
  const Le = landmarks[L_EAR];
  const Re = landmarks[R_EAR];

  // 1. Roll (어깨선 기울기) (z축 중심 회전)
  const roll = Math.atan2(Rs.y - Ls.y, Rs.x - Ls.x);

  // 2. Yaw (어깨 z-x 평면 기울기) (y축 중심 회전)
  const yaw = Math.atan2(Rs.z - Ls.z, Rs.x - Ls.x);

  // 3. Pitch (귀–어깨 중심 높이 차) (x축 중심 회전)
  const midShoulder = {
    x: (Ls.x + Rs.x) / 2,
    y: (Ls.y + Rs.y) / 2,
    z: (Ls.z + Rs.z) / 2,
  };
  const midEar = {
    x: (Le.x + Re.x) / 2,
    y: (Le.y + Re.y) / 2,
    z: (Le.z + Re.z) / 2,
  };
  const v = {
    x: midEar.x - midShoulder.x,
    y: midEar.y - midShoulder.y,
    z: midEar.z - midShoulder.z,
  };
  const pitch = Math.atan2(v.z, v.y);

  return { roll, yaw, pitch }; // 라디안 단위
}

// === 회전행렬 유틸리티 ===
function Rx(theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return [
    [1, 0, 0],
    [0, c, -s],
    [0, s, c],
  ];
}

function Ry(theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return [
    [c, 0, s],
    [0, 1, 0],
    [-s, 0, c],
  ];
}

function Rz(theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ];
}

// === 행렬 곱셈 ===
function matMul3(A, B) {
  const C = Array.from({ length: 3 }, () => Array(3).fill(0));
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 3; k++)
      for (let j = 0; j < 3; j++) C[i][j] += A[i][k] * B[k][j];
  return C;
}

// === 메인 함수: 보정행렬 생성 ===
export function buildCorrectionMatrix({ roll, yaw, pitch }) {
  // roll, yaw, pitch는 estimateCameraAngles()의 반환값 (라디안 단위)
  // 카메라 보정은 측정된 각도의 ‘반대 방향’으로 회전
  const R = matMul3(Rx(-pitch), matMul3(Ry(-yaw), Rz(-roll)));
  return R; // 3×3 회전행렬 반환
}

// 벡터(랜드마크)에 회전행렬 적용
function applyMatToVec3(M, p) {
  return {
    x: M[0][0] * p.x + M[0][1] * p.y + M[0][2] * p.z,
    y: M[1][0] * p.x + M[1][1] * p.y + M[1][2] * p.z,
    z: M[2][0] * p.x + M[2][1] * p.y + M[2][2] * p.z,
  };
}

// 전체 랜드마크 배열 회전
export function rotateLandmarks(landmarks, R) {
  return landmarks.map((lm) => {
    const p = { x: lm.x, y: lm.y, z: lm.z ?? 0 };
    const q = applyMatToVec3(R, p);
    // visibility 등 나머지 속성은 유지
    return { ...lm, x: q.x, y: q.y, z: q.z };
  });
}

// 사용 예시

// 1️⃣ 사용자 각도 계산
// const { roll, yaw, pitch } = estimateCameraAngles(results.poseLandmarks);

// 2️⃣ 보정 회전 행렬 생성
// const R = buildCorrectionMatrix({ roll, yaw, pitch });

// 3️⃣ 회전 적용 → 정면 기준 좌표로 변환
// const correctedLandmarks = rotateLandmarks(results.poseLandmarks, R);
