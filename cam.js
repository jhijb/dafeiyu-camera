const CDN = 'https://testingcf.jsdelivr.net/gh/jhijb/dafeiyu-camera@main/';
const _IC_CAM='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5h3l1.6-2.2h7.8L17.5 8.5h3v10h-17z"/><circle cx="12" cy="13.2" r="3.3"/></svg>';
const _IC_STOP='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>';
const _IC_ERR='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 7v6M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>';
const _IC_FS_ON='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
const _IC_FS_OFF='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
const camBtn = document.getElementById('camBtn');
const camVid = document.getElementById('cam-video');
let worker = null, workerReady = null, camStream = null, camRunning = false, rafId = 0, starting = false;
let inflight = false, lastVT = -1, lastSend = 0, leftUp = false, rightUp = false, poseBodyOk = false;
let lastGesture = '', gestureStable = 0;
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
function setP(id, v) { if (window.__l2dSet) window.__l2dSet(id, v); }

const cur = {ax:0,ay:0,az:0,bx:0,by:0,bz:0,eL:1,eR:1,mo:0,mf:0,bl:0,br:0,blA:0,brA:0,ebx:0,eby:0,puck:0,funnel:0,puff:0,tongue:0,px:0,py:0};
const tgt = {ax:0,ay:0,az:0,bx:0,by:0,bz:0,eL:1,eR:1,mo:0,mf:0,bl:0,br:0,blA:0,brA:0,ebx:0,eby:0,puck:0,funnel:0,puff:0,tongue:0,px:0,py:0};
window.__camApply = applyPose;
function applyPose(){
  cur.ax += (tgt.ax-cur.ax)*0.55; cur.ay += (tgt.ay-cur.ay)*0.55; cur.az += (tgt.az-cur.az)*0.55;
  cur.bx += (tgt.bx-cur.bx)*0.55; cur.by += (tgt.by-cur.by)*0.55; cur.bz += (tgt.bz-cur.bz)*0.55;
  cur.eL += (tgt.eL-cur.eL)*0.8; cur.eR += (tgt.eR-cur.eR)*0.8;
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
  if (window.__autoBlinkUntil && performance.now() < window.__autoBlinkUntil) { setP('ParamEyeLOpen', 0); setP('ParamEyeROpen', 0); }
  try {
    if (window.__camRunning) {
      var _st = [];
      if (cur.eL < 0.4 || cur.eR < 0.4) _st.push('闭眼或眨眼');
      if (cur.mo > 0.25) _st.push('张着嘴');
      if (cur.mf > 0.35) _st.push('在笑');
      if (Math.abs(cur.az) > 6) _st.push('歪着头');
      if (leftUp) _st.push('举着左手');
      if (rightUp) _st.push('举着右手');
      var _gl = { victory: '剪刀手', fist: '握拳', thumb: '竖大拇指', open: '张开手掌', point: '伸食指' };
      if (lastGesture && _gl[lastGesture]) _st.push('手势是' + _gl[lastGesture]);
      window.__camState = _st.length ? _st.join('、') : '正看着镜头';
    } else { window.__camState = ''; }
  } catch(e) {}
}
function resetTargets(){
  tgt.ax=0;tgt.ay=0;tgt.az=0;tgt.bx=0;tgt.by=0;tgt.bz=0;tgt.eL=1;tgt.eR=1;tgt.mo=0;tgt.mf=0;
  tgt.bl=0;tgt.br=0;tgt.blA=0;tgt.brA=0;tgt.ebx=0;tgt.eby=0;tgt.puck=0;tgt.funnel=0;tgt.puff=0;tgt.tongue=0;tgt.px=0;tgt.py=0;
}
function applyOut(t) {
  if (t && typeof t.teeth === 'number') {
    var __tn = performance.now();
    if (t.teeth > 0.62) {
      if (__tn - (window.__teethT || 0) > 1300) {
        window.__teethT = __tn;
        try { if (window.__l2dExpr) window.__l2dExpr('tooth'); } catch(e) {}
      }
    }
  }
  if (!t) { tgt.eL=1; tgt.eR=1; tgt.mo=0; tgt.mf=0; tgt.bl=0; tgt.br=0; tgt.blA=0; tgt.brA=0; tgt.ebx=0; tgt.eby=0; tgt.puck=0; tgt.funnel=0; tgt.puff=0; tgt.px=0; tgt.py=0; tgt.ax=0; tgt.ay=0; tgt.az=0; if(!poseBodyOk){tgt.bx=0;tgt.by=0;tgt.bz=0;} return; }
  tgt.ax=t.ax; tgt.ay=t.ay; tgt.az=t.az;
  if(!poseBodyOk){ tgt.bx=t.bx; tgt.by=t.by; tgt.bz=t.bz; }
  tgt.eL=t.eL; tgt.eR=t.eR; tgt.mo=t.mo; tgt.mf=t.mf;
  tgt.bl=t.bl; tgt.br=t.br; tgt.blA=t.blA; tgt.brA=t.brA;
  tgt.ebx=t.ebx; tgt.eby=t.eby; tgt.puck=t.puck; tgt.funnel=t.funnel;
  tgt.puff=t.puff; tgt.tongue=t.tongue; tgt.px=t.px; tgt.py=t.py;
}
function applyPoseRes(L) {
  if (!L) { poseBodyOk = false; return; }
  const ls=L[0], rs=L[1], lw=L[2], rw=L[3];
  if (ls && rs && ls[2] > 0.4 && rs[2] > 0.4) {
    const smx=(ls[0]+rs[0])/2, smy=(ls[1]+rs[1])/2;
    const tilt=Math.atan2(rs[1]-ls[1], Math.max(0.01, Math.abs(rs[0]-ls[0]))) * 180 / Math.PI;
    tgt.bx=clamp((0.5-smx)*36, -12, 12);
    tgt.bz=clamp(tilt*-0.55, -16, 16);
    tgt.by=clamp((0.42-smy)*22, -6, 6);
    poseBodyOk = true;
  } else { poseBodyOk = false; }
  let lup=false, rup=false;
  if (lw && ls && lw[2]>0.4 && ls[2]>0.4 && lw[1] < ls[1]-0.10) lup=true;
  if (rw && rs && rw[2]>0.4 && rs[2]>0.4 && rw[1] < rs[1]-0.10) rup=true;
  if (lup !== leftUp) { leftUp=lup; if (window.__l2dMotion) window.__l2dMotion(lup?0:1); }
  if (rup !== rightUp) { rightUp=rup; if (window.__l2dMotion) window.__l2dMotion(rup?2:3); }
}
function showGestureHint(g){
  try {
    var h=document.getElementById('gestHint');
    if(!h){ h=document.createElement('div'); h.id='gestHint'; h.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:214px;z-index:8;padding:5px 14px;border-radius:2px;font-size:11px;font-weight:600;letter-spacing:1px;color:#2f4050;background:#fbf7ee;border:1px solid rgba(47,64,80,.16);box-shadow:0 6px 16px rgba(60,72,86,.12);pointer-events:none;display:none'; document.body.appendChild(h); }
    var m={victory:'✌️ 剪刀手',fist:'✊ 握拳',thumb:'👍 点赞',open:'✋ 张开手掌',point:'👆 食指'};
    h.textContent='识别到：'+(m[g]||g); h.style.display='block';
    clearTimeout(window.__gestHintT); window.__gestHintT=setTimeout(function(){ h.style.display='none'; },1200);
  } catch(e) {}
}
function applyGesture(g){
  if (!g) { lastGesture=''; gestureStable=0; return; }
  showGestureHint(g);
  if (window.__rpsActive && (g==='fist'||g==='victory'||g==='open') && window.__rpsInput) { try { window.__rpsInput(g); } catch(e) {} }
  if (window.__rpsActive) return;
  if (g===lastGesture) gestureStable++; else { lastGesture=g; gestureStable=1; }
  if (gestureStable < 2) return;
  gestureStable = 0;
  try {
    if (g==='victory' && window.__l2dExpr) window.__l2dExpr('tooth');
    else if (g==='fist' && window.__l2dExpr) window.__l2dExpr('angry');
    else if (g==='thumb' && window.__l2dExpr) window.__l2dExpr('heart');
    else if (g==='point' && window.__l2dExpr) window.__l2dExpr('glasses');
    else if (g==='open' && window.__l2dExpr) window.__l2dExpr('blush');
  } catch(e) {}
}
function showCamHelp(msg){
  try{
    var d=document.getElementById('camHelp');
    if(!d){ d=document.createElement('div'); d.id='camHelp'; d.style.cssText='position:fixed;left:50%;top:66px;transform:translateX(-50%);z-index:8;max-width:min(340px,90vw);padding:14px 20px;border-radius:4px;background:#fbf7ee;border:1px solid rgba(47,64,80,.16);box-shadow:0 10px 24px rgba(60,72,86,.10);color:#2f4050;font-size:11.5px;line-height:1.95;letter-spacing:.4px;text-align:center'; document.body.appendChild(d); }
    d.innerHTML=msg; d.style.display='block';
  }catch(_){}
}
(function(){
  if(!window.isSecureContext || !navigator.mediaDevices){ showCamHelp('摄像头需要在 HTTPS 页面使用'); return; }
  showCamHelp('<b>点左下角相机，让她学你</b><br><span class="how-g">✌️兔牙　✊生气　👍爱心　👆眼镜　✋脸红</span>');
})();
function ensureWorker() {
  if (workerReady) return workerReady;
  workerReady = new Promise((resolve, reject) => {
    let inited=false;
    (async()=>{
      try {
        const src = await (await fetch('mediapipe/cam-worker.js?v=67')).text();
        const burl = URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
        worker = new Worker(burl);
      } catch(e){ reject(e); return; }
      worker.onmessage = (e)=>{
        const m=e.data;
        if(m.type==='ready'){ inited=true; resolve(); return; }
        if(m.type==='error'){ if(!inited){ reject(new Error(m.msg)); } inflight=false; return; }
        if(m.type==='result'){
          inflight=false;
          try{
            applyOut(m.t); if(m.pose) applyPoseRes(m.pose); applyGesture(m.gesture||'');
            var vt=document.getElementById('verTag'); if(vt) vt.textContent = m.t ? 'v101 · 跟手中' : 'v101 · 等人脸';
          }catch(err){
            var vt2=document.getElementById('verTag'); if(vt2) vt2.textContent='v101 · 写入错误';
          }
          return;
        }
        if(m.type==='frameError'){ inflight=false; var vt3=document.getElementById('verTag'); if(vt3) vt3.textContent='v101 · 识别异常'; }
      };
      worker.onerror = (e)=>{ if(!inited) reject(new Error(e.message||'worker error')); };
      worker.postMessage({type:'init', base: CDN + 'mediapipe/'});
    })();
  });
  return workerReady;
}
function loop() {
  if (!camRunning) return;
  const now = performance.now();
  if (camVid.readyState >= 2 && camVid.currentTime !== lastVT && !inflight && now - lastSend > 60) {
    lastVT = camVid.currentTime; lastSend = now; inflight = true;
    const ts = now;
    createImageBitmap(camVid).then((bmp)=>{
      worker.postMessage({type:'frame', bmp, ts}, [bmp]);
    }).catch(()=>{ inflight=false; });
  }
  rafId = requestAnimationFrame(loop);
}
async function startCam() {
  if (starting || camRunning) return;
  starting = true;
  try {
    camBtn.innerHTML = '<span class="cam-spin"></span>';
    await Promise.race([ensureWorker(), new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('模型加载超时')); }, 180000); })]);
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 30 } }, audio: false });
    camVid.srcObject = camStream;
    await camVid.play();
    camVid.style.display = 'block';
    camRunning = true; window.__camRunning = true; if (window.__idleWake) window.__idleWake();
    try { sessionStorage.removeItem('camStopped'); } catch(_) {}
    camBtn.classList.add('on');
    camBtn.innerHTML = _IC_STOP;
    var hlp = document.getElementById('camHelp'); if (hlp) hlp.style.display = 'none';
    var tip = document.getElementById('camTip'); if (tip) tip.style.display = 'none';
    var fsb = document.getElementById('camFs'); if (fsb) fsb.style.display = 'flex';
    var fst = document.getElementById('camFsTip'); if (fst) { fst.textContent = '全屏观看'; fst.style.display = 'block'; }
    loop();
    starting = false;
  } catch (e) {
    starting = false;
    camRunning = false;
    camBtn.classList.remove('on');
    camBtn.innerHTML = _IC_ERR;
    try {
      var em = (e && e.name === 'NotAllowedError') ? '摄像头权限被拒绝：请在浏览器的网站设置里把摄像头改为「允许」，然后重新打开页面。'
        : (e && e.name === 'NotFoundError') ? '没有检测到摄像头设备。'
        : (e && e.name === 'NotReadableError') ? '摄像头被其他应用占用，请关掉其他相机应用后重试。'
        : '摄像头启动失败：' + (e && e.name) + ' ' + (e && e.message);
      var big = document.getElementById('camBigErr');
      if (!big) { big = document.createElement('div'); big.id='camBigErr'; big.style.cssText='position:fixed;left:16px;right:16px;top:40%;z-index:9999;padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.97);border:2px solid #ffb3da;box-shadow:0 16px 40px rgba(120,100,200,.35);color:#5a4a86;font-size:14px;font-weight:700;line-height:1.7;text-align:center'; document.body.appendChild(big); }
      big.textContent = em;
    } catch(_) {}
    try { if (camStream) camStream.getTracks().forEach(t => t.stop()); } catch (_) {}
  }
}
function stopCam() {
  camRunning = false; window.__camRunning = false; if (window.__idleWake) window.__idleWake();
  inflight = false;
  leftUp = false; rightUp = false;
  cancelAnimationFrame(rafId);
  try { if (camStream) camStream.getTracks().forEach(t => t.stop()); } catch (_) {}
  camStream = null; camVid.style.display = 'none';
  resetTargets();
  for (const k in cur) cur[k] = (k === 'eL' || k === 'eR') ? 1 : 0;
  applyPose();
  camBtn.classList.remove('on');
  camBtn.innerHTML = _IC_CAM;
  try { sessionStorage.setItem('camStopped', '1'); } catch(_) {}
  var tip2 = document.getElementById('camTip'); if (tip2) tip2.style.display = '';
  var hlp2 = document.getElementById('camHelp'); if (hlp2) hlp2.style.display = 'block';
  var fsb2 = document.getElementById('camFs'); if (fsb2) { fsb2.style.display = 'none'; try { if (document.fullscreenElement) document.exitFullscreen(); } catch(_) {} }
  var fst2 = document.getElementById('camFsTip'); if (fst2) fst2.style.display = 'none';
  var _bb2 = document.getElementById('bustBtn'); if (_bb2) _bb2.style.display = 'none';
  var big2 = document.getElementById('camBigErr'); if (big2) big2.remove();
}
const camFs = document.getElementById('camFs');
var bustBtn = document.getElementById('bustBtn');
if (bustBtn) bustBtn.addEventListener('click', function(){ if (window.__l2dBustToggle) window.__l2dBustToggle(); });
camFs.addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) { await document.documentElement.requestFullscreen(); }
    else { await document.exitFullscreen(); }
  } catch (e) {}
});
document.addEventListener('fullscreenchange', () => {
  const on = !!document.fullscreenElement;
  camFs.innerHTML = on ? _IC_FS_ON : _IC_FS_OFF;
  var fst3 = document.getElementById('camFsTip'); if (fst3) fst3.textContent = on ? '退出全屏' : '全屏观看';
  document.body.classList.toggle('l2d-full', on);
  var _bb = document.getElementById('bustBtn');
  if (_bb) {
    _bb.style.cssText = 'position:fixed!important;right:18px!important;left:auto!important;bottom:150px!important;top:auto!important;z-index:7;width:44px!important;height:44px!important;padding:0!important;border-radius:50%!important;font-size:0!important;line-height:1!important;color:#f7f2e7!important;background:#2f4050!important;border:1px solid rgba(47,64,80,.95)!important;box-shadow:0 0 0 3px rgba(247,242,231,.75),0 8px 20px rgba(47,64,80,.22)!important;transform:none!important;display:' + (on ? 'flex' : 'none') + '!important;align-items:center!important;justify-content:center!important;cursor:pointer;';
  }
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
