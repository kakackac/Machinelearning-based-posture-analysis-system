const BASE = process.env.REACT_APP_API_BASE ?? "";

export const getUsers = () => fetch(`${BASE}/api/users`).then((r) => r.json());

export const createUser = (payload) =>
  fetch(`${BASE}/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then((r) => r.json());

export const saveSession = (predictions) =>
  fetch(`${BASE}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ predictions }),
  }).then((r) => {
    if (!r.ok) throw new Error(`HTTP error! status: ${r.status}`);
    return r.json();
  });

export const predictPosture = (keypoints) =>
  fetch(`${BASE}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keypoints }),
  }).then((r) => r.json());
