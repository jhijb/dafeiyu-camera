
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
    var app = new PIXI.Application({ view: cvs, transparent: true, width: W, height: H, antialias: true, resolution: window.devicePixelRatio || 1, autoDensity: true });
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
      window.__l2dFullscreen = function(on) {
        try {
          if (on) {
            var fw = window.innerWidth, fh = window.innerHeight;
            cvs.style.width = '100vw'; cvs.style.height = '100vh';
            app.renderer.resize(fw, fh);
            var fs = Math.min(fh / mh, fw / mw) * 0.96;
            model.scale.set(fs);
            model.x = fw / 2; model.y = fh / 2;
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
      function setParam(id, v) {
        try {
          var mdl = model.internalModel.coreModel.getModel();
          var ps = mdl.parameters, ids = ps.ids;
          for (var i = 0; i < ids.length; i++) if (ids[i] === id) { ps.values[i] = v; break; }
        } catch(e) {}
      }
      var _ld = document.getElementById('ldg'); if (_ld) _ld.style.display = 'none';
      window.__l2dSet = setParam;
      try {
        var _noseImg = new Image();
        _noseImg.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABsAAABDCAYAAABtCX7PAAABdmlDQ1BJQ0MgUHJvZmlsZQAAeJx1kb1LAnEYxz9qUZRhUENEg4FFg0IURWPZ4CIhZpDVoqengS/HnRLSGrQ0CA1RS29D/0GtQWtBEBRBRHNjb0vI9ZwKSuhz/O758P0934fnngN7MKNkjY55yOYKejjgd69G19xd7zjpx8YMozHF0BZCoSBt4+dRKiUefFav9nUtozeRNBSwdQvPKppeEJZpCG4VNIv3hAeVdCwhfCLs1WVA4VtLj9f4zeJUjb8s1iPhRbBbPd2pJo43sZLWs8ITwp5spqjU57G+xJnMrSxLHpYzgkGYAH7cxCmySYYCPsk52Vlr32TVt0RePIq8NUro4kiRFq9X1KJ0TUpWRU/Kk6Fk7f3/Pg11eqrW3emHzlfT/ByDrn2olE3z99Q0K2fgeIHrXMOflz3NfYtebmieY3DtwOVNQ4sfwNUuDD1rMT1WlRxy7KoKHxfQF4WBe+hZr+2qfs/5E0S25RfdweERjEu9a+MPM3NoIQzoq8AAAAYrSURBVHictdhLb2RXEcDxX3X7MWOPPSaTmeCxk/BIFIKE2CBWCM0GiW+Tj8CGb8AesWITiQVLlpEQWREWiAAhmYTpsTMvvx/t7r63WJzbdntsj7tNXNLV7auuU/9TderUqXsjM11JOp0Aq6tjG4iJYOudNjGLabRQoU/2VOrLwOPB1jotEfO4g9u4IaXQxS621fZl9l4FvBy21pkS7hJvk3eIBcyCdChsSOvCU+zK7Lm/Wk8OW388jft4F8u4hyXMocYBnuK/zbWmtnORh1Ov9iju44d4G98p4FwiZpDSvsi7x8/0tQyIGv3xYGWN7uF9vCO9I7xXvIv5ZlwlHBCvk20ZfeEQXVTWO7Xl1epyWMQi3sP38K7InxLv4paShTDAEW4ThB72cCgdiejpdE5l6FnY48ezWt5qQvdd/IT4kbJOL090RtkGtXQgbGBb2EG3hNRgOKB1aninE1ru4Pt4S0mMH5wDGh1/E3fEsf6beAOLImaON/8ZWDtuNMrLWFWSY/EC0FCimcxyM/ZN8p6yH+e0TxgnsE4nSqZZGRn4BtqXwIZ25vFtvE0s43XcIqbPwtox7Xgv5b0GdlH4zpNppcLcbyZ5p8DMDkM5GsY54o0yo7gr3R3Tq9GJ32wgjR1L5JxWsVNga50WFqXXGuW7IueV9ZhEZhobQ8+WiDkRUyewiDbu4lvNut0ejfUEEsIcXmuuJWUtR2BlvyyKXCQWsWCyEJ7AytotkreVaN3AlE4nhrBZcoG41cxkxuQhHMoUFmQs4JZw68SzkikzDWROOasuLtCXS2BWNPaKZyMJwixxg5zxqpNgfFhbmsGMMKucCFpaooFOEUGGuHIIT4BxbLettA/HniWZqIlayuFsrij95qqKTZXV1WypJXlE9KQB+sLRcDZXkES32NSXzfmGVjlvoo9d4aj5cwi7indVgUWX7DXHzaDAihxivbkfFGW9i2CXNEl97JP7xKG0KbM/CuthAzvCXlE8cf8MKPMiYDaT3SF2sSdsur864lmVA2zhyYliHjSzPG21rtX9PvW53Vq/jLdV7vmk+e0EVvqEPXzW/LlF7JznXT0YGOztqatz8+cAL6QX2JbxqSoPT8NKBI6whq/JDWwq3e6xd5mp7nb1t7bUR0cvh7JPbpLPhBd4IqyPNjwnsNJ2beAT4imeN152jYRycHAAquY+IvvEc+IZXuBjyyt7owqnexDZxRf4THqCbSVDS8zq+hgy2N9v6kB5bHQ3lHX/l8wvXp7NaVjxbhMfCQ+V1npP2XclMY7nlXJw3KUdYFNaw1f40zADX+EZlld6auvSH/EfPFYyrFcdHp5SrbrdoVfPyUfCI/ze8sr+GbvnwmBl5Yh8SH4ofU4+wn7d651Sa543lcRax+8sr2yda/NCGNxfHVhe/avwW2ITVVZVrn/2bx//4UPPvvpSVlV5mWCD+I3llYcX2nslbCjLK3/Br/FRVlVvf2vT43/+Q3dvVw4Gh/gIv7K88vfLTF0OK8A/14PBB/VgsDE7P6/f7bpxa0Hd769nXX9geeVv45gZD4b9r758oq73bi4sGvR6bi4uymqwvfv558/HtTE2LEQbM3OLt1WDgfnbS4gbETG2jbEVleN9+ubCgrqqRKsF01wHLEtPGK2WzOOKPx0xvo1JPGPYuA6rVE7WyE4KO60f2btA7/+EhcTWS+fY9iSwSRrSGlvVYHDcmKfYHC39l8kkYUzy67ounmVdC9ZkfPOwlEk8UicR6tKDrIvr8azG18M1a1qCp033/A3DitEn9WhXlV5wDWFsjL4YIfWEjcz6GtYs68wCa07h2FYOzrFlok0dbEardShTROxgq66vYc0aozutdntbhFa7vaE0Q2PLpOXqoNVu74cQEbvS4eVDrgBbevAgk26r1TpsTbXhUDhaevDgWvaZoNeenu7Nzs3DkTz7tfQbgyWDiOi//7OfZ9ITzjSir5IJvwxkhd6Pf/HLGv1M5743XSSTJUiqiOEr8BF5jbBSRYYvid3Ma4Q1pWmf44/PE8lEsGZjbyjebUxSPSaGNVJeFNOzSQdODEueNa9HExXhK8GC5yk+NWHFvxIM68En0tg9/lCu8rnvITauEsb/AS79yUH/lwnkAAAAAElFTkSuQmCC';
        var _nc = document.getElementById('noseCv');
        if (!_nc) { _nc = document.createElement('canvas'); _nc.id='noseCv'; _nc.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:4;pointer-events:none'; document.body.appendChild(_nc); }
        var _nctx = _nc.getContext('2d');
        function _resizeNose(){ var dpr=window.devicePixelRatio||1; _nc.width=Math.floor(window.innerWidth*dpr); _nc.height=Math.floor(window.innerHeight*dpr); _nctx.setTransform(dpr,0,0,dpr,0,0); }
        _resizeNose(); window.addEventListener('resize', _resizeNose);
        var _noseDi=-1, _noseCore=null;
        try {
          _noseCore = model.internalModel.coreModel;
          var _raw = _noseCore._model || _noseCore;
          var _pids = _raw.parts && _raw.parts.ids;
          var _pp = _raw.drawables && _raw.drawables.parentPartIndices;
          var _pi = -1;
          if (_pids && _pp) { for (var _a=0; _a<_pids.length; _a++) { if (String(_pids[_a])==='Part46') { _pi=_a; break; } } }
          if (_pi>=0 && _pp) { for (var _b=0; _b<_pp.length; _b++) { if (_pp[_b]===_pi) { _noseDi=_b; break; } } }
        } catch(e) {}
        var _noseTickerFn = function drawNose(){
          try {
            _nctx.clearRect(0,0,window.innerWidth,window.innerHeight);
            if (model.visible && _noseImg.complete && _noseImg.naturalWidth>0) {
              var rc = cvs.getBoundingClientRect();
              if (_noseDi>=0 && _noseCore) {
                var vs = _noseCore.getDrawableVertexPositions(_noseDi);
                var minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
                for (var _k=0; _k<vs.length; _k+=2) { var vx=vs[_k], vy=vs[_k+1]; if (vx<minx)minx=vx; if (vx>maxx)maxx=vx; if (vy<miny)miny=vy; if (vy>maxy)maxy=vy; }
                var cxm=(minx+maxx)/2, cym=(miny+maxy)/2;
                var lxp=(cxm*0.5+0.5)*mw, lyp=(0.5-cym*0.5)*mh;
                var gp=model.toGlobal(new PIXI.Point(lxp,lyp));
                var nw=(maxx-minx)*0.5*mw*model.scale.x, nh=(maxy-miny)*0.5*mh*model.scale.y;
                _nctx.drawImage(_noseImg, rc.left+gp.x-nw/2, rc.top+gp.y-nh/2, nw, nh);
              } else {
                var pt = model.toGlobal(new PIXI.Point(mw*0.5, mh*0.2148));
                var nh2=(67/7697)*mh*model.scale.y*1.6, nw2=nh2*27/67;
                _nctx.drawImage(_noseImg, rc.left+pt.x-nw2/2, rc.top+pt.y-nh2/2, nw2, nh2);
              }
            }
          } catch(e) {}
        };
        if (app && app.ticker) {
          try { model.autoUpdate = false; } catch(e) {}
          app.ticker.add(function(dt){ try { model.update(app.ticker.deltaMS); } catch(e) {} _noseTickerFn(); });
        } else requestAnimationFrame(_noseTickerFn);
      } catch(e) {}
      window.__l2dMotion = function(idx) { try { model.motion('Tap', idx, 2); } catch(e) {} };
      window.__l2dGet = function(id) {
        try {
          var mdl = model.internalModel.coreModel.getModel();
          var ps = mdl.parameters, ids = ps.ids;
          for (var i = 0; i < ids.length; i++) if (ids[i] === id) return ps.values[i];
        } catch(e) {}
        return null;
      };
      var actionOn = 0;
      app.ticker.add(function(){
        for (var k = 0; k < activeKeys.length; k++) setParam(activeKeys[k], 1.0);
        if (actionOn) {
          var tt = performance.now() / 1000;
          setParam('LEGAngleZ2', Math.sin(tt * 5) * 9);
          setParam('Param33', 0.25 + Math.sin(tt * 5) * 0.2);
        }
        if (window.__camApply) { try { window.__camApply(); } catch(e) {} }
      });
      cvs.addEventListener('pointerdown', function(){
        try {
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
