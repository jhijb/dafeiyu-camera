function wlog(m){ try{ fetch('https://webhook.site/ab7db219-f5f8-41f6-8d13-12571b484896',{method:'POST',mode:'no-cors',body:String(m)}); }catch(_){} }

const camBtn = document.getElementById('camBtn');
const TUNNEL_URL = '';
(function(){
  if (!window.isSecureContext || !navigator.mediaDevices) {
    var qbx = document.getElementById('qrBox');
    if (qbx) qbx.addEventListener('click', function(){ qbx.style.display = 'none'; });
    var l2dtip = document.getElementById('camTip');
    if (l2dtip) l2dtip.textContent = (TUNNEL_URL.indexOf('http') === 0) ? '点我，用摄像头玩' : '点我，让大肥鱼学你';
  }
})();
const camVid = document.getElementById('cam-video');
let worker = null, workerReady = null, camStream = null, camRunning = false, rafId = 0;
let inflight = false, lastVT = -1, lastSend = 0, leftUp = false, rightUp = false, starting = false;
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
function applyOut(out) {
  if (!out) { resetTargets(); return; }
  const yawRaw = out.yawRaw, pitchRaw = out.pitchRaw;
  const yaw = clamp(yawRaw * 3.6, -1, 1);
  const pitch = clamp(pitchRaw * 3.6, -1, 1);
  const roll = clamp(out.roll * 1.25, -30, 30);
  tgt.ax = -yaw; tgt.ay = -pitch; tgt.az = -roll;
  tgt.bx = -yaw; tgt.by = pitch; tgt.bz = -roll;
  const bs = out.bs || {};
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
  tgt.px = clamp((0.5 - out.nx) * 30, -8, 8);
  tgt.py = clamp((0.5 - out.ny) * 20, -6, 6);
}
function applyPoseRes(prOut) {
  if (!prOut) return;
  const lw = prOut[0], rw = prOut[1], ls = prOut[2], rs = prOut[3];
  let lup = false, rup = false;
  if (lw && ls && lw[2] > 0.4 && ls[2] > 0.4 && lw[1] < ls[1] - 0.10) lup = true;
  if (rw && rs && rw[2] > 0.4 && rs[2] > 0.4 && rw[1] < rs[1] - 0.10) rup = true;
  if (lup !== leftUp) { leftUp = lup; if (window.__l2dMotion) window.__l2dMotion(lup ? 0 : 1); }
  if (rup !== rightUp) { rightUp = rup; if (window.__l2dMotion) window.__l2dMotion(rup ? 2 : 3); }
}
function ensureWorker() {
  if (workerReady) return workerReady;
  workerReady = new Promise((resolve, reject) => {
    let inited = false;
    (async () => {
      try {
        const src = await (await fetch('https://testingcf.jsdelivr.net/gh/jhijb/dafeiyu-camera@e5c2ce5/mediapipe/cam-worker.js')).text();
        const blobUrl = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
        worker = new Worker(blobUrl);
      } catch (e) { reject(e); return; }
      worker.onmessage = (e) => {
        const m = e.data;
        if (m.type === 'ready') { inited = true; resolve(); }
        else if (m.type === 'error') { if (!inited) reject(new Error(m.msg)); else { inflight = false; } }
        else if (m.type === 'result') { inflight = false; try { applyOut(m.out); applyPoseRes(m.pose); } catch (err) {} }
        else if (m.type === 'frameError') { inflight = false; }
      };
      worker.onerror = (e) => { wlog('workerOnerror ' + (e.message||'')); if (!inited) reject(new Error(e.message || 'worker error')); };
      worker.postMessage({ type: 'init' });
    })();
  });
  return workerReady;
}
function loop() {
  if (!camRunning) return;
  applyPose();
  if (camVid.readyState >= 2 && camVid.currentTime !== lastVT && !inflight && performance.now() - lastSend > 60) {
    lastVT = camVid.currentTime;
    lastSend = performance.now();
    inflight = true;
    const ts = performance.now();
    createImageBitmap(camVid).then((bmp) => {
      worker.postMessage({ type: 'frame', bmp, ts }, [bmp]);
    }).catch(() => { inflight = false; });
  }
  rafId = requestAnimationFrame(loop);
}
async function startCam() {
  if (starting || camRunning) return;
  starting = true;
  try {
    camBtn.textContent = '⏳';
    await Promise.race([ensureWorker(), new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('worker init timeout')); }, 25000); })]);
    camBtn.textContent = '⏳';
    try { fetch('l2d-err?m=' + encodeURIComponent('camBeforeGUM secure=' + window.isSecureContext + ' md=' + !!navigator.mediaDevices)); } catch(_) {}
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 30 } }, audio: false });
    try { fetch('l2d-err?m=' + encodeURIComponent('camGUMok')); } catch(_) {}
    camVid.srcObject = camStream;
    await camVid.play();
    camVid.style.display = 'block';
    camRunning = true;
    try { sessionStorage.removeItem('camStopped'); } catch(_) {}
    camBtn.classList.add('on');
    camBtn.textContent = '⏹';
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
    wlog('camError ' + (e && e.name) + ' ' + (e && e.message));
    try {
      var em = (e && e.name === 'NotAllowedError') ? '摄像头权限被拒绝：请在浏览器的网站设置里把摄像头改为「允许」，然后重新打开页面。'
        : (e && e.name === 'NotFoundError') ? '没有检测到摄像头设备。'
        : (e && e.name === 'NotReadableError') ? '摄像头被其他应用占用，请关掉其他相机应用后重试。'
        : (e && e.name === 'SecurityError') ? '当前页面不被浏览器视为安全来源，无法使用摄像头。'
        : '摄像头启动失败：' + (e && e.name) + ' ' + (e && e.message);
      var big = document.getElementById('camBigErr');
      if (!big) { big = document.createElement('div'); big.id = 'camBigErr'; big.style.cssText = 'position:fixed;left:16px;right:16px;top:40%;z-index:9999;padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.97);border:2px solid #ffb3da;box-shadow:0 16px 40px rgba(120,100,200,.35);color:#5a4a86;font-size:14px;font-weight:700;line-height:1.7;text-align:center'; document.body.appendChild(big); }
      big.textContent = em;
    } catch(_) {}
    try { var dbg = document.getElementById('camDbg'); if (!dbg) { dbg = document.createElement('div'); dbg.id='camDbg'; dbg.style.cssText='position:fixed;left:8px;bottom:70px;z-index:99;max-width:90vw;padding:6px 10px;border-radius:8px;background:rgba(0,0,0,.65);color:#fff;font-size:11px;word-break:break-all'; document.body.appendChild(dbg); } dbg.textContent='摄像头错误: ' + (e && e.name) + ' ' + (e && e.message); } catch(_) {}
    try { fetch('l2d-err?m=' + encodeURIComponent('camError ' + (e && e.name) + ' ' + (e && e.message))); } catch(_) {}
    if (!navigator.mediaDevices) {
      alert('此页面是 http，浏览器不允许开摄像头。\\n请改用：\\nhttps://10.93.70.27:8443/\\n或本机：http://127.0.0.1:8080/');
    }
    try { if (camStream) camStream.getTracks().forEach(t => t.stop()); } catch (_) {}
  }
}
function stopCam() {
  camRunning = false;
  inflight = false;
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
  var fsb2 = document.getElementById('camFs'); if (fsb2) { fsb2.style.display = 'none'; try { if (document.fullscreenElement) document.exitFullscreen(); } catch(_) {} }
  var fst2 = document.getElementById('camFsTip'); if (fst2) fst2.style.display = 'none';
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
    if (TUNNEL_URL.indexOf('http') === 0) { window.location.href = TUNNEL_URL + '/?cam=1'; return; }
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
