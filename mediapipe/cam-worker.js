// MediaPipe face/pose/hand detection in a worker (loaded as blob, classic worker)
let face=null, pose=null, hand=null, lastPose=0, lastHand=0, MP=null, base='';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function classifyHand(lm){
  if(!lm) return '';
  const d=(a,b)=>{const dx=a.x-b.x,dy=a.y-b.y;return Math.sqrt(dx*dx+dy*dy);};
  const tips=[8,12,16,20], pips=[6,10,14,18], mcps=[5,9,13,17], ext=[];
  const palm=0;
  for(let i=0;i<4;i++){
    const straight = d(lm[tips[i]],lm[pips[i]]) > d(lm[pips[i]],lm[mcps[i]])*0.85;
    const far = d(lm[tips[i]],lm[0]) > d(lm[pips[i]],lm[0])*1.05;
    ext.push(straight && far);
  }
  const thumbExt = d(lm[4],lm[2]) > d(lm[3],lm[2])*1.25;
  const n=ext.filter(Boolean).length;
  if(ext[0]&&ext[1]&&!ext[2]&&!ext[3]) return 'victory';
  if(n===0) return thumbExt ? 'thumb' : 'fist';
  if(n===4) return 'open';
  if(ext[0]&&!ext[1]&&!ext[2]&&!ext[3]) return 'point';
  return '';
}
self.onmessage = async (e) => {
  const m = e.data;
  if (m.type === 'init') {
    try {
      base = m.base;
      MP = await import('https://testingcf.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
      const fs = await MP.FilesetResolver.forVisionTasks('https://testingcf.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
      face = await MP.FaceLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetPath: base + 'face_landmarker.task', delegate: 'CPU' },
        runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true
      });
      self.postMessage({ type: 'ready' });
      try {
        pose = await MP.PoseLandmarker.createFromOptions(fs, {
          baseOptions: { modelAssetPath: base + 'pose_landmarker_lite.task', delegate: 'CPU' },
          runningMode: 'VIDEO', numPoses: 1
        });
      } catch (err) { pose = null; }
      try {
        hand = await MP.HandLandmarker.createFromOptions(fs, {
          baseOptions: { modelAssetPath: base + 'hand_landmarker.task', delegate: 'CPU' },
          runningMode: 'VIDEO', numHands: 1, minHandDetectionConfidence: 0.3, minHandPresenceConfidence: 0.3, minTrackingConfidence: 0.3
        });
      } catch (err) { hand = null; }
    } catch (err) {
      self.postMessage({ type: 'error', msg: String((err && err.message) || err) });
    }
    return;
  }
  if (m.type !== 'frame' || !face) return;
  const bmp = m.bmp, ts = m.ts;
  let t = null, poseLm = null, gesture = '';
  try {
    const res = face.detectForVideo(bmp, ts);
    if (res && res.faceLandmarks && res.faceLandmarks.length) {
      const lm = res.faceLandmarks[0];
      const yawRaw = ((lm[1].x - (lm[234].x + lm[454].x) / 2) / Math.max(0.01, (lm[454].x - lm[234].x))) * 2;
      const pitchRaw = ((lm[1].y - (lm[10].y + lm[152].y) / 2) / Math.max(0.01, (lm[152].y - lm[10].y))) * 2;
      const roll = Math.atan2(lm[263].y - lm[33].y, lm[263].x - lm[33].x) * 180 / Math.PI;
      const yaw = clamp(yawRaw * 3.6, -1, 1), pitch = clamp(pitchRaw * 3.6, -1, 1), rz = clamp(roll * 1.25, -30, 30);
      const bs = {};
      if (res.faceBlendshapes && res.faceBlendshapes.length) for (const c of res.faceBlendshapes[0].categories) bs[c.categoryName] = c.score;
      const frown = ((bs.mouthFrownLeft || 0) + (bs.mouthFrownRight || 0)) / 2;
      const smile = ((bs.mouthSmileLeft || 0) + (bs.mouthSmileRight || 0)) / 2;
      const stretch = ((bs.mouthStretchLeft || 0) + (bs.mouthStretchRight || 0)) / 2;
      const gx = ((bs.eyeLookOutLeft || 0) + (bs.eyeLookInRight || 0)) - ((bs.eyeLookInLeft || 0) + (bs.eyeLookOutRight || 0));
      const gy = (((bs.eyeLookUpLeft || 0) + (bs.eyeLookUpRight || 0)) - ((bs.eyeLookDownLeft || 0) + (bs.eyeLookDownRight || 0))) / 2;
      const bl0 = bs.eyeBlinkLeft || 0, br0 = bs.eyeBlinkRight || 0;
      const bothBlink = (bl0 + br0) / 2;
      const doBoth = Math.min(bl0, br0) > 0.35;
      const blL = doBoth ? Math.max(bl0, br0, bothBlink + 0.10) : bl0;
      const blR = doBoth ? Math.max(bl0, br0, bothBlink + 0.10) : br0;
      t = {
        ax: -yaw, ay: -pitch, az: -rz,
        bx: -yaw, by: pitch, bz: -rz,
        eL: clamp(1 - clamp((blR - 0.25) * 2.8, 0, 1), 0, 1.05),
        eR: clamp(1 - clamp((blL - 0.25) * 2.8, 0, 1), 0, 1.05),
        mo: clamp((bs.jawOpen || 0) * 1.4, 0, 1),
        mf: clamp(((bs.mouthSmileLeft || 0) + (bs.mouthSmileRight || 0)) / 2 * 1.5 - (bs.mouthPucker || 0) * 0.9 - frown * 0.9, -1, 1),
        bl: clamp((bs.browInnerUp || 0) * 0.6 + (bs.browOuterUpLeft || 0) - (bs.browDownLeft || 0) * 0.9, -1, 1),
        br: clamp((bs.browInnerUp || 0) * 0.6 + (bs.browOuterUpRight || 0) - (bs.browDownRight || 0) * 0.9, -1, 1),
        blA: clamp(((bs.browInnerUp || 0) - (bs.browOuterUpLeft || 0)) * 1.2, -1, 1),
        brA: clamp(((bs.browInnerUp || 0) - (bs.browOuterUpRight || 0)) * 1.2, -1, 1),
        ebx: clamp(gx * 0.9, -1, 1), eby: clamp(gy * 0.9, -1, 1),
        puck: clamp(bs.mouthPucker || 0, 0, 1), funnel: clamp(bs.mouthFunnel || 0, 0, 1),
        puff: clamp(bs.cheekPuff || 0, 0, 1), tongue: clamp(bs.tongueOut || 0, 0, 1),
        px: clamp((0.5 - lm[1].x) * 30, -8, 8), py: clamp((0.5 - lm[1].y) * 20, -6, 6),
        teeth: clamp(smile * 0.95 + stretch * 0.95 + (bs.jawOpen || 0) * 0.3 - (bs.mouthPucker || 0) * 0.6 - frown * 0.4, 0, 1)
      };
    }
    if (pose && ts - lastPose > 900) {
      lastPose = ts;
      try {
        const pr = pose.detectForVideo(bmp, ts);
        if (pr && pr.landmarks && pr.landmarks[0]) {
          const L = pr.landmarks[0];
          poseLm = [11,12,15,16].map(i => L[i] ? [L[i].x, L[i].y, L[i].visibility] : null);
        }
      } catch (err) {}
    }
    if (hand && ts - lastHand > 240) {
      lastHand = ts;
      try {
        const hr = hand.detectForVideo(bmp, ts);
        gesture = hr && hr.landmarks && hr.landmarks[0] ? classifyHand(hr.landmarks[0]) : '';
      } catch (err) {}
    }
  } catch (err) {
    self.postMessage({ type: 'frameError', msg: String((err && err.message) || err) });
  }
  try { bmp.close(); } catch (err) {}
  self.postMessage({ type: 'result', t, pose: poseLm, gesture, ts });
};
