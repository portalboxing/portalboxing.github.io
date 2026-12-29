// Pengenal pose di jalur terpisah, supaya animasi tidak tersendat. Memakai MediaPipe Tasks Vision (Apache 2.0).
self.exports = {};
importScripts('vision.js');
let pl = null;
onmessage = async ({ data }) => {
  if (data.buf) {
    const files = { wasmLoaderPath: 'vision_wasm.js', wasmBinaryPath: 'pose.wasm' };
    const opt = d => ({ baseOptions: { modelAssetBuffer: new Uint8Array(data.buf.slice(0)), delegate: d }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: .5, minTrackingConfidence: .5 });
    try {
      try { pl = await exports.PoseLandmarker.createFromOptions(files, opt('GPU')); }
      catch (e) { pl = await exports.PoseLandmarker.createFromOptions(files, opt('CPU')); }
      postMessage({ ready: 1 });
    } catch (e) { postMessage({ error: String(e) }); }
    return;
  }
  let r = null;
  try { r = pl.detectForVideo(data.bmp, data.t); } catch (e) {}
  data.bmp.close();
  postMessage({ t: data.t, n: r?.landmarks[0], w: r?.worldLandmarks[0] });
};
