// MediaPipe 人脸+姿态识别，跑在 Worker 里，主线程只管渲染
let face = null, pose = null, lastPose = 0, MP = null;

self.onmessage = async (e) => {
  const m = e.data;
  if (m.type === 'init') {
    try {
      const BASE = 'https://testingcf.jsdelivr.net/gh/jhijb/dafeiyu-camera@main/mediapipe/';
      if (!MP) MP = await import(new URL('vision_bundle.mjs', BASE).href);
      const FilesetResolver = MP.FilesetResolver, FaceLandmarker = MP.FaceLandmarker, PoseLandmarker = MP.PoseLandmarker;
      const fs = await FilesetResolver.forVisionTasks(new URL('wasm', BASE).href);
      face = await FaceLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetPath: new URL('face_landmarker.task', BASE).href, delegate: 'CPU' },
        runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true
      });
      // 人脸模型好了就先放行摄像头，姿态模型后台慢慢加载
      self.postMessage({ type: 'ready' });
      try {
        pose = await PoseLandmarker.createFromOptions(fs, {
          baseOptions: { modelAssetPath: new URL('pose_landmarker_lite.task', BASE).href, delegate: 'CPU' },
          runningMode: 'VIDEO', numPoses: 1
        });
      } catch (err) { pose = null; }
    } catch (err) {
      self.postMessage({ type: 'error', msg: String((err && err.message) || err) });
    }
    return;
  }
  if (m.type === 'frame' && face) {
    const bmp = m.bmp, ts = m.ts;
    let out = null, prOut = null;
    try {
      const res = face.detectForVideo(bmp, ts);
      if (res && res.faceLandmarks && res.faceLandmarks.length) {
        const lm = res.faceLandmarks[0];
        const yawRaw = ((lm[1].x - (lm[234].x + lm[454].x) / 2) / Math.max(0.01, (lm[454].x - lm[234].x))) * 2;
        const pitchRaw = ((lm[1].y - (lm[10].y + lm[152].y) / 2) / Math.max(0.01, (lm[152].y - lm[10].y))) * 2;
        const roll = Math.atan2(lm[263].y - lm[33].y, lm[263].x - lm[33].x) * 180 / Math.PI;
        const bs = {};
        if (res.faceBlendshapes && res.faceBlendshapes.length) {
          for (const c of res.faceBlendshapes[0].categories) bs[c.categoryName] = c.score;
        }
        const names = [];
        for (const c of (res.faceBlendshapes && res.faceBlendshapes[0] ? res.faceBlendshapes[0].categories : [])) names.push(c.categoryName);
        out = { yawRaw, pitchRaw, roll, bs, nx: lm[1].x, ny: lm[1].y, names };
      }
      if (pose && ts - lastPose > 800) {
        lastPose = ts;
        try {
          const pr = pose.detectForVideo(bmp, ts);
          if (pr && pr.landmarks && pr.landmarks[0]) {
            const L = pr.landmarks[0];
            prOut = [15, 16, 11, 12].map(i => L[i] ? [L[i].x, L[i].y, L[i].visibility] : null);
          }
        } catch (err) {}
      }
    } catch (err) {
      self.postMessage({ type: 'frameError', msg: String((err && err.message) || err) });
    }
    try { bmp.close(); } catch (err) {}
    self.postMessage({ type: 'result', out, pose: prOut, ts });
  }
};
