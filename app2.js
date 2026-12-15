
document.getElementById('ip').value=location.hostname;
(function(){var L=['今天也辛苦啦','慢慢来，不着急','累了就歇一会儿吧','这里很安全，深呼吸','把烦恼先放这儿','鲸鱼陪着你呢','你已经做得很好了','喝口水，缓缓神','不管多晚都来得及','明天也会是好天气'];
document.getElementById('skyline').textContent=L[Math.floor(Math.random()*L.length)];})();
(function(){var E=['🫧','🐋','💗','✨','🩵','🐳','🌸','⭐','🎐'];
for(var i=0;i<18;i++){var d=document.createElement('div');d.className='floaty';d.textContent=E[i%E.length];
d.style.fontSize=(11+Math.random()*18)+'px';d.style.left=(Math.random()*95)+'vw';d.style.bottom=(-8-Math.random()*16)+'vh';
d.style.animation='rise '+(12+Math.random()*15)+'s linear infinite';d.style.animationDelay=(-Math.random()*16)+'s';
d.style.opacity=(0.45+Math.random()*0.4);document.body.appendChild(d);}})();
