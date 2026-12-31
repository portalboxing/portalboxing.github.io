// Pengenal pose di jalur terpisah, supaya animasi tidak tersendat. Memakai MediaPipe Tasks Vision (Apache 2.0).
self.exports = {};
importScripts('vision.js');
let pl = null;
onmessage = async ({ data }) => {
  if (data.buf) {
    const files = { wasmLoaderPath: 'vision_wasm.js', wasmBinaryPath: 'pose.wasm' };
    try {
      pl = await exports.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: new Uint8Array(data.buf), delegate: data.d }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: .5, minPosePresenceConfidence: .3, minTrackingConfidence: .3 });
      postMessage({ ready: 1 });
    } catch (e) { postMessage({ error: String(e) }); }
    return;
  }
  let r = null; const a = performance.now();
  try { r = pl.detectForVideo(data.bmp, data.t); } catch (e) {}
  data.bmp.close();
  postMessage({ t: data.t, n: r?.landmarks[0], w: r?.worldLandmarks[0], ms: performance.now() - a });
};
