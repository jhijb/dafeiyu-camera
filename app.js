
var CDN = 'https://testingcf.jsdelivr.net/gh/jhijb/dafeiyu-camera@main/';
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
        
        fetch('l2d-err?m='+encodeURIComponent('hidePart46 ok'));
      } catch(e) { try{ fetch('l2d-err?m='+encodeURIComponent('hidePart46 fail:'+(e&&e.message||e))); }catch(_){} }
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
      fetch(CDN+'say/map.json').then(function(r){ return r.json(); }).then(function(m){
        SAYMAP = m || {};
        for (var key in SAYMAP) {
          try {
            var a = new Audio(CDN+'say/' + SAYMAP[key]);
            a.preload = 'auto';
            a.addEventListener('ended', function(){});
            SAYPOOL[key] = a;
          } catch(e) {}
        }
      }).catch(function(e){ showErr('语音表加载失败: '+(e&&e.message||e)); });
      function playSay(line) {
        try {
          if (curAudio) { curAudio.pause(); }
          var a = SAYPOOL[line];
          if (!a) {
            var f = SAYMAP[line];
            if (!f) return;
            a = new Audio('say/' + f); a.preload = 'auto'; SAYPOOL[line] = a;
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
      function _renderAff(){ _affBadge.textContent = '♡ 好感度 ' + _aff; }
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
      var _chatHist = [];
      try { _chatHist = JSON.parse(localStorage.getItem('dafeiyu_chat') || '[]') || []; } catch(e) { _chatHist = []; }
      var _chatPanel = document.createElement('div'); _chatPanel.id = 'chatPanel';
      _chatPanel.innerHTML = '<div class="chat-card"><div class="chat-head"><b>和大肥鱼聊聊</b><button id="chatClose" aria-label="关闭">✕</button></div><div class="chat-msgs" id="chatMsgs"></div><div class="chat-input"><input id="chatInput" maxlength="200" placeholder="想说点什么…" autocomplete="off"><button id="chatSend">发送</button></div></div>';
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
        try { localStorage.setItem('dafeiyu_chat', JSON.stringify(_chatHist.slice(-10))); } catch(e) {}
      }
      function _chatReact(reply) {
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
        var sys = '你是“大肥鱼”，住在向阳岛的一只蓝发鲸鱼女仆，性格可爱、黏人、俏皮，喜欢叫对方“船长”。说话时用第一人称“我”自称，不要用第三人称“大肥鱼”称呼自己。请用简短自然的中文口语回复，1到2句话，不要用markdown，不要长篇大论。';
        var msgs = [{ role: 'system', content: sys }].concat(_chatHist.slice(-8));
        fetch('https://text.pollinations.ai/openai', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'openai', messages: msgs, temperature: 0.9 })
        }).then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(function(d){
            var reply = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content || '';
            reply = String(reply).trim();
            if (!reply) throw new Error('空回复');
            if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
            _addChat('assistant', reply);
            _chatHist.push({ role: 'assistant', content: reply });
            _saveChat(); _chatReact(reply);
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
      });
      var _chatClose = document.getElementById('chatClose');
      if (_chatClose) _chatClose.addEventListener('click', function(){ _chatPanel.style.display = 'none'; });
      if (_chatSend) _chatSend.addEventListener('click', _chatSendNow);
      if (_chatInput) _chatInput.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') { ev.preventDefault(); _chatSendNow(); } });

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
      });
      cvs.addEventListener('pointerdown', function(ev){
        try {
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
