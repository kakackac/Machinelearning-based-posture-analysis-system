window.electron.on("receive-stream", async ({ id }) => {
  const video = document.getElementById("pip-video");

  const stream = await navigator.mediaDevices.getUserMedia({
    video: { deviceId: { exact: id } }
  });

  video.srcObject = stream;
  await video.play();
});
