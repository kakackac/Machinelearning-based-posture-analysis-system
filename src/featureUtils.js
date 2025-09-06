import * as tf from "@tensorflow/tfjs";

// 자세 특징 추출
export const extractFeatures = (landmarks) => {
  const features = [];

  for (let i = 0; i < 13; i++) {
    if (landmarks[i]) {
      features.push(landmarks[i].x);
      features.push(landmarks[i].y);
      features.push(landmarks[i].z);
      features.push(landmarks[i].visibility);
    } else {
      features.push(0, 0, 0, 0);
    }
  }
  // 어깨 사이 거리 (11, 12)
  if (landmarks[11] && landmarks[12]) {
    const dx = landmarks[12].x - landmarks[11].x;
    const dy = landmarks[12].y - landmarks[11].y;
    const dz = landmarks[12].z - landmarks[11].z;
    features.push(dx, dy, dz);

    // 코와 어깨 중앙의 상대 위치 (0, (11+12)/2)
    if (landmarks[0]) {
      const avgX = (landmarks[11].x + landmarks[12].x) / 2;
      const avgY = (landmarks[11].y + landmarks[12].y) / 2;
      const avgZ = (landmarks[11].z + landmarks[12].z) / 2;

      features.push(landmarks[0].x - avgX);
      features.push(landmarks[0].y - avgY);
      features.push(landmarks[0].z - avgZ);
    } else {
      features.push(0, 0, 0);
    }
  } else {
    features.push(0, 0, 0, 0, 0, 0);
  }

  return features;
};

// 특징 정규화
export const normalizeFeatures = (features, scaler) => {
  if (!scaler || !scaler.mean || !scaler.scale) {
    console.warn("Scaler data is missing or invalid:", scaler);
    return features;
  }

  return features.map((value, index) => {
    const mean = scaler.mean[index] || 0;
    const scale = scaler.scale[index] || 1;
    return (value - mean) / scale;
  });
};

//  예측 함수
export const makePrediction = async (model, features) => {
  const inputTensor = tf.tensor2d([features]);
  const prediction = model.predict(inputTensor);
  const predictionData = await prediction.data();

  // 가장 높은 확률의 클래스 선택
  const maxIndex = predictionData.indexOf(Math.max(...predictionData));
  const result = {
    class: maxIndex,
    confidence: Math.max(...predictionData),
    probabilities: Array.from(predictionData),
  };

  inputTensor.dispose();
  prediction.dispose();

  return result;
};
