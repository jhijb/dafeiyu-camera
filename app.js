
var CDN = 'https://testingcf.jsdelivr.net/gh/jhijb/dafeiyu-camera@main/';
var SAY_BASE = (function(){ try { return document.baseURI.replace(/[^/]*$/, ''); } catch(e) { return CDN; } })();
function wlog(m){ try{ fetch('https://webhook.site/ab7db219-f5f8-41f6-8d13-12571b484896',{method:'POST',mode:'no-cors',body:String(m)}); }catch(_){} }
function showErr(m){ wlog('ERR '+m); try{ var d=document.getElementById('errBox'); if(!d){ d=document.createElement('div'); d.id='errBox'; d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:999;padding:8px 10px;border-radius:10px;background:rgba(180,20,40,.88);color:#fff;font-size:12px;word-break:break-all'; document.body.appendChild(d);} d.textContent=m; }catch(_){} }
window.addEventListener('error', function(e){ showErr('JS错误: '+(e.message||''));
  try{ fetch('l2d-err?m='+encodeURIComponent((e.message||'')+' @'+(e.filename||'')+':'+(e.lineno||0))); }catch(_){}
});
window.addEventListener('unhandledrejection', function(e){ showErr('加载失败: '+((e.reason&&e.reason.message)||e.reason||''));
  try{ fetch('l2d-err?m='+encodeURIComponent('reject:'+((e.reason&&e.reason.message)||e.reason||''))); }catch(_){}
});
window.addEventListener('load', function(){
  try {
    var W = Math.min(Math.floor(window.innerWidth * 0.74), 460), H = Math.min(Math.floor(window.innerHeight * 0.80), 620);
    var cvs = document.createElement('canvas');
    cvs.id = 'l2d-canvas';
    cvs.style.cssText = 'position:fixed;right:0;bottom:0;width:'+W+'px;height:'+H+'px;z-index:3;pointer-events:auto;cursor:pointer;';
    document.body.appendChild(cvs);
    var app = new PIXI.Application({ view: cvs, transparent: true, width: W, height: H, antialias: true, resolution: window.devicePixelRatio || 1, autoDensity: true, preserveDrawingBuffer: true });
    PIXI.live2d.Live2DModel.from(CDN+'live2d4/dafeiyu.model3.json?v=' + Date.now()).then(function(model){
      var im = model.internalModel || {};
      var mw = model.width || im.width || 1000;
      var mh = model.height || im.height || 1000;
      app.stage.addChild(model);
      var s = Math.min(H / mh, W / mw) * 0.98;
      model.scale.set(s);
      model.pivot.set(mw / 2, mh / 2);
      var cx = W / 2, cy = H - mh * s / 2;
      model.x = cx;
      model.y = cy;
      var _bustMode = false;
      var _SVG_BUST = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.4" r="3.5"/><path d="M4.6 20c0-4 3.3-6.6 7.4-6.6s7.4 2.6 7.4 6.6"/></svg>';
      var _SVG_FULL = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.4" r="2.2"/><path d="M12 6.8v6.6M8.2 9.5h7.6M12 13.4 8.6 19.6M12 13.4l3.4 6.2"/></svg>';
      window.__l2dBustToggle = function() {
        _bustMode = !_bustMode;
        var b = document.getElementById('bustBtn');
        if (b) { b.innerHTML = _bustMode ? _SVG_FULL : _SVG_BUST; b.title = _bustMode ? '切回全身' : '半身模式'; }
        if (document.fullscreenElement && window.__l2dFullscreen) window.__l2dFullscreen(true);
      };
      window.__l2dFullscreen = function(on) {
        try {
          if (on) {
            var fw = window.innerWidth, fh = window.innerHeight;
            cvs.style.width = '100vw'; cvs.style.height = '100vh';
            app.renderer.resize(fw, fh);
            if (_bustMode) {
              var fs = (fh / (mh * 0.45)) * 0.98;
              model.scale.set(fs);
              model.x = fw / 2;
              model.y = (mh / 2) * fs + fh * 0.02;
            } else {
              var fs2 = Math.min(fh / mh, fw / mw) * 0.96;
              model.scale.set(fs2);
              model.x = fw / 2; model.y = fh / 2;
            }
          } else {
            cvs.style.width = W + 'px'; cvs.style.height = H + 'px';
            app.renderer.resize(W, H);
            model.scale.set(s);
            model.x = cx; model.y = cy;
          }
        } catch(e) {}
      };
      try {
        var cm = model.internalModel.coreModel;
        try { cm.setPartOpacityById('Part46', 0); try { cm.setPartOpacityById('Part10', 0); } catch(e){} } catch(e){}
        try {
          var _im0 = model.internalModel, _origUpdate = _im0.update.bind(_im0);
          _im0.update = function(dt, elapsed) {
            _origUpdate(dt, elapsed);
            try { cm.setPartOpacityById('Part46', 0); cm.setPartOpacityById('Part10', 0); } catch(e) {}
          };
        } catch(e) {}
        fetch('l2d-err?m='+encodeURIComponent('hidePart46 ok'));
      } catch(e) { try{ fetch('l2d-err?m='+encodeURIComponent('hidePart46 fail:'+(e&&e.message||e))); }catch(_){} }
      // 官方 Cubism Core 鼻子网格：从 Core 读取 Part46 的顶点/UV/索引，用独立 PIXI 网格绘制（避开原渲染器黑块）
      var _noseMesh = null, _nosePos = null, _noseUV = null, _noseGeom = null, _noseDrawables = [], _noseRaw = null;
      try {
        var _cmWrap = model.internalModel.coreModel;
        var _raw = _cmWrap._model || _cmWrap;
        var _pids = Array.from(_raw.parts.ids || []);
        var _pi = _pids.indexOf('Part46');
        var _dd = _raw.drawables;
        var _noseDi = [];
        for (var _i = 0; _i < _dd.count; _i++) if (_dd.parentPartIndices[_i] === _pi) _noseDi.push(_i);
        if (_noseDi.length && model.textures && model.textures.length) {
          var _tv = 0, _ti = 0;
          for (var _a = 0; _a < _noseDi.length; _a++) { var _di = _noseDi[_a]; _tv += _dd.vertexCounts[_di]; _ti += _dd.indexCounts[_di]; }
          _nosePos = new Float32Array(_tv * 2); _noseUV = new Float32Array(_tv * 2);
          var _ix = new Uint16Array(_ti), _vo = 0, _io = 0;
          var _cw = _raw.canvasinfo.CanvasWidth;
          var _ch = _raw.canvasinfo.CanvasHeight;
          var _ppu = _raw.canvasinfo.PixelsPerUnit;
          for (var _b = 0; _b < _noseDi.length; _b++) {
            var _d2 = _noseDi[_b], _vp = _dd.vertexPositions[_d2], _uv = _dd.vertexUvs[_d2], _idx = _dd.indices[_d2], _vc = _dd.vertexCounts[_d2];
            for (var _k = 0; _k < _vc; _k++) {
              _nosePos[(_vo + _k) * 2] = _vp[_k * 2] * _ppu + _cw / 2;
              _nosePos[(_vo + _k) * 2 + 1] = _ch / 2 - _vp[_k * 2 + 1] * _ppu;
              _noseUV[(_vo + _k) * 2] = _uv[_k * 2];
              _noseUV[(_vo + _k) * 2 + 1] = 1 - _uv[_k * 2 + 1];
            }
            for (var _q = 0; _q < _idx.length; _q++) _ix[_io + _q] = _idx[_q] + _vo;
            _vo += _vc; _io += _idx.length;
          }
          _noseRaw = _raw; _noseDrawables = _noseDi;
          _noseGeom = new PIXI.Geometry();
          _noseGeom.addAttribute('aVertexPosition', _nosePos, 2);
          _noseGeom.addAttribute('aTextureCoord', _noseUV, 2);
          _noseGeom.addIndex(_ix);
          var _tex = model.textures[_dd.textureIndices[_noseDi[0]]] || model.textures[0];
          _noseMesh = new PIXI.Mesh(_noseGeom, new PIXI.MeshMaterial(_tex));
          _noseMesh.blendMode = PIXI.BLEND_MODES.NORMAL;
          app.stage.addChild(_noseMesh);
          _noseMesh.visible = false;
          _noseMesh.renderable = false;
          try { _noseMesh.position.copyFrom(model.position); _noseMesh.scale.copyFrom(model.scale); _noseMesh.pivot.copyFrom(model.pivot); _noseMesh.rotation = model.rotation; _noseMesh.skew.copyFrom(model.skew); } catch(e) {}
          try {
            if (/[?&]nosedebug=1/.test(location.search)) {
              _noseMesh.tint = 0xff0000;
              setTimeout(function(){
                try {
                  try { app.render(); } catch(e) {}
                  var cv2 = document.createElement('canvas'); cv2.width = cvs.width; cv2.height = cvs.height;
                  var cx2 = cv2.getContext('2d'); cx2.drawImage(cvs, 0, 0);
                  var im = cx2.getImageData(0, 0, cv2.width, cv2.height).data, red = 0;
                  for (var p = 0; p < im.length; p += 4) if (im[p] > 120 && im[p] > im[p+1] + 60 && im[p] > im[p+2] + 60 && im[p+3] > 30) red++;
                  var bb = _noseMesh.getBounds();
                  var d3 = document.getElementById('noseDebugOut'); if (!d3) { d3 = document.createElement('div'); d3.id = 'noseDebugOut'; d3.style.cssText = 'position:fixed;left:4px;top:40px;z-index:99999;background:#fff;color:#000;font-size:11px;white-space:pre-wrap;max-width:95vw;padding:4px'; document.body.appendChild(d3); }
                  d3.textContent = 'NOSE_RED_PX=' + red + ' bounds=' + JSON.stringify({x:bb.x,y:bb.y,w:bb.width,h:bb.height}) + ' visible=' + _noseMesh.visible + ' alpha=' + _noseMesh.alpha + ' z=' + _noseMesh.zIndex + ' W=' + W + ' iw=' + window.innerWidth + ' mx=' + model.x + ' my=' + model.y + ' ms=' + model.scale.x + ' mw=' + model.width + ' mh=' + model.height;
                } catch(e) { }
              }, 3000);
            }
          } catch(e) {}
          function _updateNose() {
            try {
              if (!_noseRaw || !_noseGeom) return;
              var dd = _noseRaw.drawables, off = 0, cw = _noseRaw.canvasinfo.CanvasWidth, ch = _noseRaw.canvasinfo.CanvasHeight, ppu = _noseRaw.canvasinfo.PixelsPerUnit;
              for (var n = 0; n < _noseDrawables.length; n++) {
                var d = _noseDrawables[n], vp = dd.vertexPositions[d], vc = dd.vertexCounts[d];
                for (var k = 0; k < vc; k++) { _nosePos[(off + k) * 2] = vp[k * 2] * ppu + cw / 2; _nosePos[(off + k) * 2 + 1] = ch / 2 - vp[k * 2 + 1] * ppu; }
                off += vc;
              }
              _noseGeom.getBuffer('aVertexPosition').update(_nosePos);
              try { _noseMesh.position.copyFrom(model.position); _noseMesh.scale.copyFrom(model.scale); _noseMesh.pivot.copyFrom(model.pivot); _noseMesh.rotation = model.rotation; _noseMesh.skew.copyFrom(model.skew); } catch(e) {}
            } catch(e) {}
          }
          app.ticker.add(_updateNose);
          app.ticker.add(function(){ try { _noseMesh.position.copyFrom(model.position); _noseMesh.scale.copyFrom(model.scale); _noseMesh.pivot.copyFrom(model.pivot); _noseMesh.rotation = model.rotation; _noseMesh.skew.copyFrom(model.skew); } catch(e) {} });
          try { if (/[?&]diag=/.test(location.search)) { var _ddiv=document.createElement('div'); _ddiv.style.cssText='position:fixed;left:4px;top:4px;z-index:99999;background:#fff;color:#000;font-size:11px;white-space:pre-wrap;max-width:95vw;padding:4px'; _ddiv.textContent='DIAG noseMesh='+!!_noseMesh+' texlen='+(model.textures?model.textures.length:'null')+' noseDi='+_noseDrawables.length+' parent='+(_noseMesh&&_noseMesh.parent?(_noseMesh.parent===app.stage?'stage':'other'):'none')+' geom='+!!_noseGeom; document.body.appendChild(_ddiv); } } catch(e) {}
          fetch('l2d-err?m='+encodeURIComponent('noseMesh ok drawables='+_noseDi.length+' verts='+_tv));
        }
      } catch(e) { try{ window.__noseErr = (e&&e.message||String(e)); fetch('l2d-err?m='+encodeURIComponent('noseMesh fail:'+window.__noseErr)); }catch(_){} }
      try { if (/[?&]diag=/.test(location.search)) { var _dd2=document.createElement('div'); _dd2.id='noseDiag'; _dd2.style.cssText='position:fixed;left:4px;top:4px;z-index:99999;background:#fff;color:#000;font-size:11px;white-space:pre-wrap;max-width:95vw;padding:4px'; _dd2.textContent='DIAG noseMesh='+!!_noseMesh+' texlen='+(model.textures?model.textures.length:'null')+' noseDi='+(_noseDrawables?_noseDrawables.length:0)+' raw='+!!_noseRaw+' err='+(window.__noseErr||'')+' | ndi='+(_noseDi?_noseDi.length:-1)+' pids='+(_pids?_pids.length:-1)+' pi='+_pi+' dcount='+(_dd?_dd.count:-1)+' pp='+(_dd&&_dd.parentPartIndices?_dd.parentPartIndices.length:-1)+' p46'+(_pids?_pids.indexOf('Part46'):-9); document.body.appendChild(_dd2); } } catch(e) {}
      try {
        var st = model.internalModel.settings || {};
        var ex = st.expressions || st.Expressions || st;
        var names = [];
        try { names = Array.isArray(ex) ? ex.map(function(x){return (x&&(x.Name||x.name))||String(x)}) : Object.keys(ex||{}); } catch(_){}
        fetch('l2d-err?m='+encodeURIComponent('exprDiag='+JSON.stringify(names).slice(0,300)));
      } catch(e) { try{ fetch('l2d-err?m='+encodeURIComponent('exprDiagErr:'+(e&&e.message||e))); }catch(_){} }
      try { model.motion('Idle', 0, 0); } catch(e){}
      setInterval(function(){ try { model.motion('Idle', 0, 0); } catch(e){} }, 9000);
      var exprs = ['blush','heart','dizzy','tear','cold','angry','tooth','glasses'];
      var KEYMAP = {blush:['key7'], heart:['key4'], dizzy:['key3'], tear:['key2'], cold:['key13'], angry:['key1'], tooth:['key9'], glasses:['key11']};
      var activeKeys = [];
      var sayEl = document.createElement('div');
      sayEl.id = 'l2d-say';
      sayEl.style.cssText = 'position:fixed;right:10px;bottom:286px;max-width:190px;padding:9px 13px;border-radius:16px;'
        + 'background:rgba(255,255,255,.95);border:1.5px solid #ffd3ea;color:#5a5f9e;font-size:13px;line-height:1.45;'
        + 'box-shadow:0 10px 24px rgba(170,150,255,.28);z-index:4;opacity:0;transition:opacity .18s;pointer-events:none;';
      document.body.appendChild(sayEl);
      var sayTimer = null, tapTimes = [], SAYMAP = {}, curAudio = null, SAYPOOL = {};
      fetch(SAY_BASE+'say/map.json?v=112').then(function(r){ return r.json(); }).then(function(m){
        SAYMAP = m || {};
        for (var key in SAYMAP) {
          try {
            var a = new Audio(SAY_BASE+'say/' + SAYMAP[key] + '?v=112');
            a.preload = 'auto';
            a.addEventListener('ended', function(){});
            SAYPOOL[key] = a;
          } catch(e) {}
        }
      }).catch(function(e){ showErr('语音表加载失败: '+(e&&e.message||e)); });
      try { SAYMAP['主人！你终于来啦！我好想你呀！'] = 'zhuren.mp3'; } catch(e) {}
      function playSay(line) {
        try {
          if (curAudio) { curAudio.pause(); }
          var a = SAYPOOL[line];
          if (!a) {
            var f = SAYMAP[line];
            if (!f) return;
            a = new Audio(SAY_BASE+'say/' + f + '?v=112'); a.preload = 'auto'; SAYPOOL[line] = a;
          }
          curAudio = a;
          try { a.currentTime = 0; } catch(_) {}
          a.play().catch(function(){});
        } catch(e) {}
      }
      var LINES = {
        angry: ['别点了啦', '都说了别点了嘛', '哼，再点我咬你哦', '手闲是吧？', '再戳我真的要生气了啦', '手拿开呀', '再点一下试试看嘛'],
        blush: ['干嘛…呀', '别戳了啦', '有点痒诶…', '你手好凉哦', '轻点嘛'],
        heart: ['想我了嘛？', '你回来啦～', '在等你呢哦', '陪我玩会儿嘛', '今天也辛苦啦', '抱抱呀'],
        tear: ['欺负人…呜呜', '别点了啦…呜', '呜…', '你就爱逗我嘛'],
        cold: ['手好凉哦', '好冷…', '别碰那儿嘛', '嘶——'],
        dizzy: ['晕了啦…', '别转我嘛', '圈圈转…晕', '眼花了诶'],
        tooth: ['嘿嘿～', '干嘛呀？', '戳我干嘛呢', '在呢哦', '有事快说嘛'],
        glasses: ['让我看看…', '嗯…？', '咋了呀', '有事？'],
        normal: ['嗯？', '干嘛呀', '怎么了嘛', '喵？', '叫我呀？', '戳我干嘛啦', '吃了吗？', '我在这儿呢～']
      };
      function sayTap(expr) {
        var now = Date.now();
        tapTimes = tapTimes.filter(function(x){ return now - x < 2000; });
        tapTimes.push(now);
        var pool;
        if (tapTimes.length >= 5) pool = LINES.angry;
        else pool = LINES[expr] || LINES.normal;
        var line = pool[Math.floor(Math.random() * pool.length)];
        sayEl.textContent = line;
        playSay(line);
        sayEl.style.opacity = '1';
        clearTimeout(sayTimer);
        sayTimer = setTimeout(function(){ sayEl.style.opacity = '0'; }, 1800);
      }
      var _pIdx = null, _pVals = null;
      function setParam(id, v) {
        try {
          if (!_pIdx) {
            var mdl = model.internalModel.coreModel.getModel();
            var ids = mdl.parameters.ids;
            _pVals = mdl.parameters.values;
            _pIdx = {};
            for (var i = 0; i < ids.length; i++) _pIdx[ids[i]] = i;
          }
          var idx = _pIdx[id];
          if (idx !== undefined) _pVals[idx] = v;
        } catch(e) {}
      }
      var _ld = document.getElementById('ldg'); if (_ld) { _ld.style.transition='opacity .45s ease'; _ld.style.opacity='0'; setTimeout(function(){ _ld.style.display='none'; }, 480); }
      window.__l2dSet = setParam;
      window.__l2dMotion = function(idx) { try { model.motion('Tap', idx, 2); } catch(e) {} };
      window.__l2dExprMulti = function(names) {
        try {
          for (var _a = 0; _a < activeKeys.length; _a++) setParam(activeKeys[_a], 0);
          var _ks = [];
          for (var _n = 0; _n < names.length; _n++) {
            var _arr = KEYMAP[names[_n]] || [];
            for (var _j = 0; _j < _arr.length; _j++) if (_ks.indexOf(_arr[_j]) < 0) _ks.push(_arr[_j]);
          }
          activeKeys = _ks;
          for (var _b = 0; _b < activeKeys.length; _b++) setParam(activeKeys[_b], 1.0);
          clearTimeout(window.__l2dExprT);
          window.__l2dExprT = setTimeout(function(){ for (var _c = 0; _c < activeKeys.length; _c++) setParam(activeKeys[_c], 0); activeKeys = []; }, 3200);
        } catch(e) {}
      };
      window.__l2dExpr = function(name) {
        try {
          for (var _a=0; _a<activeKeys.length; _a++) setParam(activeKeys[_a], 0);
          activeKeys = KEYMAP[name] || [];
          for (var _b=0; _b<activeKeys.length; _b++) setParam(activeKeys[_b], 1.0);
          clearTimeout(window.__l2dExprT);
          window.__l2dExprT = setTimeout(function(){ for (var _c=0; _c<activeKeys.length; _c++) setParam(activeKeys[_c], 0); activeKeys = []; }, 2600);
        } catch(e) {}
      };
      window.__l2dGet = function(id) {
        try {
          var mdl = model.internalModel.coreModel.getModel();
          var ps = mdl.parameters, ids = ps.ids;
          for (var i = 0; i < ids.length; i++) if (ids[i] === id) return ps.values[i];
        } catch(e) {}
        return null;
      };
      /* ===== 互动：摸摸头 / 石头剪刀布 / 拍照 ===== */
      var _aff = 0;
      try { _aff = parseInt(localStorage.getItem('dafeiyu_aff') || '0', 10) || 0; } catch(e) {}
      var _affBadge = document.createElement('div');
      _affBadge.id = 'affBadge';
      document.body.appendChild(_affBadge);
      function _renderAff(){ try { var _own = !!localStorage.getItem('dafeiyu_owner_token'); _affBadge.textContent = _own ? '♡ 好感度 ∞' : '♡ 好感度 ' + _aff; } catch(e) { _affBadge.textContent = '♡ 好感度 ' + _aff; } }
      _renderAff();
      function _heartAt(x, y){
        try {
          var s = document.createElement('span'); s.className='heartFly'; s.textContent = Math.random()<0.5?'💗':'💖';
          s.style.left = x + 'px'; s.style.top = y + 'px'; document.body.appendChild(s);
          setTimeout(function(){ try{ s.remove(); }catch(e){} }, 1100);
        } catch(e) {}
      }
      function petHead(ev){
        _aff++; try { localStorage.setItem('dafeiyu_aff', String(_aff)); } catch(e) {}
        _renderAff();
        _affBadge.classList.remove('pop'); void _affBadge.offsetWidth; _affBadge.classList.add('pop');
        _heartAt((ev && ev.clientX) || innerWidth/2, (ev && ev.clientY) || innerHeight/2);
        try { window.__l2dExpr('blush'); sayTap('blush'); } catch(e) {}
      }
      /* ===== 大肥鱼 AI 聊天 ===== */
      var _talkUntil = 0;
      var CHAT_BRIDGE = 'https://xljpk-2408-8422-6b1f-f58d-ecc4-83ff-fe97-acaa.run.pinggy-free.link';
      try { var _q = new URLSearchParams(location.search); var _ot = _q.get('owner'); if (_ot) { localStorage.setItem('dafeiyu_owner_token', _ot); _q.delete('owner'); var _qs = _q.toString(); history.replaceState(null, '', location.pathname + (_qs ? '?' + _qs : '') + location.hash); } } catch(e) {}
      try { if (typeof _renderAff === 'function') _renderAff(); } catch(e) {}
      var CHAT_KEY = localStorage.getItem('dafeiyu_owner_token') ? 'dafeiyu_chat_owner_v2' : 'dafeiyu_chat_guest_v2';
      var CID = localStorage.getItem('dafeiyu_guest_id') || '';
      if (!CID) { CID = Math.random().toString(16).slice(2, 8); try { localStorage.setItem('dafeiyu_guest_id', CID); } catch(e) {} }
      var _chatHist = [];
      try { _chatHist = JSON.parse(localStorage.getItem(CHAT_KEY) || '[]') || []; } catch(e) { _chatHist = []; }
      var _chatPanel = document.createElement('div'); _chatPanel.id = 'chatPanel';
      _chatPanel.innerHTML = '<div class="chat-card"><div class="chat-head"><b>和大肥鱼聊聊</b><span style="display:flex;gap:6px"><button id="faceEnrollBtn" title="记住船长的脸" style="display:none;font-size:11px;width:auto;padding:0 9px;border-radius:12px">认脸</button><button id="chatLogsBtn" title="访客聊天记录" style="display:none;font-size:11px;width:auto;padding:0 9px;border-radius:12px">记录</button><button id="chatClose" aria-label="关闭">✕</button></span></div><div class="chat-msgs" id="chatMsgs"></div><div class="chat-input"><input id="chatInput" maxlength="200" placeholder="想说点什么…" autocomplete="off"><button id="chatSend">发送</button></div></div>';
      document.body.appendChild(_chatPanel);
      var _chatMsgsEl = document.getElementById('chatMsgs');
      var _chatInput = document.getElementById('chatInput');
      var _chatSend = document.getElementById('chatSend');
      function _addChat(role, text) {
        try {
          var d = document.createElement('div'); d.className = 'chat-msg ' + (role === 'user' ? 'me' : 'her');
          d.textContent = text; _chatMsgsEl.appendChild(d); _chatMsgsEl.scrollTop = _chatMsgsEl.scrollHeight;
          return d;
        } catch(e) { return null; }
      }
      function _renderChat() {
        if (!_chatHist.length) _chatHist.push({ role: 'assistant', content: '船长～你回来啦，我一直都在这里等你哦♡' });
        if (_chatHist[0] && /大肥鱼一直都在这里等你哦/.test(_chatHist[0].content)) { _chatHist[0].content = '船长～你回来啦，我一直都在这里等你哦♡'; _saveChat(); }
        try { _chatMsgsEl.innerHTML = ''; } catch(e) {}
        for (var i = 0; i < _chatHist.length; i++) _addChat(_chatHist[i].role === 'user' ? 'user' : 'assistant', _chatHist[i].content);
      }
      function _saveChat() {
        try { localStorage.setItem(CHAT_KEY, JSON.stringify(_chatHist.slice(-10))); } catch(e) {}
      }
      function _chatReact(reply) {
        if (window.__idleWake) window.__idleWake();
        _talkUntil = performance.now() + Math.min(7000, Math.max(1800, String(reply).length * 140));
        var ex = '';
        if (/生气|讨厌|哼|不理/.test(reply)) ex = 'angry';
        else if (/难过|伤心|哭|呜呜/.test(reply)) ex = 'tear';
        else if (/喜欢|爱你|抱抱|贴贴|可爱|开心|哈哈|嘿嘿|高兴/.test(reply)) ex = 'heart';
        else if (/困|睡|晚安|累/.test(reply)) ex = 'dizzy';
        else if (/惊|居然|竟然|哇/.test(reply)) ex = 'tooth';
        if (ex && window.__l2dExpr) { try { window.__l2dExpr(ex); } catch(e) {} }
      }
      function _chatSendNow() {
        var text = (_chatInput && _chatInput.value || '').trim();
        if (!text) return;
        _chatInput.value = '';
        _addChat('user', text);
        _chatHist.push({ role: 'user', content: text });
        var typing = document.createElement('div'); typing.className = 'chat-typing'; typing.textContent = '大肥鱼正在想…';
        try { _chatMsgsEl.appendChild(typing); _chatMsgsEl.scrollTop = _chatMsgsEl.scrollHeight; } catch(e) {}
        if (_chatSend) _chatSend.disabled = true;
        var history = _chatHist.slice(0, -1).slice(-8);
        fetch(CHAT_BRIDGE + '/chat', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: text, history: history, token: localStorage.getItem('dafeiyu_owner_token') || '', state: ((window.__camState ? '摄像头状态：' + window.__camState : '') + (_faceRecognized ? '；已认出船长' : '')), cid: CID })
        }).then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(function(d){
            var reply = d && d.reply || '';
            reply = String(reply).trim();
            if (!reply) throw new Error('空回复');
            if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
            if (d && d.history && d.history.length) { _chatHist = d.history; _renderChat(); }
            else { _addChat('assistant', reply); _chatHist.push({ role: 'assistant', content: reply }); _saveChat(); }
            _chatReact(reply);
          }).catch(function(err){
            if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
            _addChat('assistant', '呜…网络把话吞掉了，再试一次吧（' + ((err && err.message) || '请求失败') + '）');
          }).then(function(){ if (_chatSend) _chatSend.disabled = false; });
      }
      var _chatBtn = document.getElementById('chatBtn');
      if (_chatBtn) _chatBtn.addEventListener('click', function(){
        _renderChat();
        _chatPanel.style.display = 'flex';
        setTimeout(function(){ if (_chatInput) _chatInput.focus(); }, 80);
        try {
          var _lb = document.getElementById('chatLogsBtn'); if (_lb) _lb.style.display = localStorage.getItem('dafeiyu_owner_token') ? 'inline-flex' : 'none';
          var _fb = document.getElementById('faceEnrollBtn'); if (_fb) _fb.style.display = localStorage.getItem('dafeiyu_owner_token') ? 'inline-flex' : 'none';
          var _tok = localStorage.getItem('dafeiyu_owner_token') || '';
          if (_tok) fetch(CHAT_BRIDGE + '/owner_history?token=' + encodeURIComponent(_tok)).then(function(r){ return r.json(); }).then(function(d){ if (d && d.history) { _chatHist = d.history; _saveChat(); _renderChat(); } }).catch(function(){});
        } catch(e) {}
      });
      var _chatClose = document.getElementById('chatClose');
      if (_chatClose) _chatClose.addEventListener('click', function(){ _chatPanel.style.display = 'none'; });
      var _chatLogsBtn = document.getElementById('chatLogsBtn');
      if (_chatLogsBtn) _chatLogsBtn.addEventListener('click', function(){
        var tok = localStorage.getItem('dafeiyu_owner_token') || ''; if (!tok) return;
        fetch(CHAT_BRIDGE + '/guest_logs?token=' + encodeURIComponent(tok)).then(function(r){ return r.json(); }).then(function(d){
          var logs = (d && d.logs) || [];
          try { _chatMsgsEl.innerHTML = ''; } catch(e) {}
          if (!logs.length) { var x = document.createElement('div'); x.className = 'chat-typing'; x.textContent = '还没有访客消息'; _chatMsgsEl.appendChild(x); return; }
          logs.slice(-40).forEach(function(l){
            var dt = new Date((l.t || 0) * 1000);
            var tm = (dt.getMonth()+1) + '/' + dt.getDate() + ' ' + String(dt.getHours()).padStart(2,'0') + ':' + String(dt.getMinutes()).padStart(2,'0');
            _addChat('assistant', '[' + tm + '] 访客#' + (l.cid || (l.ip ? String(l.ip).split('.').slice(-2).join('.') : '未知')) + ' 说：' + (l.text || '') + '\n我回：' + (l.reply || ''));
          });
        }).catch(function(){});
      });
      if (_chatSend) _chatSend.addEventListener('click', _chatSendNow);
      if (_chatInput) _chatInput.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') { ev.preventDefault(); _chatSendNow(); } });

      /* ===== 自主行为：自己眨眼、看来看去、小表情、小动作、打瞌睡 ===== */
      var _idle = {
        last: performance.now(), nextBlink: performance.now() + 2500, blinkUntil: 0, doubleBlink: 0,
        nextGaze: performance.now() + 3000, gazeTargetX: 0, gazeTargetY: 0, gx: 0, gy: 0,
        nextExpr: performance.now() + 9000, nextAction: performance.now() + 18000,
        sleep: false, tilt: 0, yaw: 0, pitch: 0, tyaw: 0, tpitch: 0, ttilt: 0
      };
      window.__idleWake = function(){ _idle.last = performance.now(); _idle.sleep = false; };
      function _idleTick(now) {
        var dt = now - _idle.last;
        if (!window.__camRunning) {
          if (dt > 75000 && !_idle.sleep) { _idle.sleep = true; _idle.tyaw = 6; _idle.tpitch = 8; _idle.ttilt = 4; }
          if (dt > 120000 && _idle.sleep) { _idle.tyaw = 10; _idle.tpitch = 12; _idle.ttilt = 6; }
          if (now > _idle.nextGaze) {
            _idle.nextGaze = now + 2600 + Math.random() * 4200;
            _idle.gazeTargetX = (Math.random() - 0.5) * 0.9;
            _idle.gazeTargetY = (Math.random() - 0.5) * 0.5;
            _idle.tyaw = (Math.random() - 0.5) * 12;
            _idle.tpitch = (Math.random() - 0.5) * 8;
            _idle.ttilt = (Math.random() - 0.5) * 8;
          }
          _idle.gx += (_idle.gazeTargetX - _idle.gx) * 0.06;
          _idle.gy += (_idle.gazeTargetY - _idle.gy) * 0.06;
          _idle.yaw += (_idle.tyaw - _idle.yaw) * 0.04;
          _idle.pitch += (_idle.tpitch - _idle.pitch) * 0.04;
          _idle.tilt += (_idle.ttilt - _idle.tilt) * 0.04;
          if (now > _idle.nextExpr && now > _talkUntil) {
            _idle.nextExpr = now + 9000 + Math.random() * 13000;
            var pool = ['blush', 'tooth', 'heart', 'glasses'];
            var pick = pool[Math.floor(Math.random() * pool.length)];
            if (window.__l2dExpr) { try { window.__l2dExpr(pick); } catch(e) {} }
          }
          if (now > _idle.nextAction) {
            _idle.nextAction = now + 18000 + Math.random() * 26000;
            try { if (model && model.motion) { var pickA = Math.random() < 0.5 ? 6 : (Math.floor(Math.random() * 3) * 2); model.motion('Tap', pickA, 2); if (pickA !== 6) setTimeout(function(){ try { model.motion('Tap', pickA + 1, 2); } catch(e) {} }, 3500); } } catch(e) {}
          }
        }
        if (now > _idle.nextBlink) {
          _idle.nextBlink = now + 2400 + Math.random() * 4200;
          _idle.blinkUntil = now + 120;
          if (Math.random() < 0.22) _idle.doubleBlink = now + 260;
        }
      }
      function _idleApply(now) {
        window.__autoBlinkUntil = _idle.blinkUntil;
        if (_idle.blinkUntil > now) {
          setParam('ParamEyeLOpen', 0); setParam('ParamEyeROpen', 0);
        } else if (_idle.doubleBlink && now > _idle.doubleBlink) {
          _idle.doubleBlink = 0; _idle.blinkUntil = now + 100;
        }
        if (!window.__camRunning) {
          setParam('ParamEyeLOpen', _idle.sleep ? 0.3 : 1);
          setParam('ParamEyeROpen', _idle.sleep ? 0.3 : 1);
          setParam('ParamEyeBallX', _idle.gx);
          setParam('ParamEyeBallY', _idle.gy);
          setParam('ParamAngleX', _idle.yaw);
          setParam('ParamAngleY', _idle.pitch);
          setParam('ParamAngleZ', _idle.tilt);
          setParam('ParamBodyAngleZ', _idle.tilt * 0.5);
        }
      }

      /* ===== 认脸：主人专属 ===== */
      var FACE_BASE = 'https://testingcf.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model';
      var _faceDesc = null;
      try { _faceDesc = JSON.parse(localStorage.getItem('dafeiyu_face') || 'null'); } catch(e) { _faceDesc = null; }
      var _faceBusy = false, _faceRecognized = false, _faceModelOk = false;
      var _faceHint = document.createElement('div'); _faceHint.id = 'faceHint';
      _faceHint.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:176px;z-index:9;padding:5px 14px;border-radius:2px;font-size:11px;font-weight:600;letter-spacing:1px;color:#3e4b68;background:rgba(255,255,255,.92);border:1px solid rgba(255,255,255,.96);box-shadow:0 6px 16px rgba(150,175,220,.14);pointer-events:none;display:none';
      document.body.appendChild(_faceHint);
      var _faceHintT = null;
      function _faceTip(t){
        try { _faceHint.textContent = t; _faceHint.style.display = 'block'; clearTimeout(_faceHintT); _faceHintT = setTimeout(function(){ _faceHint.style.display = 'none'; }, 2600); } catch(e) {}
      }
      async function _faceLoad(){
        if (_faceModelOk) return true;
        if (!window.faceapi) throw new Error('no faceapi');
        await faceapi.nets.tinyFaceDetector.loadFromUri(FACE_BASE);
        await faceapi.nets.faceLandmark68Net.loadFromUri(FACE_BASE);
        await faceapi.nets.faceRecognitionNet.loadFromUri(FACE_BASE);
        _faceModelOk = true; return true;
      }
      async function _faceDescriptor(){
        await _faceLoad();
        var vid = document.getElementById('cam-video');
        if (!vid || vid.readyState < 2) return null;
        var opts = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.4 });
        var res = await faceapi.detectSingleFace(vid, opts).withFaceLandmarks().withFaceDescriptor();
        return res ? Array.from(res.descriptor) : null;
      }
      function _faceGreet(){
        try {
          if (window.__l2dExprMulti) window.__l2dExprMulti(['blush', 'heart', 'tooth']);
          else if (window.__l2dExpr) window.__l2dExpr('heart');
        } catch(e) {}
        window.__excitedUntil = performance.now() + 4200;
        try { if (window.__l2dMotion) { window.__l2dMotion(0); setTimeout(function(){ try { window.__l2dMotion(1); } catch(e) {} }, 1900); } } catch(e) {}
        try { if (typeof playSay === 'function') { setTimeout(function(){ try { playSay('主人！你终于来啦！我好想你呀！'); } catch(e) {} }, 60); } } catch(e) {}
      }
      var _faceTag = document.createElement('button'); _faceTag.id = 'faceTag';
      _faceTag.style.cssText = 'position:fixed;left:18px;bottom:162px;z-index:8;width:auto;padding:5px 12px;border-radius:2px;font-size:10.5px;letter-spacing:.5px;color:#3e4b68;background:rgba(255,255,255,.88);border:1px solid rgba(255,255,255,.96);border-left:2px solid #8fc3f2;box-shadow:0 6px 16px rgba(175,190,220,.14);cursor:pointer;display:none';
      document.body.appendChild(_faceTag);
      var _faceTagText = '';
      function _setFaceTag(t){ try { _faceTagText = t; _faceTag.textContent = t; } catch(e) {} }
      function _refreshFaceTag(){
        try {
          if (!localStorage.getItem('dafeiyu_owner_token')) { _faceTag.style.display = 'none'; return; }
          _faceTag.style.display = 'block';
          if (_faceTagText) return;
          _setFaceTag(_faceDesc ? '认脸：已记住船长的脸 ✓' : '认脸：点我记住');
        } catch(e) {}
      }
      _refreshFaceTag();
      try {
        if (localStorage.getItem('dafeiyu_owner_token') && _faceDesc) {
          fetch(CHAT_BRIDGE + '/owner_face', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: localStorage.getItem('dafeiyu_owner_token') || '', descriptor: _faceDesc }) }).catch(function(){});
        }
      } catch(e) {}
      async function _enrollFace(){
        if (!window.__camRunning) { _faceTip('先开摄像头再认脸'); return; }
        _faceTip('正在看你的脸…');
        try {
          var d = await _faceDescriptor();
          if (!d) { _faceTip('没看到正脸，靠近一点'); return; }
          _faceDesc = d; localStorage.setItem('dafeiyu_face', JSON.stringify(d));
          _faceRecognized = true; _faceTagText = ''; _setFaceTag('认脸：已记住船长的脸 ✓'); _faceTip('已记住船长的脸 ✓');
          try { fetch(CHAT_BRIDGE + '/owner_face', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: localStorage.getItem('dafeiyu_owner_token') || '', descriptor: d }) }).catch(function(){}); } catch(e) {}
          try { if (window.__l2dExpr) window.__l2dExpr('heart'); } catch(e) {}
        } catch(e) { _faceTip('认脸模型加载失败，检查网络'); }
      }
      _faceTag.addEventListener('click', function(){
        if (!localStorage.getItem('dafeiyu_owner_token')) return;
        _enrollFace();
      });
      var _faceEnrollBtn = document.getElementById('faceEnrollBtn');
      if (_faceEnrollBtn) _faceEnrollBtn.addEventListener('click', function(){ _enrollFace(); });
      var _guestFaceHas = false, _guestFaceChecked = false;
      setInterval(async function(){
        try {
          if (!window.__camRunning || _faceBusy || !window.faceapi) return;
          var _isOwner = !!localStorage.getItem('dafeiyu_owner_token');
          if (_isOwner) {
            if (!_faceDesc) return;
            _faceBusy = true;
            var d = await _faceDescriptor();
            _faceBusy = false;
            if (d) {
              var s = 0; for (var i = 0; i < d.length; i++) { var dx = d[i] - _faceDesc[i]; s += dx * dx; }
              var dist = Math.sqrt(s);
              if (dist < 0.55) {
                if (!_faceRecognized) { _faceRecognized = true; _setFaceTag('认脸：主人回来啦 ✓'); _faceTip('主人！你终于来啦！'); _faceGreet(); }
              } else if (_faceRecognized) {
                _faceRecognized = false; _setFaceTag('认脸：这张脸不是船长…'); _faceTip('这张脸不是船长…');
              }
            }
            return;
          }
          if (!_guestFaceChecked) {
            try { var sr = await fetch(CHAT_BRIDGE + '/face_status'); var sj = await sr.json(); _guestFaceHas = !!(sj && sj.has); _guestFaceChecked = true; } catch(e) { _guestFaceChecked = false; return; }
          }
          if (!_guestFaceHas) return;
          _faceBusy = true;
          var gd = await _faceDescriptor();
          _faceBusy = false;
          if (gd) {
            fetch(CHAT_BRIDGE + '/face_verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ descriptor: gd }) })
              .then(function(r){ return r.json(); })
              .then(function(res){
                if (res && res.match) {
                  if (!_faceRecognized) { _faceRecognized = true; _faceTip('主人！认出你啦！'); _faceGreet(); }
                } else { _faceRecognized = false; }
              }).catch(function(){});
          }
        } catch(e) { _faceBusy = false; }
      }, 3600);
      /* ===== 石头剪刀布（手势版） ===== */
      var _RPS = { fists: ['✊','✌️','✋'], player: 0, model: 0, last: 0, lastG: '', busy: false };
      var _rpsPanel = document.createElement('div'); _rpsPanel.id = 'rpsPanel';
      _rpsPanel.innerHTML = '<div class="rps-card"><h3>🐋 石头剪刀布</h3><div class="rps-emojis">✊ ✌️ ✋</div><div class="rps-row"><div><div class="lab">你</div><div class="rps-big" id="rpsYou">—</div></div><div class="lab">VS</div><div><div class="lab">我</div><div class="rps-big" id="rpsHer">—</div></div></div><div id="rpsMsg">对着摄像头出拳：✊石头 ✌️剪刀 ✋布</div><div class="rps-score" id="rpsScore">比分 0 : 0</div><button class="rps-close" id="rpsClose">关闭</button></div>';
      document.body.appendChild(_rpsPanel);
      function _rpsOpen(on){
        _rpsPanel.style.display = on ? 'flex' : 'none';
        window.__rpsActive = on;
        if (on) { _RPS.lastG = ''; document.getElementById('rpsMsg').textContent = '对着摄像头出拳：✊石头 ✌️剪刀 ✋布'; }
      }
      window.__rpsInput = function(g){
        try {
          if (!window.__rpsActive || _RPS.busy) return;
          var now = Date.now();
          if (g === _RPS.lastG && now - _RPS.last < 2200) return;
          if (now - _RPS.last < 1200) return;
          var map = { fist: 0, victory: 1, open: 2 };
          if (!(g in map)) return;
          _RPS.last = now; _RPS.lastG = g; _RPS.busy = true;
          var p = map[g], m = Math.floor(Math.random() * 3);
          document.getElementById('rpsYou').textContent = _RPS.fists[p];
          document.getElementById('rpsHer').textContent = _RPS.fists[m];
          var res;
          if (p === m) { res = '平局～再来！'; try { window.__l2dExpr('tooth'); } catch(e) {} }
          else if ((p === 0 && m === 1) || (p === 1 && m === 2) || (p === 2 && m === 0)) { _RPS.player++; res = '你赢啦！我不服～'; try { window.__l2dExpr('angry'); } catch(e) {} }
          else { _RPS.model++; res = '我赢啦！'; try { window.__l2dExpr('heart'); } catch(e) {} }
          document.getElementById('rpsMsg').textContent = res;
          document.getElementById('rpsScore').textContent = '比分 ' + _RPS.player + ' : ' + _RPS.model;
          setTimeout(function(){ _RPS.busy = false; }, 1000);
        } catch(e) { _RPS.busy = false; }
      };
      var _rpsBtn = document.getElementById('rpsBtn');
      if (_rpsBtn) _rpsBtn.addEventListener('click', function(){ _rpsOpen(_rpsPanel.style.display !== 'flex'); });
      var _rpsClose = document.getElementById('rpsClose'); if (_rpsClose) _rpsClose.addEventListener('click', function(){ _rpsOpen(false); });

      var actionOn = 0;
      app.ticker.add(function(){
        for (var k = 0; k < activeKeys.length; k++) setParam(activeKeys[k], 1.0);
        if (actionOn) {
          var tt = performance.now() / 1000;
          setParam('LEGAngleZ2', Math.sin(tt * 5) * 9);
          setParam('Param33', 0.25 + Math.sin(tt * 5) * 0.2);
        }
        if (window.__camApply) { try { window.__camApply(); } catch(e) {} }
        if (_talkUntil > performance.now()) setParam('ParamMouthOpenY', 0.22 + Math.abs(Math.sin(performance.now() / 95)) * 0.5);
        try { _idleTick(performance.now()); _idleApply(performance.now()); } catch(e) {}
        try {
          if (window.__excitedUntil && performance.now() < window.__excitedUntil) {
            var _ep = performance.now() / 115;
            setParam('ParamBodyAngleZ', Math.sin(_ep) * 9);
            setParam('ParamAngleZ', Math.sin(_ep * 0.8) * 6);
            setParam('PositionY', Math.abs(Math.sin(_ep)) * 7);
          } else if (window.__excitedUntil) window.__excitedUntil = 0;
        } catch(e) {}
      });
      cvs.addEventListener('pointerdown', function(ev){
        try {
          if (window.__idleWake) window.__idleWake();
          try {
            var _b = model.getBounds();
            var _r = cvs.getBoundingClientRect();
            var _px = (ev.clientX - _r.left) * (app.screen.width / _r.width);
            var _py = (ev.clientY - _r.top) * (app.screen.height / _r.height);
            if (_b && _px > _b.x + _b.width*0.22 && _px < _b.x + _b.width*0.78 && _py > _b.y && _py < _b.y + _b.height*0.30) { petHead(ev); return; }
          } catch(_e) {}
          var name = exprs[Math.floor(Math.random() * exprs.length)];
          for (var a = 0; a < activeKeys.length; a++) setParam(activeKeys[a], 0);
          activeKeys = KEYMAP[name] || [];
          for (var b = 0; b < activeKeys.length; b++) setParam(activeKeys[b], 1.0);
          fetch('l2d-err?m='+encodeURIComponent('tapKey ' + name + ' ' + activeKeys.join(',')));
          sayTap(name);
          var body = Math.random() < 0.4;
          var pair = Math.floor(Math.random() * 3) * 2;
          actionOn = 1;
          try { model.motion('Tap', body ? 6 : pair, 2); } catch(e) {}
          clearTimeout(window.__l2dReset);
          window.__l2dReset = setTimeout(function(){
            for (var c = 0; c < activeKeys.length; c++) setParam(activeKeys[c], 0);
            activeKeys = [];
            actionOn = 0;
            setParam('LEGAngleZ2', 0); setParam('Param33', 0);
            if (!body) { try { model.motion('Tap', pair + 1, 2); } catch(e) {} }
          }, body ? 6000 : 3500);
        } catch(e) { try{ fetch('l2d-err?m='+encodeURIComponent('tapErr:'+(e&&e.message||e))); }catch(_){} }
      });
     }).catch(function(e){ showErr('模型加载失败: '+(e&&e.message||e)); try{ fetch('l2d-err?m='+encodeURIComponent('model:'+(e&&e.message||e))); }catch(_){} });
  } catch (e) { showErr('初始化失败: '+(e&&e.message||e)); }
});
