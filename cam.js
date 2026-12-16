const CDN = 'https://testingcf.jsdelivr.net/gh/jhijb/dafeiyu-camera@main/';
const camBtn = document.getElementById('camBtn');
const camVid = document.getElementById('cam-video');

function showCamHelp(msg){
  try{
    var d=document.getElementById('camHelp');
    if(!d){ d=document.createElement('div'); d.id='camHelp'; d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:50;max-width:92vw;padding:10px 14px;border-radius:18px;background:rgba(255,255,255,.94);border:1.5px solid #ffd3ea;box-shadow:0 10px 26px rgba(170,150,255,.28);color:#5a5f9e;font-size:12.5px;line-height:1.7;text-align:center'; document.body.appendChild(d); }
    d.innerHTML=msg; d.style.display='block';
  }catch(_){}
}
(function(){
  if(!window.isSecureContext || !navigator.mediaDevices){ showCamHelp('摄像头需要在 HTTPS 页面使用'); return; }
  showCamHelp('点左下角 🎥 开始 · 摄像头里做表情：<br>歪头、眨眼、张嘴、挑眉、举手，她会学你');
})();

let camStream = null, camRunning = false, rafId = 0, starting = false;
let face = null, pose = null, hand = null, modelsPromise = null, lastVT = -1, lastPose = 0, lastHand = 0, lastGesture = '', gestureStable = 0, poseBodyOk = false;
let leftUp = false, rightUp = false;
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
function setP(id, v) { if (window.__l2dSet) window.__l2dSet(id, v); }

const cur = {ax:0,ay:0,az:0,bx:0,by:0,bz:0,eL:1,eR:1,mo:0,mf:0,bl:0,br:0,blA:0,brA:0,ebx:0,eby:0,puck:0,funnel:0,puff:0,tongue:0,px:0,py:0};
const tgt = {ax:0,ay:0,az:0,bx:0,by:0,bz:0,eL:1,eR:1,mo:0,mf:0,bl:0,br:0,blA:0,brA:0,ebx:0,eby:0,puck:0,funnel:0,puff:0,tongue:0,px:0,py:0};
window.__camApply = applyPose;
function applyPose(){
  cur.ax += (tgt.ax-cur.ax)*0.55; cur.ay += (tgt.ay-cur.ay)*0.55; cur.az += (tgt.az-cur.az)*0.55;
  cur.bx += (tgt.bx-cur.bx)*0.55; cur.by += (tgt.by-cur.by)*0.55; cur.bz += (tgt.bz-cur.bz)*0.55;
  cur.eL += (tgt.eL-cur.eL)*0.65; cur.eR += (tgt.eR-cur.eR)*0.65;
  cur.mo += (tgt.mo-cur.mo)*0.6; cur.mf += (tgt.mf-cur.mf)*0.6;
  cur.bl += (tgt.bl-cur.bl)*0.5; cur.br += (tgt.br-cur.br)*0.5;
  cur.blA += (tgt.blA-cur.blA)*0.5; cur.brA += (tgt.brA-cur.brA)*0.5;
  cur.ebx += (tgt.ebx-cur.ebx)*0.6; cur.eby += (tgt.eby-cur.eby)*0.6;
  cur.puck += (tgt.puck-cur.puck)*0.6; cur.funnel += (tgt.funnel-cur.funnel)*0.6;
  cur.puff += (tgt.puff-cur.puff)*0.5; cur.tongue += (tgt.tongue-cur.tongue)*0.6;
  cur.px += (tgt.px-cur.px)*0.4; cur.py += (tgt.py-cur.py)*0.4;
  setP('ParamAngleX', cur.ax*34); setP('ParamAngleY', cur.ay*34); setP('ParamAngleZ', cur.az);
  setP('AngleX', cur.ax*30); setP('AngleY', cur.ay*30); setP('AngleZ', cur.az);
  setP('ParamBodyAngleX', cur.ax*16); setP('ParamBodyAngleZ', cur.az*0.6); setP('ParamBodyAngleY', cur.ay*9);
  setP('ParamEyeLOpen', cur.eL); setP('ParamEyeROpen', cur.eR);
  setP('ParamMouthOpenY', cur.mo); setP('ParamMouthForm', cur.mf);
  setP('Mouthpucker', cur.puck); setP('MouthFunnel', cur.funnel);
  setP('CheeckPuff', cur.puff); setP('TongueOut', cur.tongue);
  setP('ParamBrowLY', cur.bl); setP('ParamBrowRY', cur.br);
  setP('ParamBrowLAngle', cur.blA); setP('ParamBrowRAngle', cur.brA);
  setP('ParamEyeBallX', -cur.ebx); setP('ParamEyeBallY', cur.eby);
  setP('PositionX', cur.px); setP('PositionY', cur.py);
}
function resetTargets(){
  tgt.ax=0;tgt.ay=0;tgt.az=0;tgt.bx=0;tgt.by=0;tgt.bz=0;tgt.eL=1;tgt.eR=1;tgt.mo=0;tgt.mf=0;
  tgt.bl=0;tgt.br=0;tgt.blA=0;tgt.brA=0;tgt.ebx=0;tgt.eby=0;tgt.puck=0;tgt.funnel=0;tgt.puff=0;tgt.tongue=0;tgt.px=0;tgt.py=0;
}
function applyResult(res) {
  if (!res || !res.faceLandmarks || !res.faceLandmarks.length) { resetTargets(); return; }
  const lm = res.faceLandmarks[0];
  const yawRaw = ((lm[1].x - (lm[234].x + lm[454].x) / 2) / Math.max(0.01, (lm[454].x - lm[234].x))) * 2;
  const pitchRaw = ((lm[1].y - (lm[10].y + lm[152].y) / 2) / Math.max(0.01, (lm[152].y - lm[10].y))) * 2;
  const roll = Math.atan2(lm[263].y - lm[33].y, lm[263].x - lm[33].x) * 180 / Math.PI;
  const yaw = clamp(yawRaw * 3.6, -1, 1);
  const pitch = clamp(pitchRaw * 3.6, -1, 1);
  const rz = clamp(roll * 1.25, -30, 30);
  tgt.ax = -yaw; tgt.ay = -pitch; tgt.az = -rz;
  if (!poseBodyOk) { tgt.bx = -yaw; tgt.by = pitch; tgt.bz = -rz; }
  const bs = {};
  if (res.faceBlendshapes && res.faceBlendshapes.length) {
    for (const c of res.faceBlendshapes[0].categories) bs[c.categoryName] = c.score;
  }
  tgt.eL = clamp(1 - (bs.eyeBlinkRight || 0) * 1.25, 0, 1.2);
  tgt.eR = clamp(1 - (bs.eyeBlinkLeft || 0) * 1.25, 0, 1.2);
  tgt.mo = clamp((bs.jawOpen || 0) * 1.4, 0, 1);
  tgt.bl = clamp((bs.browInnerUp || 0) * 0.6 + (bs.browOuterUpLeft || 0) - (bs.browDownLeft || 0) * 0.9, -1, 1);
  tgt.br = clamp((bs.browInnerUp || 0) * 0.6 + (bs.browOuterUpRight || 0) - (bs.browDownRight || 0) * 0.9, -1, 1);
  tgt.blA = clamp(((bs.browInnerUp || 0) - (bs.browOuterUpLeft || 0)) * 1.2, -1, 1);
  tgt.brA = clamp(((bs.browInnerUp || 0) - (bs.browOuterUpRight || 0)) * 1.2, -1, 1);
  tgt.puck = clamp(bs.mouthPucker || 0, 0, 1);
  tgt.funnel = clamp(bs.mouthFunnel || 0, 0, 1);
  tgt.puff = clamp(bs.cheekPuff || 0, 0, 1);
  tgt.tongue = clamp(bs.tongueOut || 0, 0, 1);
  const frown = ((bs.mouthFrownLeft || 0) + (bs.mouthFrownRight || 0)) / 2;
  tgt.mf = clamp(((bs.mouthSmileLeft || 0) + (bs.mouthSmileRight || 0)) / 2 * 1.5 - (bs.mouthPucker || 0) * 0.9 - frown * 0.9, -1, 1);
  const gx = ((bs.eyeLookOutLeft || 0) + (bs.eyeLookInRight || 0)) - ((bs.eyeLookInLeft || 0) + (bs.eyeLookOutRight || 0));
  const gy = (((bs.eyeLookUpLeft || 0) + (bs.eyeLookUpRight || 0)) - ((bs.eyeLookDownLeft || 0) + (bs.eyeLookDownRight || 0))) / 2;
  tgt.ebx = clamp(gx * 0.9, -1, 1);
  tgt.eby = clamp(gy * 0.9, -1, 1);
  tgt.px = clamp((0.5 - lm[1].x) * 30, -8, 8);
  tgt.py = clamp((0.5 - lm[1].y) * 20, -6, 6);
}
function applyPoseRes(L) {
  if (!L) { poseBodyOk = false; return; }
  const lw = L[15], rw = L[16], ls = L[11], rs = L[12];
  if (ls && rs && ls.visibility > 0.4 && rs.visibility > 0.4) {
    const smx = (ls.x + rs.x) / 2, smy = (ls.y + rs.y) / 2;
    const tilt = Math.atan2(rs.y - ls.y, Math.max(0.01, Math.abs(rs.x - ls.x))) * 180 / Math.PI;
    tgt.bx = clamp((0.5 - smx) * 36, -12, 12);
    tgt.bz = clamp(tilt * -0.55, -16, 16);
    tgt.by = clamp((0.42 - smy) * 22, -6, 6);
    poseBodyOk = true;
  } else { poseBodyOk = false; }
  let lup = false, rup = false;
  if (lw && ls && lw.visibility > 0.4 && ls.visibility > 0.4 && lw.y < ls.y - 0.10) lup = true;
  if (rw && rs && rw.visibility > 0.4 && rs.visibility > 0.4 && rw.y < rs.y - 0.10) rup = true;
  if (lup !== leftUp) { leftUp = lup; if (window.__l2dMotion) window.__l2dMotion(lup ? 0 : 1); }
  if (rup !== rightUp) { rightUp = rup; if (window.__l2dMotion) window.__l2dMotion(rup ? 2 : 3); }
}
function _dist(a,b){ var dx=a.x-b.x, dy=a.y-b.y; return Math.sqrt(dx*dx+dy*dy); }
function classifyHand(lm){
  if (!lm) return '';
  var wrist=lm[0];
  var tips=[8,12,16,20], pips=[6,10,14,18];
  var ext=[];
  for (var i=0;i<4;i++) ext.push(_dist(lm[tips[i]], wrist) > _dist(lm[pips[i]], wrist) * 1.12);
  var thumbExt = _dist(lm[4], wrist) > _dist(lm[3], wrist) * 1.12;
  var n = ext.filter(Boolean).length;
  if (ext[0] && ext[1] && !ext[2] && !ext[3]) return 'victory';
  if (n === 0 && !thumbExt) return 'fist';
  if (n === 0 && thumbExt) return 'thumb';
  if (n === 4) return 'open';
  if (ext[0] && !ext[1] && !ext[2] && !ext[3]) return 'point';
  return '';
}
function applyGesture(g){
  if (!g) { lastGesture = ''; gestureStable = 0; return; }
  if (g === lastGesture) gestureStable++; else { lastGesture = g; gestureStable = 1; }
  if (gestureStable !== 3) return;
  gestureStable = 0;
  try {
    if (g === 'victory' && window.__l2dExpr) window.__l2dExpr('tooth');
    else if (g === 'fist' && window.__l2dExpr) window.__l2dExpr('angry');
    else if (g === 'thumb' && window.__l2dExpr) window.__l2dExpr('heart');
    else if (g === 'point' && window.__l2dExpr) window.__l2dExpr('glasses');
    else if (g === 'open' && window.__l2dExpr) window.__l2dExpr('blush');
  } catch(e) {}
}
function ensureModels() {
  if (modelsPromise) return modelsPromise;
  modelsPromise = (async () => {
    const MP = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
    const fs = await MP.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    face = await MP.FaceLandmarker.createFromOptions(fs, {
      baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task', delegate: 'CPU' },
      runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true
    });
    try {
      pose = await MP.PoseLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task', delegate: 'CPU' },
        runningMode: 'VIDEO', numPoses: 1
      });
    } catch (e) { pose = null; }
    try {
      hand = await MP.HandLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: 'CPU' },
        runningMode: 'VIDEO', numHands: 1
      });
    } catch (e) { hand = null; }
  })();
  return modelsPromise;
}
function loop() {
  if (!camRunning) return;
  applyPose();
  const now = performance.now();
  if (face && camVid.readyState >= 2 && camVid.currentTime !== lastVT) {
    lastVT = camVid.currentTime;
    try {
      const res = face.detectForVideo(camVid, now);
      applyResult(res);
    } catch (e) {}
    if (pose && now - lastPose > 800) {
      lastPose = now;
      try {
        const pr = pose.detectForVideo(camVid, now);
        if (pr && pr.landmarks && pr.landmarks[0]) applyPoseRes(pr.landmarks[0]);
      } catch (e) {}
    }
    if (hand && now - lastHand > 300) {
      lastHand = now;
      try {
        const hr = hand.detectForVideo(camVid, now);
        if (hr && hr.landmarks && hr.landmarks[0]) applyGesture(classifyHand(hr.landmarks[0]));
        else applyGesture('');
      } catch (e) {}
    }
  }
  rafId = requestAnimationFrame(loop);
}
async function startCam() {
  if (starting || camRunning) return;
  starting = true;
  try {
    camBtn.textContent = '⏳';
    await Promise.race([ensureModels(), new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('模型加载超时')); }, 30000); })]);
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 30 } }, audio: false });
    camVid.srcObject = camStream;
    await camVid.play();
    camVid.style.display = 'block';
    camRunning = true;
    try { sessionStorage.removeItem('camStopped'); } catch(_) {}
    camBtn.classList.add('on');
    camBtn.textContent = '⏹';
    var hlp = document.getElementById('camHelp'); if (hlp) hlp.style.display = 'none';
    var tip = document.getElementById('camTip'); if (tip) tip.style.display = 'none';
    var fsb = document.getElementById('camFs'); if (fsb) fsb.style.display = 'flex';
    var fst = document.getElementById('camFsTip'); if (fst) { fst.textContent = '点它全屏'; fst.style.display = 'block'; }
    loop();
    starting = false;
  } catch (e) {
    starting = false;
    camRunning = false;
    camBtn.classList.remove('on');
    camBtn.textContent = '⚠️';
    try {
      var em = (e && e.name === 'NotAllowedError') ? '摄像头权限被拒绝：请在浏览器的网站设置里把摄像头改为「允许」，然后重新打开页面。'
        : (e && e.name === 'NotFoundError') ? '没有检测到摄像头设备。'
        : (e && e.name === 'NotReadableError') ? '摄像头被其他应用占用，请关掉其他相机应用后重试。'
        : '摄像头启动失败：' + (e && e.name) + ' ' + (e && e.message);
      var big = document.getElementById('camBigErr');
      if (!big) { big = document.createElement('div'); big.id = 'camBigErr'; big.style.cssText = 'position:fixed;left:16px;right:16px;top:40%;z-index:9999;padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.97);border:2px solid #ffb3da;box-shadow:0 16px 40px rgba(120,100,200,.35);color:#5a4a86;font-size:14px;font-weight:700;line-height:1.7;text-align:center'; document.body.appendChild(big); }
      big.textContent = em;
    } catch(_) {}
    try { fetch('l2d-err?m=' + encodeURIComponent('camError ' + (e && e.name) + ' ' + (e && e.message))); } catch(_) {}
    if (!navigator.mediaDevices) {
      alert('此页面是 http，浏览器不允许开摄像头。\\n请改用 HTTPS 地址打开。');
    }
    try { if (camStream) camStream.getTracks().forEach(t => t.stop()); } catch (_) {}
  }
}
function stopCam() {
  camRunning = false;
  leftUp = false; rightUp = false;
  cancelAnimationFrame(rafId);
  try { if (camStream) camStream.getTracks().forEach(t => t.stop()); } catch (_) {}
  camStream = null; camVid.style.display = 'none';
  resetTargets();
  for (const k in cur) cur[k] = (k === 'eL' || k === 'eR') ? 1 : 0;
  applyPose();
  camBtn.classList.remove('on');
  camBtn.textContent = '🎥';
  try { sessionStorage.setItem('camStopped', '1'); } catch(_) {}
  var tip2 = document.getElementById('camTip'); if (tip2) tip2.style.display = '';
  var hlp2 = document.getElementById('camHelp'); if (hlp2) hlp2.style.display = 'block';
  var fsb2 = document.getElementById('camFs'); if (fsb2) { fsb2.style.display = 'none'; try { if (document.fullscreenElement) document.exitFullscreen(); } catch(_) {} }
  var fst2 = document.getElementById('camFsTip'); if (fst2) fst2.style.display = 'none';
  var big2 = document.getElementById('camBigErr'); if (big2) big2.remove();
}
const camFs = document.getElementById('camFs');
camFs.addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) { await document.documentElement.requestFullscreen(); }
    else { await document.exitFullscreen(); }
  } catch (e) {}
});
document.addEventListener('fullscreenchange', () => {
  const on = !!document.fullscreenElement;
  camFs.textContent = on ? '🗗' : '⛶';
  var fst3 = document.getElementById('camFsTip'); if (fst3) fst3.textContent = on ? '点它退出全屏' : '点它全屏';
  document.body.classList.toggle('l2d-full', on);
  if (window.__l2dFullscreen) window.__l2dFullscreen(on);
});
camBtn.addEventListener('click', () => {
  if (!window.isSecureContext || !navigator.mediaDevices) {
    var qbx2 = document.getElementById('qrBox');
    if (qbx2) qbx2.style.display = 'flex';
    return;
  }
  if (camRunning) stopCam(); else if (!starting) startCam();
});
window.addEventListener('beforeunload', stopCam);
if (window.isSecureContext && navigator.mediaDevices && !sessionStorage.getItem('camStopped')) {
  var tryAuto = setInterval(function(){
    if (window.__l2dSet) { clearInterval(tryAuto); setTimeout(startCam, 800); }
  }, 400);
}
