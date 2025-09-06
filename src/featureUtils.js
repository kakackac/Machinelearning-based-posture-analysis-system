import * as tf from "@tensorflow/tfjs";

// Extract features from MediaPipe pose landmarks
export const extractFeatures = (landmarks) => {
  const features = [];

  // Extract landmarks 0-12 (x, y, z, visibility)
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

  // Additional computed features
  if (landmarks[11] && landmarks[12]) {
    // Distance between landmarks 12 and 11 (shoulder difference)
    const dx = landmarks[12].x - landmarks[11].x;
    const dy = landmarks[12].y - landmarks[11].y;
    const dz = landmarks[12].z - landmarks[11].z;
    features.push(dx, dy, dz);

    // Distance between (11+12)/2 and landmark 0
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

// Normalize features using scaler data
export const normalizeFeatures = (features, scaler) => {
  if (!scaler || !scaler.mean || !scaler.scale) {
    console.warn('Scaler data is missing or invalid:', scaler);
    return features;
  }

  return features.map((value, index) => {
    const mean = scaler.mean[index] || 0;
    const scale = scaler.scale[index] || 1;
    return (value - mean) / scale;
  });
};

// Make prediction using TensorFlow model
export const makePrediction = async (model, features) => {
  const inputTensor = tf.tensor2d([features]);
  const prediction = model.predict(inputTensor);
  const predictionData = await prediction.data();

  // Find class with highest probability
  const maxIndex = predictionData.indexOf(Math.max(...predictionData));
  const result = {
    class: maxIndex,
    confidence: Math.max(...predictionData),
    probabilities: Array.from(predictionData),
  };

  // Dispose tensors to prevent memory leaks
  inputTensor.dispose();
  prediction.dispose();

  return result;
};
