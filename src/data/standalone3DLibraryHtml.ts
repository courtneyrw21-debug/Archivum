// Standalone Three.js 3D Library HTML source code for 1-click copy, download, and embedding
export const STANDALONE_3D_LIBRARY_HTML_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Library of Ancient Manuscripts — To the Glory of God</title>
<style>
  html, body {
    margin: 0; padding: 0; overflow: hidden; background: #080503;
    font-family: 'Cinzel', 'Georgia', 'Times New Roman', serif;
    user-select: none; -webkit-user-select: none;
  }
  #canvas-holder { width: 100vw; height: 100vh; display: block; touch-action: none; }
  
  #hud {
    position: fixed; top: 0; left: 0; width: 100%; padding: 18px 24px; box-sizing: border-box;
    display: flex; justify-content: space-between; align-items: flex-start;
    pointer-events: none; z-index: 10;
  }
  #title-block { color: #f2dec0; text-shadow: 0 2px 14px rgba(0,0,0,0.95); }
  #title-block h1 { margin: 0; font-size: 22px; font-weight: 700; letter-spacing: 1.5px; color: #fef08a; }
  #title-block p { margin: 4px 0 0; font-size: 13px; color: #d4af37; font-style: italic; }
  #roomLabel {
    color: #fce7f3; font-size: 13px; margin-top: 6px; letter-spacing: 2px; text-transform: uppercase;
    display: inline-block; padding: 3px 10px; border-radius: 9999px;
    background: rgba(20, 14, 10, 0.75); border: 1px solid rgba(212, 175, 55, 0.4);
    box-shadow: 0 4px 12px rgba(0,0,0,0.5);
  }
  
  #nav-container {
    pointer-events: auto; display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
  }
  #nav {
    display: flex; gap: 6px; flex-wrap: wrap; max-width: 380px; justify-content: flex-end;
  }
  .navBtn {
    background: linear-gradient(180deg, rgba(74, 45, 22, 0.9), rgba(38, 22, 11, 0.95));
    border: 1px solid #996d39; color: #fae8b4; padding: 8px 12px; font-size: 11px;
    letter-spacing: 1px; text-transform: uppercase; cursor: pointer; border-radius: 6px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12);
    transition: all .2s ease; font-family: inherit; font-weight: 600;
  }
  .navBtn:hover {
    background: linear-gradient(180deg, #8a572a, #4a2b13); color: #fff;
    border-color: #f59e0b; transform: translateY(-1px);
    box-shadow: 0 6px 14px rgba(245, 158, 11, 0.3);
  }
  .navBtn.active {
    background: linear-gradient(180deg, #d97706, #78350f); color: #ffffff;
    border-color: #fde047; box-shadow: 0 0 15px rgba(253, 224, 71, 0.5);
  }

  #top-tools {
    display: flex; gap: 6px;
  }
  .toolBtn {
    background: rgba(20, 14, 10, 0.85); border: 1px solid rgba(212, 175, 55, 0.4);
    color: #e5d5b5; padding: 6px 10px; font-size: 11px; border-radius: 6px;
    cursor: pointer; transition: all .2s ease; font-family: inherit;
    display: flex; align-items: center; gap: 4px;
  }
  .toolBtn:hover { background: rgba(50, 35, 20, 0.95); color: #fff; border-color: #fde047; }
  
  #footer {
    position: fixed; bottom: 0; left: 0; width: 100%; padding: 14px 24px; box-sizing: border-box;
    display: flex; justify-content: space-between; align-items: center; pointer-events: none; z-index: 10;
    color: #d4af37; font-size: 12px; text-shadow: 0 2px 8px rgba(0,0,0,0.95);
  }
  #verse {
    font-style: italic; letter-spacing: 0.5px; max-width: 60%;
    background: rgba(10, 6, 3, 0.6); padding: 4px 12px; border-radius: 6px;
    border-left: 3px solid #d4af37;
  }
  #controlsHint {
    text-align: right; opacity: 0.9; font-size: 11px; color: #a8a29e;
    background: rgba(10, 6, 3, 0.6); padding: 4px 10px; border-radius: 6px;
  }
  
  #loading {
    position: fixed; inset: 0; background: #080503; color: #fef08a; display: flex; flex-direction: column;
    align-items: center; justify-content: center; z-index: 100; letter-spacing: 2px; font-size: 14px;
    transition: opacity 0.6s ease;
  }
  #loading .cross { font-size: 40px; margin-bottom: 16px; color: #f59e0b; animation: pulse 1.6s ease-in-out infinite; }
  @keyframes pulse { 0%,100%{opacity:.4; transform: scale(0.96);} 50%{opacity:1; transform: scale(1.04);} }

  /* Manuscript Reader Overlay Modal */
  #manuscriptModal {
    position: fixed; inset: 0; background: rgba(5, 3, 2, 0.85); backdrop-filter: blur(8px);
    display: none; align-items: center; justify-content: center; z-index: 50; padding: 20px;
  }
  #manuscriptModal.open { display: flex; }
  .parchmentBox {
    width: 100%; max-width: 620px; background: #fbf5e6; color: #29180c;
    border: 2px solid #b48a3c; border-radius: 12px; padding: 28px;
    box-shadow: 0 20px 50px rgba(0,0,0,0.9), inset 0 0 60px rgba(180,138,60,0.15);
    position: relative; max-height: 85vh; overflow-y: auto;
  }
  .parchmentBox h2 { margin: 0 0 4px; font-size: 20px; color: #7c2d12; border-bottom: 1px solid #d4af37; padding-bottom: 8px; }
  .parchmentBox .rubric { font-size: 12px; font-style: italic; color: #991b1b; margin-bottom: 14px; }
  .parchmentBox p { font-size: 14px; line-height: 1.7; margin: 12px 0; }
  .parchmentBox .latin { font-size: 13px; font-style: italic; color: #573216; background: rgba(212,175,55,0.12); padding: 8px 12px; border-radius: 6px; }
  .closeModalBtn {
    position: absolute; top: 16px; right: 16px; background: #7c2d12; color: #fff;
    border: none; width: 28px; height: 28px; border-radius: 50%; cursor: pointer;
    font-weight: bold; font-size: 14px; line-height: 28px; text-align: center;
  }
  .closeModalBtn:hover { background: #991b1b; }

  @media (max-width: 768px) {
    #hud { padding: 12px 14px; flex-direction: column; gap: 8px; }
    #title-block h1 { font-size: 17px; }
    #title-block p { font-size: 11px; }
    #nav-container { align-items: flex-start; width: 100%; }
    #nav { max-width: 100%; justify-content: flex-start; }
    .navBtn { padding: 6px 9px; font-size: 9.5px; }
    #footer { flex-direction: column; gap: 6px; align-items: flex-start; padding: 10px 14px; }
    #verse { max-width: 100%; font-size: 10.5px; }
    #controlsHint { display: none; }
  }
</style>
</head>
<body>

<div id="loading">
  <div class="cross">✝</div>
  <div style="font-weight:700; margin-bottom:4px;">SOLI DEO GLORIA</div>
  <div style="font-size:12px; opacity:0.8;">Constructing the 3D Grand Library of Ancient Manuscripts…</div>
</div>

<div id="canvas-holder"></div>

<div id="hud">
  <div id="title-block">
    <h1>Library of Ancient Manuscripts</h1>
    <p>"Ad Majorem Dei Gloriam" — To the Greater Glory of God</p>
    <div id="roomLabel">Room: Central Rotunda</div>
  </div>
  <div id="nav-container">
    <div id="top-tools">
      <button class="toolBtn" id="audioToggleBtn" title="Toggle Ethereal Harmonic Chimes">🔔 Audio: On</button>
      <button class="toolBtn" id="fullscreenBtn" title="Toggle Fullscreen Mode">⛶ Fullscreen</button>
    </div>
    <div id="nav">
      <button class="navBtn active" data-room="center">Rotunda</button>
      <button class="navBtn" data-room="north">Torah &amp; Prophets</button>
      <button class="navBtn" data-room="east">Gospels</button>
      <button class="navBtn" data-room="south">Epistles</button>
      <button class="navBtn" data-room="west">Psalms &amp; Wisdom</button>
      <button class="navBtn" data-room="upper">Upper Hymns</button>
    </div>
  </div>
</div>

<div id="footer">
  <div id="verse">"The grass withereth, the flower fadeth: but the word of our God shall stand for ever." — Isaiah 40:8</div>
  <div id="controlsHint">Drag to Orbit • Scroll/Pinch to Zoom • Click Portals or Lecterns • Keys: 1-6 / WASD</div>
</div>

<!-- Manuscript Reader Overlay Modal -->
<div id="manuscriptModal">
  <div class="parchmentBox">
    <button class="closeModalBtn" id="closeManuscriptModalBtn">&times;</button>
    <h2 id="modalTitle">Sacred Codex Inspection</h2>
    <div class="rubric" id="modalRubric">Archivum Apostolicum • Ancient Manuscript Vault</div>
    <div class="latin" id="modalLatin">"In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum."</div>
    <p id="modalEnglish">"In the beginning was the Word, and the Word was with God, and the Word was God. The same was in the beginning with God. All things were made by him; and without him was not any thing made that was made."</p>
    <p style="font-size:12px; color:#78532d; font-family:monospace; margin-top:16px;">
      ✦ Preservation: Illuminated vellum codex with burnished leaf gilding &amp; mineral lapis lazuli pigments.
    </p>
  </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>
(function(){
  "use strict";

  var holder = document.getElementById('canvas-holder');
  var scene, camera, renderer, clock;
  var raycaster, mouse;
  var rooms = {};
  var currentRoom = 'center';
  var cameraTarget = new THREE.Vector3(0,4,0);
  var orbit = { theta: 0.0, phi: 1.15, radius: 22, targetTheta: 0.0, targetPhi: 1.15, targetRadius: 22 };
  var isDragging = false, lastX = 0, lastY = 0;
  var touchStartDist = 0;
  var portalMeshes = [];
  var lecternMeshes = [];
  var koiFish = [];
  var angelStatue = null;
  var driftingClouds = [];
  var circlingNotes = [];
  var volumetricClouds = [];
  var audioEnabled = true;
  var audioCtx = null;

  // ---------- Web Audio API Ethereal Chimes ----------
  function playEtherealChime(frequency, duration) {
    if (!audioEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      var filter = audioCtx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency || 528, now);
      osc.frequency.exponentialRampToValueAtTime((frequency || 528) * 1.5, now + (duration || 1.8));

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (duration || 1.8));

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + (duration || 1.8));
    } catch(e) {
      // Audio autoplay policy fallback
    }
  }

  // ---------- Procedural Texture Helpers (Zero external network dependencies) ----------
  function makeWoodTexture(baseColor, grainColor, w, h, plankWidth) {
    w = w || 512; h = h || 512;
    var canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = baseColor;
    ctx.fillRect(0,0,w,h);

    var pw = plankWidth || 64;
    ctx.strokeStyle = 'rgba(20,10,4,0.55)';
    ctx.lineWidth = 2;
    for (var x = 0; x <= w; x += pw) {
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke();
    }

    for (var i=0; i<240; i++) {
      var yy = Math.random()*h;
      var amp = 4 + Math.random()*10;
      var freq = 0.01 + Math.random()*0.02;
      ctx.beginPath();
      ctx.strokeStyle = grainColor || 'rgba(30,15,6,0.18)';
      ctx.lineWidth = 0.8 + Math.random()*1.4;
      for (var xx=0; xx<=w; xx+=8) {
        var yVal = yy + Math.sin(xx*freq)*amp;
        if (xx===0) ctx.moveTo(xx,yVal); else ctx.lineTo(xx,yVal);
      }
      ctx.stroke();
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeMarbleTexture(w,h,opts){
    w = w||512; h = h||512;
    opts = opts || {};
    var baseLight = opts.baseLight || '#f4eee1';
    var baseDark  = opts.baseDark  || '#e2d8c3';
    var veinGold  = 'rgba(195,148,58,';
    var veinGrey  = 'rgba(100,95,90,';
    var veinCount = opts.veinCount || 8;

    var canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext('2d');

    var baseGrad = ctx.createLinearGradient(0,0,w,h);
    baseGrad.addColorStop(0, baseLight);
    baseGrad.addColorStop(0.5, baseDark);
    baseGrad.addColorStop(1, baseLight);
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0,0,w,h);

    for (var m=0; m<60; m++){
      var mx = Math.random()*w, my = Math.random()*h, mr = 40 + Math.random()*160;
      var mg = ctx.createRadialGradient(mx,my,0,mx,my,mr);
      var shade = Math.random() > 0.5 ? 'rgba(255,255,250,0.10)' : 'rgba(200,195,182,0.10)';
      mg.addColorStop(0, shade);
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(mx,my,mr,0,Math.PI*2); ctx.fill();
    }

    function drawVein(startX,startY,segments,maxDrift,widthStart,colorFn){
      var x = startX, y = startY;
      var angle = Math.random()*Math.PI*2;
      var points = [[x,y]];
      for (var s=0; s<segments; s++){
        angle += (Math.random()-0.5)*0.9;
        var stepLen = 20 + Math.random()*50;
        x += Math.cos(angle)*stepLen;
        y += Math.sin(angle)*stepLen;
        points.push([x,y]);
      }
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (var p=1; p<points.length-1; p++){
        var midX = (points[p][0]+points[p+1][0])/2;
        var midY = (points[p][1]+points[p+1][1])/2;
        ctx.quadraticCurveTo(points[p][0], points[p][1], midX, midY);
      }
      ctx.lineWidth = widthStart;
      ctx.strokeStyle = colorFn(0.55 + Math.random()*0.35);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    for (var v=0; v<veinCount; v++){
      var sx = Math.random()*w, sy = Math.random()*h;
      var isGold = Math.random() > 0.35;
      drawVein(sx, sy, 6+Math.floor(Math.random()*5), 40, 1.4+Math.random()*2.2, function(alpha){
        return (isGold ? veinGold : veinGrey) + alpha.toFixed(2) + ')';
      });
    }

    var sheen = ctx.createRadialGradient(w*0.3,h*0.25,10,w*0.5,h*0.5,w*0.8);
    sheen.addColorStop(0,'rgba(255,255,255,0.12)');
    sheen.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0,0,w,h);

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  function makeMarbleBumpTexture(w,h){
    w = w||512; h = h||512;
    var canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#b8b8b8';
    ctx.fillRect(0,0,w,h);
    for (var i=0;i<220;i++){
      var x = Math.random()*w, y = Math.random()*h, r = 10+Math.random()*60;
      var g = ctx.createRadialGradient(x,y,0,x,y,r);
      var v = 150 + Math.floor(Math.random()*60);
      g.addColorStop(0, 'rgba('+v+','+v+','+v+',0.5)');
      g.addColorStop(1, 'rgba('+v+','+v+','+v+',0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makePageTexture(){
    var w=256,h=256;
    var canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ecd9ab';
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = 'rgba(90,60,20,0.5)';
    ctx.lineWidth = 1.4;
    for (var y=14;y<h-10;y+=10){
      ctx.beginPath();
      var xEnd = w-16 - Math.random()*30;
      ctx.moveTo(14,y); ctx.lineTo(xEnd,y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(150,20,20,0.65)';
    ctx.beginPath(); ctx.moveTo(w*0.18,0); ctx.lineTo(w*0.18,h); ctx.stroke();
    return new THREE.CanvasTexture(canvas);
  }

  function makeCloudTexture(){
    var w=256, h=160;
    var canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,w,h);
    var puffs = [
      {x:70, y:95, r:55}, {x:120, y:75, r:62}, {x:170, y:90, r:52},
      {x:100, y:60, r:45}, {x:145, y:65, r:48}, {x:45, y:105, r:38},
      {x:195, y:100, r:40}, {x:120, y:105, r:50}
    ];
    puffs.forEach(function(p){
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, 'rgba(255, 252, 240, 0.55)');
      g.addColorStop(0.5, 'rgba(240, 235, 220, 0.32)');
      g.addColorStop(1, 'rgba(240, 235, 220, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
    });
    return new THREE.CanvasTexture(canvas);
  }

  function makeMusicNoteTexture(glyph){
    glyph = glyph || '\\u266A';
    var w=128, h=128;
    var canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,w,h);
    ctx.font = 'bold 74px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ffe27a';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#fff4bd';
    ctx.fillText(glyph, w/2, h/2);
    return new THREE.CanvasTexture(canvas);
  }

  function addLabelSprite(text, x, y, z, scale){
    var canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 128;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,512,128);
    ctx.fillStyle = 'rgba(15,9,4,0.85)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.fillRect(10,10,492,108);
    ctx.strokeRect(10,10,492,108);
    ctx.fillStyle = '#fce7b2';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 64);

    var tex = new THREE.CanvasTexture(canvas);
    var mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    var sprite = new THREE.Sprite(mat);
    sprite.position.set(x, y, z);
    sprite.scale.set(scale||6, (scale||6)*0.25, 1);
    scene.add(sprite);
    return sprite;
  }

  // Pre-generate materials
  var darkWoodTex = makeWoodTexture('#2b170c', 'rgba(15,8,3,0.3)', 512, 512, 48);
  var floorWoodTex = makeWoodTexture('#422615', 'rgba(20,10,4,0.35)', 512, 512, 64);
  var shelfWoodTex = makeWoodTexture('#361e10', 'rgba(18,9,3,0.35)', 512, 512, 40);
  var pageTex = makePageTexture();

  var marbleFloorTex = makeMarbleTexture(1024,1024,{ veinCount:12, baseLight:'#fdfbf7', baseDark:'#ede5d3' });
  marbleFloorTex.repeat.set(4,4);
  var marbleFloorBump = makeMarbleBumpTexture(512,512);
  marbleFloorBump.repeat.set(4,4);

  var marbleWallTex = makeMarbleTexture(1024,1024,{ veinCount:7, baseLight:'#efe8d6', baseDark:'#ddd2b8' });
  marbleWallTex.repeat.set(2,1.4);
  var marbleWallBump = makeMarbleBumpTexture(512,512);
  marbleWallBump.repeat.set(2,1.4);

  var marblePillarTex = makeMarbleTexture(1024,1024,{ veinCount:5, baseLight:'#f8f5ef', baseDark:'#ece7db' });
  marblePillarTex.repeat.set(1,4);

  var marblePedestalTex = makeMarbleTexture(1024,1024,{ veinCount:6, baseLight:'#f9f6f0', baseDark:'#efe9dc' });
  var marbleDomeTex = makeMarbleTexture(1024,1024,{ veinCount:10, baseLight:'#f2ede2', baseDark:'#e3ddcd' });
  marbleDomeTex.repeat.set(4,2);

  var matMarbleFloor = new THREE.MeshStandardMaterial({ map: marbleFloorTex, bumpMap: marbleFloorBump, bumpScale:0.015, roughness:0.38, metalness:0.06 });
  var matMarbleWall = new THREE.MeshStandardMaterial({ map: marbleWallTex, bumpMap: marbleWallBump, bumpScale:0.012, roughness:0.32, metalness:0.06 });
  var matMarblePillar = new THREE.MeshStandardMaterial({ map: marblePillarTex, roughness:0.25, metalness:0.1 });
  var matMarblePedestal = new THREE.MeshStandardMaterial({ map: marblePedestalTex, roughness:0.22, metalness:0.12 });
  var matMarbleDome = new THREE.MeshStandardMaterial({ map: marbleDomeTex, roughness:0.35, metalness:0.15, side:THREE.BackSide, emissive:0x2a2418, emissiveIntensity:0.12 });

  var matDarkWood = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness:0.75, metalness:0.08 });
  var matShelfWood = new THREE.MeshStandardMaterial({ map: shelfWoodTex, roughness:0.72, metalness:0.06 });
  var matGold = new THREE.MeshStandardMaterial({ color:0xd8ab4e, roughness:0.3, metalness:0.9, emissive:0x3b2508, emissiveIntensity:0.25 });
  var matGoldBright = new THREE.MeshStandardMaterial({ color:0xf0cf7c, roughness:0.2, metalness:0.95, emissive:0x5a3d10, emissiveIntensity:0.4 });

  var bookColors = [0x6b2a1f, 0x2f4a2e, 0x25324f, 0x5c3a12, 0x4a1f3d, 0x7a5312, 0x1f4a45, 0x6b1f2a];

  function makeBook(w,h,d,colorHex){
    var g = new THREE.BoxGeometry(w,h,d);
    var m = new THREE.MeshStandardMaterial({ color: colorHex, roughness:0.6, metalness:0.05 });
    var mesh = new THREE.Mesh(g,m);
    var edge = new THREE.Mesh(new THREE.BoxGeometry(w*0.98, h*0.06, d*0.98), matGold);
    edge.position.y = h/2 - h*0.03;
    mesh.add(edge);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  function buildBookshelf(width, height, depth, rows, cols){
    var group = new THREE.Group();
    var frame = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), matShelfWood);
    frame.castShadow = true; frame.receiveShadow = true;
    group.add(frame);

    var innerW = width*0.92, innerH = height*0.9, innerD = depth*0.8;
    var shelfThickness = 0.08;
    var rowH = innerH/rows;
    for (var r=0; r<rows; r++){
      var shelfPlank = new THREE.Mesh(new THREE.BoxGeometry(innerW, shelfThickness, innerD), matDarkWood);
      shelfPlank.position.set(0, -innerH/2 + r*rowH + shelfThickness, 0);
      shelfPlank.castShadow = true; shelfPlank.receiveShadow = true;
      group.add(shelfPlank);

      var bookCount = cols;
      var bookW = innerW/bookCount * 0.82;
      var startX = -innerW/2 + bookW*0.6;
      for (var c=0; c<bookCount; c++){
        var bh = rowH*(0.55 + Math.random()*0.35);
        var bd = innerD*(0.7+Math.random()*0.2);
        var color = bookColors[Math.floor(Math.random()*bookColors.length)];
        var book = makeBook(bookW*0.85, bh, bd, color);
        book.position.set(startX + c*(innerW/bookCount), -innerH/2 + r*rowH + shelfThickness + bh/2 + 0.03, 0);
        book.rotation.y = (Math.random()-0.5)*0.06;
        group.add(book);
      }
    }
    var cornice = new THREE.Mesh(new THREE.BoxGeometry(width*1.06, height*0.05, depth*1.15), matDarkWood);
    cornice.position.y = height/2 + height*0.03;
    cornice.castShadow = true;
    group.add(cornice);
    return group;
  }

  function buildManuscriptStand(x,y,z,ry,bookData){
    var group = new THREE.Group();
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.6,0.15,8), matDarkWood);
    base.position.y = 0.075;
    group.add(base);
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,1.1,8), matDarkWood);
    pole.position.y = 0.65;
    group.add(pole);
    var podium = new THREE.Mesh(new THREE.BoxGeometry(1.1,0.08,0.8), matDarkWood);
    podium.rotation.x = -0.45;
    podium.position.set(0,1.25,0.1);
    group.add(podium);
    var page = new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.65), new THREE.MeshStandardMaterial({map:pageTex, roughness:0.9}));
    page.rotation.x = -0.45;
    page.position.set(0,1.30,0.15);
    page.userData.isLectern = true;
    page.userData.bookData = bookData || {
      title: 'Codex Vaticanus & Enoch',
      rubric: 'Archivum Apostolicum • Sacred Scribe Roll',
      latin: '“Vidit igitur Henoch vias caelorum et portas duodecim luminarium…”',
      english: '“Enoch beheld the paths of heaven and the twelve portals of the cosmic luminaries as revealed by the archangel Uriel.”'
    };
    group.add(page);
    lecternMeshes.push(page);

    var candle1 = buildCandle(); candle1.position.set(-0.7,0.15,0.2); group.add(candle1);
    var candle2 = buildCandle(); candle2.position.set(0.7,0.15,0.2); group.add(candle2);
    group.position.set(x,y,z);
    group.rotation.y = ry||0;
    group.traverse(function(o){ if(o.isMesh){o.castShadow=true;o.receiveShadow=true;} });
    return group;
  }

  function buildCandle(){
    var g = new THREE.Group();
    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,0.35,10), new THREE.MeshStandardMaterial({color:0xf3e6c1, roughness:0.6}));
    body.position.y = 0.175;
    g.add(body);
    var flameLight = new THREE.PointLight(0xffb347, 0.6, 3.5);
    flameLight.position.y = 0.4;
    g.add(flameLight);
    var flame = new THREE.Mesh(new THREE.ConeGeometry(0.035,0.11,8), new THREE.MeshBasicMaterial({ color:0xffcf6b }));
    flame.position.y = 0.42;
    g.add(flame);
    return g;
  }

  function buildArchDoorway(x,y,z,ry,label){
    var group = new THREE.Group();
    var pillarGeo = new THREE.CylinderGeometry(0.35,0.4,5,12);
    var pL = new THREE.Mesh(pillarGeo, matDarkWood); pL.position.set(-2.2,2.5,0);
    var pR = new THREE.Mesh(pillarGeo, matDarkWood); pR.position.set(2.2,2.5,0);
    group.add(pL,pR);
    var arch = new THREE.Mesh(new THREE.TorusGeometry(2.2,0.3,10,20,Math.PI), matDarkWood);
    arch.position.set(0,5,0);
    group.add(arch);
    var goldTrim = new THREE.Mesh(new THREE.TorusGeometry(2.2,0.06,8,20,Math.PI), matGold);
    goldTrim.position.set(0,5,0.2);
    group.add(goldTrim);
    var cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.14,0.7,0.14), matGoldBright);
    var cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.42,0.14,0.14), matGoldBright);
    cross1.position.set(0,7.6,0); cross2.position.set(0,7.75,0);
    group.add(cross1,cross2);
    group.position.set(x,y,z);
    group.rotation.y = ry||0;
    group.traverse(function(o){ if(o.isMesh){o.castShadow=true;o.receiveShadow=true;} });
    return group;
  }

  function buildPortalRing(x,y,z,ry,label,targetRoom){
    var geo = new THREE.RingGeometry(1.5,1.75,32);
    var mat = new THREE.MeshBasicMaterial({ color:0xf0cf7c, side:THREE.DoubleSide, transparent:true, opacity:0.85 });
    var ring = new THREE.Mesh(geo, mat);
    ring.position.set(x,y,z);
    ring.rotation.y = ry||0;
    ring.userData.targetRoom = targetRoom;
    scene.add(ring);
    portalMeshes.push(ring);
    addLabelSprite(label, x, y+2.4, z, 7);
    return ring;
  }

  function buildStainedGlassWindow(x,y,z,ry,colorA,colorB){
    var group = new THREE.Group();
    var frame = new THREE.Mesh(new THREE.BoxGeometry(2.6,4,0.15), matDarkWood);
    group.add(frame);
    var glass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2,3.5),
      new THREE.MeshPhysicalMaterial({
        color: colorA, transparent:true, opacity:0.55, roughness:0.2, transmission:0.4,
        emissive: colorB, emissiveIntensity:0.4
      })
    );
    glass.position.z = 0.09;
    group.add(glass);
    var vBar = new THREE.Mesh(new THREE.BoxGeometry(0.08,3.5,0.1), matDarkWood);
    vBar.position.z = 0.1; group.add(vBar);
    var hBar = new THREE.Mesh(new THREE.BoxGeometry(2.2,0.08,0.1), matDarkWood);
    hBar.position.z = 0.1; hBar.position.y = -0.2; group.add(hBar);
    group.position.set(x,y,z);
    group.rotation.y = ry||0;
    return group;
  }

  function buildDome(radius, y, color){
    var geo = new THREE.SphereGeometry(radius, 32, 20, 0, Math.PI*2, 0, Math.PI/2);
    var mat = new THREE.MeshStandardMaterial({ color: color, roughness:0.4, metalness:0.6, side:THREE.BackSide, emissive:0x2a1c08, emissiveIntensity:0.2 });
    var dome = new THREE.Mesh(geo, mat);
    dome.position.y = y;
    dome.rotation.x = Math.PI;
    dome.receiveShadow = true;
    return dome;
  }

  function buildFloor(size, y, mat){
    var geo = new THREE.CylinderGeometry(size,size,0.4,48);
    var mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = y - 0.2;
    mesh.receiveShadow = true;
    return mesh;
  }

  function makeFinBladeGeometry(length, width, curve){
    curve = curve === undefined ? 0.35 : curve;
    var shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(length*0.35, width*curve, length*0.7, width*0.55);
    shape.quadraticCurveTo(length*0.95, width*0.75, length, width*0.15);
    shape.quadraticCurveTo(length*0.9, -width*0.1, length*0.6, -width*0.35);
    shape.quadraticCurveTo(length*0.25, -width*curve*0.8, 0, 0);
    return new THREE.ExtrudeGeometry(shape, { depth:0.015, bevelEnabled:false, curveSegments:12 });
  }

  function buildKoiFish(colorMain, colorAccent){
    var group = new THREE.Group();
    var profile = [
      new THREE.Vector2(0.00, -0.95), new THREE.Vector2(0.10, -0.80),
      new THREE.Vector2(0.22, -0.55), new THREE.Vector2(0.34, -0.25),
      new THREE.Vector2(0.40,  0.05), new THREE.Vector2(0.39,  0.30),
      new THREE.Vector2(0.33,  0.55), new THREE.Vector2(0.22,  0.75),
      new THREE.Vector2(0.11,  0.90), new THREE.Vector2(0.02,  0.98),
      new THREE.Vector2(0.00,  1.00)
    ];
    var bodyMat = new THREE.MeshStandardMaterial({ color: colorMain, roughness:0.32, metalness:0.18, emissive: colorMain, emissiveIntensity:0.06 });
    var body = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), bodyMat);
    body.rotation.z = -Math.PI/2;
    body.scale.set(1, 1, 0.72);
    group.add(body);

    var bellyMat = new THREE.MeshStandardMaterial({ color: 0xfff6e2, roughness:0.4, metalness:0.1 });
    var belly = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 10, 0, Math.PI*2, Math.PI*0.55, Math.PI*0.4), bellyMat);
    belly.scale.set(1.85, 0.5, 0.62);
    belly.rotation.z = Math.PI/2;
    belly.position.set(0, -0.16, 0);
    group.add(belly);

    if (colorAccent){
      var patchMat = new THREE.MeshStandardMaterial({ color: colorAccent, roughness:0.4, metalness:0.12 });
      for (var p=0; p<6; p++){
        var along = -0.7 + Math.random()*1.5;
        var patch = new THREE.Mesh(new THREE.SphereGeometry(0.10+Math.random()*0.11, 10, 8), patchMat);
        patch.scale.set(1.3, 0.5, 0.9);
        patch.position.set(along, 0.08 + Math.random()*0.2, (Math.random()-0.5)*0.4);
        group.add(patch);
      }
    }

    var eyeMat = new THREE.MeshStandardMaterial({ color:0x1a1a1a, roughness:0.2, metalness:0.3 });
    [1,-1].forEach(function(side){
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
      eye.position.set(0.78, 0.08, side*0.24);
      group.add(eye);
    });

    var tailFinMat = new THREE.MeshStandardMaterial({ color: colorMain, roughness:0.4, metalness:0.15, transparent:true, opacity:0.88, side:THREE.DoubleSide, emissive: colorMain, emissiveIntensity:0.1 });
    var tailPivot = new THREE.Group();
    tailPivot.position.set(-0.75, 0, 0);
    var tailGroup = new THREE.Group();
    [1,-1].forEach(function(side){
      var lobe = new THREE.Mesh(makeFinBladeGeometry(0.95, 0.62, 0.4), tailFinMat);
      lobe.rotation.y = Math.PI;
      lobe.rotation.x = Math.PI/2 + side*0.06;
      lobe.position.set(0, side*0.05, 0);
      tailGroup.add(lobe);
    });
    tailPivot.add(tailGroup);
    group.add(tailPivot);
    group.userData.tailPivot = tailPivot;

    group.traverse(function(o){ if(o.isMesh){ o.castShadow = true; } });
    return group;
  }

  function buildRotundaBridge(angle, doorRadius, deckHeight, deckInner, deckOuter, outerRadius){
    var group = new THREE.Group();
    var deckWidth = 2.6;
    var deckMat = matMarblePedestal;
    var railMat = matGold;

    function addFlatSegment(rStart, rEnd, y){
      var len = rEnd - rStart;
      var seg = new THREE.Mesh(new THREE.BoxGeometry(len, 0.18, deckWidth), deckMat);
      seg.position.set((rStart+rEnd)/2, y, 0);
      seg.castShadow = true; seg.receiveShadow = true;
      group.add(seg);
      [1,-1].forEach(function(side){
        var rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.5, 0.08), railMat);
        rail.position.set((rStart+rEnd)/2, y+0.34, side*deckWidth/2);
        group.add(rail);
      });
    }

    function addRampSegment(rStart, rEnd, yStart, yEnd){
      var dx = rEnd-rStart, dy = yEnd-yStart;
      var slopeLen = Math.sqrt(dx*dx+dy*dy);
      var slopeAngle = Math.atan2(dy,dx);
      var seg = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.18, deckWidth), deckMat);
      seg.position.set((rStart+rEnd)/2, (yStart+yEnd)/2, 0);
      seg.rotation.z = slopeAngle;
      seg.castShadow = true; seg.receiveShadow = true;
      group.add(seg);
      [1,-1].forEach(function(side){
        var rail = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.5, 0.08), railMat);
        rail.position.set((rStart+rEnd)/2, (yStart+yEnd)/2 + 0.34*Math.cos(slopeAngle), side*deckWidth/2);
        rail.rotation.z = slopeAngle;
        group.add(rail);
      });
    }

    addRampSegment(doorRadius, deckInner, 0, deckHeight);
    addFlatSegment(deckInner, deckOuter, deckHeight);
    addRampSegment(deckOuter, outerRadius, deckHeight, 0);

    group.rotation.y = -angle;
    return group;
  }

  function buildKoiPond(innerRadius, outerRadius){
    var pondGroup = new THREE.Group();
    var water = new THREE.Mesh(
      new THREE.RingGeometry(innerRadius, outerRadius, 64, 1),
      new THREE.MeshPhysicalMaterial({
        color:0x1c5f66, transparent:true, opacity:0.82, roughness:0.15,
        metalness:0.1, transmission:0.25, emissive:0x0a2e33, emissiveIntensity:0.3,
        side:THREE.DoubleSide
      })
    );
    water.rotation.x = -Math.PI/2;
    water.position.y = 0.02;
    water.receiveShadow = true;
    pondGroup.add(water);

    var bed = new THREE.Mesh(
      new THREE.RingGeometry(innerRadius, outerRadius, 64, 1),
      new THREE.MeshStandardMaterial({ color:0x0c2a2e, roughness:0.9 })
    );
    bed.rotation.x = -Math.PI/2;
    bed.position.y = -0.35;
    bed.receiveShadow = true;
    pondGroup.add(bed);

    var innerRim = new THREE.Mesh(new THREE.TorusGeometry(innerRadius, 0.12, 10, 64), matMarblePedestal);
    innerRim.rotation.x = Math.PI/2; innerRim.position.y = 0.06;
    pondGroup.add(innerRim);

    var outerRim = new THREE.Mesh(new THREE.TorusGeometry(outerRadius, 0.14, 10, 64), matMarblePedestal);
    outerRim.rotation.x = Math.PI/2; outerRim.position.y = 0.06;
    pondGroup.add(outerRim);

    var koiConfigs = [
      { colorMain: 0xdf4a18, colorAccent: 0xffffff, speed: 0.18, radius: 5.5, scale: 0.8 },
      { colorMain: 0xffffff, colorAccent: 0xd9381e, speed: 0.22, radius: 7.2, scale: 0.85 },
      { colorMain: 0x222222, colorAccent: 0xf0a824, speed: 0.16, radius: 9.0, scale: 0.9 },
      { colorMain: 0xf59e0b, colorAccent: 0xfffbeb, speed: 0.20, radius: 10.8, scale: 0.82 },
      { colorMain: 0xd9381e, colorAccent: 0x111111, speed: 0.24, radius: 12.4, scale: 0.78 }
    ];

    koiConfigs.forEach(function(cfg, i){
      var fish = buildKoiFish(cfg.colorMain, cfg.colorAccent);
      fish.scale.set(cfg.scale, cfg.scale, cfg.scale);
      var startAngle = (i / koiConfigs.length) * Math.PI * 2 + Math.random()*0.5;
      var fx = Math.cos(startAngle) * cfg.radius;
      var fz = Math.sin(startAngle) * cfg.radius;
      fish.position.set(fx, 0.15, fz);
      fish.rotation.y = -startAngle - Math.PI/2;
      pondGroup.add(fish);
      koiFish.push({
        group: fish, tailPivot: fish.userData.tailPivot, angle: startAngle,
        speed: cfg.speed, radius: cfg.radius, bobOffset: i * 1.3
      });
    });

    return pondGroup;
  }

  function buildCenterRoom(){
    var group = new THREE.Group();
    var radius = 17;
    var height = 18;

    group.add(buildFloor(radius, 0, matMarbleFloor));

    var wallGeo = new THREE.CylinderGeometry(radius, radius, height, 48, 1, true);
    var wall = new THREE.Mesh(wallGeo, matMarbleWall);
    wall.position.y = height/2;
    wall.receiveShadow = true;
    group.add(wall);

    var dome = buildDome(radius, height, 0x1f170e);
    group.add(dome);

    var oculus = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.4, 16, 32), matGold);
    oculus.position.y = height + radius - 0.2;
    oculus.rotation.x = Math.PI/2;
    group.add(oculus);

    var oculusLight = new THREE.SpotLight(0xfff5d6, 2.5, 60, Math.PI/5, 0.4, 0.5);
    oculusLight.position.set(0, height + radius + 2, 0);
    oculusLight.target.position.set(0, 0, 0);
    oculusLight.castShadow = true;
    oculusLight.shadow.mapSize.width = 1024;
    oculusLight.shadow.mapSize.height = 1024;
    group.add(oculusLight);
    group.add(oculusLight.target);

    var shaftGeo = new THREE.CylinderGeometry(0.8, 4.5, height+radius, 32, 1, true);
    var shaftMat = new THREE.MeshBasicMaterial({ color: 0xffe6a3, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
    var shaft = new THREE.Mesh(shaftGeo, shaftMat);
    shaft.position.y = (height+radius)/2;
    group.add(shaft);

    group.add(buildAngelFountain());

    var pond = buildKoiPond(3.8, 13.5);
    group.add(pond);

    var bridgeDeckH = 0.55;
    var bridgeDeckIn = 7.0;
    var bridgeDeckOut = 10.5;
    for (var b=0; b<4; b++){
      var bAngle = (b * Math.PI/2);
      var bridge = buildRotundaBridge(bAngle, 3.8, bridgeDeckH, bridgeDeckIn, bridgeDeckOut, 13.5);
      group.add(bridge);
    }

    var colCount = 12;
    var colRadius = radius - 2.5;
    for (var i=0; i<colCount; i++){
      var a = (i/colCount)*Math.PI*2;
      var cx = Math.cos(a)*colRadius, cz = Math.sin(a)*colRadius;
      var col = new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.65,height,24), matMarblePillar);
      col.position.set(cx, height/2, cz);
      col.castShadow = true; col.receiveShadow = true;
      group.add(col);

      var cap = new THREE.Mesh(new THREE.BoxGeometry(1.6,0.6,1.6), matMarblePedestal);
      cap.position.set(cx, height - 0.3, cz);
      group.add(cap);

      var base = new THREE.Mesh(new THREE.BoxGeometry(1.7,0.6,1.7), matMarblePedestal);
      base.position.set(cx, 0.3, cz);
      group.add(base);
    }

    var chandelier = buildChandelier(0, height - 2.5, 0);
    group.add(chandelier);

    return group;
  }

  function buildChandelier(x,y,z){
    var g = new THREE.Group();
    var chain = new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,5,8), matGold);
    chain.position.y = 2.5;
    g.add(chain);
    var ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.12, 10, 32), matGold);
    ring1.rotation.x = Math.PI/2;
    g.add(ring1);
    var ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.10, 10, 24), matGold);
    ring2.rotation.x = Math.PI/2;
    ring2.position.y = -0.6;
    g.add(ring2);

    for (var i=0; i<10; i++){
      var a = (i/10)*Math.PI*2;
      var c = buildCandle();
      c.position.set(Math.cos(a)*2.4, 0, Math.sin(a)*2.4);
      g.add(c);
    }
    var omni = new THREE.PointLight(0xffdf99, 1.2, 28);
    omni.position.y = 0.5;
    g.add(omni);
    g.position.set(x,y,z);
    return g;
  }

  function buildOuterRoom(cfg){
    var group = new THREE.Group();
    var width = 14, depth = 16, height = 11;

    group.add(buildFloor(9, 0, matMarbleFloor));

    var wallMat = matMarbleWall;
    var backWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.4), wallMat);
    backWall.position.set(0, height/2, -depth/2);
    group.add(backWall);

    var leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, height, depth), wallMat);
    leftWall.position.set(-width/2, height/2, 0);
    group.add(leftWall);

    var rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, height, depth), wallMat);
    rightWall.position.set(width/2, height/2, 0);
    group.add(rightWall);

    var ceiling = new THREE.Mesh(new THREE.BoxGeometry(width, 0.4, depth), matMarbleDome);
    ceiling.position.set(0, height, 0);
    group.add(ceiling);

    var win1 = buildStainedGlassWindow(-3.5, 5, -depth/2 + 0.25, 0, cfg.glassA, cfg.glassB);
    var win2 = buildStainedGlassWindow(3.5, 5, -depth/2 + 0.25, 0, cfg.glassA, cfg.glassB);
    group.add(win1, win2);

    var shelf1 = buildBookshelf(5, 7, 0.9, 5, 18);
    shelf1.position.set(-width/2 + 0.6, 3.5, -2);
    shelf1.rotation.y = Math.PI/2;
    group.add(shelf1);

    var shelf2 = buildBookshelf(5, 7, 0.9, 5, 18);
    shelf2.position.set(width/2 - 0.6, 3.5, -2);
    shelf2.rotation.y = -Math.PI/2;
    group.add(shelf2);

    var lectern = buildManuscriptStand(0, 0, -1, 0, {
      title: cfg.label,
      rubric: 'Holy Canonical Witness • Archive Vault',
      latin: cfg.verse || '“In principio erat Verbum…”',
      english: '“Thy word is a lamp unto my feet, and a light unto my path.”'
    });
    group.add(lectern);

    var chandelier = buildChandelier(0, height - 1.8, 0);
    group.add(chandelier);

    group.position.copy(cfg.position);
    group.rotation.y = cfg.rotationY;
    return group;
  }

  function buildConnectorHall(x,z,ry,length){
    var group = new THREE.Group();
    var w = 5, h = 6.5, l = length || 14;

    var floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, l), matMarbleFloor);
    floor.position.y = -0.2; floor.receiveShadow = true; group.add(floor);

    var ceiling = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, l), matMarbleDome);
    ceiling.position.y = h; group.add(ceiling);

    var wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, l), matMarbleWall);
    wallL.position.set(-w/2, h/2, 0); group.add(wallL);

    var wallR = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, l), matMarbleWall);
    wallR.position.set(w/2, h/2, 0); group.add(wallR);

    var archCount = Math.floor(l / 4);
    for (var a = 0; a < archCount; a++){
      var az = -l/2 + 2 + a*4;
      var arch = new THREE.Mesh(new THREE.TorusGeometry(w/2 - 0.1, 0.2, 8, 16, Math.PI), matDarkWood);
      arch.position.set(0, h - 0.5, az);
      arch.rotation.y = Math.PI/2;
      group.add(arch);

      var sL = buildCandle(); sL.position.set(-w/2 + 0.3, 2.5, az); group.add(sL);
      var sR = buildCandle(); sR.position.set(w/2 - 0.3, 2.5, az); group.add(sR);
    }

    group.position.set(x, 0, z);
    group.rotation.y = ry;
    return group;
  }

  function buildWorld(){
    var center = buildCenterRoom();
    scene.add(center);

    var offset = 34;
    var roomConfigs = [
      { key:'north', position:new THREE.Vector3(0,0,-offset), rotationY:0, label:'Hall of the Torah & Prophets', glassA:0x3a5ca0, glassB:0x1e3a63, verse:'"In the beginning, God created the heaven and the earth." — Genesis 1:1' },
      { key:'east',  position:new THREE.Vector3(offset,0,0), rotationY:-Math.PI/2, label:'Hall of the Gospels', glassA:0xb04a3a, glassB:0x6b2318, verse:'"The Word became flesh, and dwelt among us..." — John 1:14' },
      { key:'south', position:new THREE.Vector3(0,0,offset), rotationY:Math.PI, label:'Hall of the Epistles', glassA:0x5a8a52, glassB:0x2e4d28, verse:'"Now abideth faith, hope, love, these three..." — 1 Cor 13:13' },
      { key:'west',  position:new THREE.Vector3(-offset,0,0), rotationY:Math.PI/2, label:'Hall of the Psalms & Wisdom', glassA:0x8a5cb0, glassB:0x4d2e63, verse:'"Thy word is a lamp unto my feet, and a light unto my path." — Psalm 119:105' }
    ];

    roomConfigs.forEach(function(cfg){
      var room = buildOuterRoom(cfg);
      scene.add(room);
      rooms[cfg.key] = { group: room, position: cfg.position.clone(), lookAt: new THREE.Vector3(0, 3.5, 0), verse: cfg.verse };

      var dir = cfg.position.clone().normalize();
      var hallStart = 17.2;
      var hallLen = offset - hallStart - 8;
      var midPoint = dir.clone().multiplyScalar(hallStart + hallLen/2);
      var hall = buildConnectorHall(midPoint.x, midPoint.z, cfg.rotationY, hallLen);
      scene.add(hall);

      var portalPos = dir.clone().multiplyScalar(9.6);
      buildPortalRing(portalPos.x, 1.6, portalPos.z, cfg.rotationY, cfg.label, cfg.key);

      var archPos = cfg.position.clone().sub(dir.clone().multiplyScalar(8));
      var arch = buildArchDoorway(archPos.x, 0, archPos.z, cfg.rotationY + Math.PI, cfg.label);
      scene.add(arch);
    });

    rooms['center'] = { group: center, position: new THREE.Vector3(0,0,0), lookAt: new THREE.Vector3(0,4,-5), verse: '"The grass withereth, the flower fadeth: but the word of our God shall stand for ever." — Isaiah 40:8' };

    var upperRadius = 22;
    var upperY = 42;
    var upperChamber = buildUpperChamber(upperRadius, upperY);
    scene.add(upperChamber);
    rooms['upper'] = { group: upperChamber, position: new THREE.Vector3(0, upperY, 0), lookAt: new THREE.Vector3(0, upperY+4, 0), verse: '"Holy, Holy, Holy, is the Lord of hosts: the whole earth is full of his glory." — Isaiah 6:3' };

    var cascade = buildWaterCascade(upperY - 0.3, 0.4, 0.9, 13.7);
    scene.add(cascade);

    buildParticles();

    var ground = new THREE.Mesh(new THREE.PlaneGeometry(400,400), new THREE.MeshStandardMaterial({ color:0x1a150f, roughness:1 }));
    ground.rotation.x = -Math.PI/2;
    ground.position.y = -0.5;
    ground.receiveShadow = true;
    scene.add(ground);
  }

  function buildAngelStatue(){
    var group = new THREE.Group();
    var statueMat = new THREE.MeshStandardMaterial({ color:0xf5f2e8, roughness:0.28, metalness:0.08, emissive:0xfff6e0, emissiveIntensity:0.06 });
    var goldMat = matGoldBright;

    var robeProfile = [
      new THREE.Vector2(0.55, 0.00), new THREE.Vector2(0.50, 0.55),
      new THREE.Vector2(0.42, 1.05), new THREE.Vector2(0.30, 1.55),
      new THREE.Vector2(0.20, 1.95), new THREE.Vector2(0.00, 2.15)
    ];
    var robe = new THREE.Mesh(new THREE.LatheGeometry(robeProfile, 28), statueMat);
    group.add(robe);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), statueMat);
    head.position.y = 2.35;
    group.add(head);

    var halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 24), goldMat);
    halo.position.set(0, 2.42, -0.06);
    halo.rotation.x = Math.PI/2 * 0.15;
    group.add(halo);

    var wingMat = new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.4, metalness:0.05, transparent:true, opacity:0.92, side:THREE.DoubleSide, emissive:0xffffff, emissiveIntensity:0.05 });
    [1,-1].forEach(function(side){
      var wingShape = new THREE.Shape();
      wingShape.moveTo(0,0);
      wingShape.quadraticCurveTo(0.55, 0.6, 0.35, 1.6);
      wingShape.quadraticCurveTo(0.22, 2.15, 0.0, 2.3);
      wingShape.quadraticCurveTo(0.12, 1.5, 0.05, 0.8);
      wingShape.quadraticCurveTo(0.02, 0.3, 0, 0);
      var wing = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth:0.05, bevelEnabled:false, curveSegments:10 }), wingMat);
      wing.position.set(side*0.18, 1.15, -0.28);
      wing.rotation.y = side*0.55;
      wing.rotation.z = side*0.12;
      wing.scale.set(side*1,1,1);
      group.add(wing);
    });

    [1,-1].forEach(function(side){
      var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.05,0.85,10), statueMat);
      arm.position.set(side*0.32, 1.55, 0.22);
      arm.rotation.z = side*0.9;
      arm.rotation.x = -0.35;
      group.add(arm);
    });

    var harpGroup = new THREE.Group();
    var harpMat = goldMat;
    var postCurve = new THREE.Shape();
    postCurve.moveTo(0,0);
    postCurve.quadraticCurveTo(0.35, 0.7, 0.15, 1.5);
    var curvePts = postCurve.getPoints(16);
    for (var ci=0; ci<curvePts.length-1; ci++){
      var p1 = curvePts[ci], p2 = curvePts[ci+1];
      var segLen = p1.distanceTo(p2);
      var seg = new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,segLen,6), harpMat);
      seg.position.set((p1.x+p2.x)/2, (p1.y+p2.y)/2, 0);
      seg.rotation.z = Math.atan2(p2.x-p1.x, p2.y-p1.y) * -1 + Math.PI/2;
      harpGroup.add(seg);
    }
    var harpBase = new THREE.Mesh(new THREE.BoxGeometry(0.5,0.12,0.22), harpMat);
    harpBase.position.set(0.08,0,0);
    harpGroup.add(harpBase);

    var stringMat = new THREE.MeshStandardMaterial({ color:0xfff6da, roughness:0.2, metalness:0.6 });
    for (var s=0; s<9; s++){
      var st = s/8;
      var stringMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.005,0.005, 1.4 - st*0.9, 4), stringMat);
      stringMesh.position.set(0.08 + st*0.05, 0.15 + (1.4-st*0.9)/2, 0.02);
      stringMesh.rotation.z = 0.12;
      harpGroup.add(stringMesh);
    }
    harpGroup.position.set(0.15, 1.0, 0.42);
    harpGroup.rotation.y = -0.3;
    group.add(harpGroup);

    group.traverse(function(o){ if(o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });
    return group;
  }

  function buildAngelFountain(){
    var group = new THREE.Group();
    var basin = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.7, 0.7, 32), matMarblePedestal);
    basin.position.y = 0.35;
    basin.castShadow = true; basin.receiveShadow = true;
    group.add(basin);

    var basinRim = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.12, 10, 32), matGold);
    basinRim.rotation.x = Math.PI/2;
    basinRim.position.y = 0.7;
    group.add(basinRim);

    var water = new THREE.Mesh(
      new THREE.CircleGeometry(2.95, 32),
      new THREE.MeshPhysicalMaterial({ color:0x8fd4e0, transparent:true, opacity:0.75, roughness:0.1, transmission:0.4, emissive:0x2f7a88, emissiveIntensity:0.25 })
    );
    water.rotation.x = -Math.PI/2;
    water.position.y = 0.62;
    group.add(water);

    var pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 1.0, 20), matMarblePedestal);
    pedestal.position.y = 1.2;
    pedestal.castShadow = true; pedestal.receiveShadow = true;
    group.add(pedestal);

    var angel = buildAngelStatue();
    angel.rotation.y = Math.PI;
    angel.position.y = 1.7;
    group.add(angel);
    angelStatue = angel;

    return group;
  }

  function buildCloudCluster3D(){
    var group = new THREE.Group();
    var cloudMat = new THREE.MeshStandardMaterial({
      color:0xffffff, roughness:0.9, metalness:0, transparent:true, opacity:0.85,
      emissive:0xffffff, emissiveIntensity:0.08
    });
    for (var i=0; i<8; i++){
      var r = 0.7 + Math.random()*1.1;
      var puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      puff.position.set((Math.random()-0.5)*3.2, (Math.random()-0.5)*0.7, (Math.random()-0.5)*1.6);
      puff.scale.set(1, 0.62 + Math.random()*0.15, 0.85 + Math.random()*0.2);
      group.add(puff);
    }
    return group;
  }

  function buildUpperChamber(chamberRadius, chamberY){
    var group = new THREE.Group();
    var floor = buildFloor(chamberRadius, 0, matMarbleFloor);
    group.add(floor);

    var cloudRingCount = 36;
    var cloudTex = makeCloudTexture();
    for (var c=0; c<cloudRingCount; c++){
      var cAngle = (c/cloudRingCount)*Math.PI*2;
      var cRadius = chamberRadius*0.95 + (Math.random()-0.5)*3.0;
      var cMat = new THREE.SpriteMaterial({ map: cloudTex, transparent:true, opacity:0.55+Math.random()*0.35, depthWrite:false });
      var cloudSprite = new THREE.Sprite(cMat);
      var cScale = 8 + Math.random()*6;
      cloudSprite.scale.set(cScale, cScale*0.62, 1);
      cloudSprite.position.set(Math.cos(cAngle)*cRadius, 0.8 + Math.random()*1.8, Math.sin(cAngle)*cRadius);
      group.add(cloudSprite);
      driftingClouds.push({ sprite: cloudSprite, angle: cAngle, radius: cRadius, height: cloudSprite.position.y, speed: 0.015 + Math.random()*0.02, bobOffset: Math.random()*Math.PI*2 });
    }

    var cloud3DCount = 14;
    for (var v=0; v<cloud3DCount; v++){
      var cluster = buildCloudCluster3D();
      var vScale = 1.2 + Math.random()*0.8;
      cluster.scale.set(vScale, vScale, vScale);
      var vAngle = (v/cloud3DCount)*Math.PI*2 + Math.random()*0.35;
      var vRadius = chamberRadius*0.3 + Math.random()*chamberRadius*0.55;
      var vHeight = 9 + Math.random()*3.2;
      cluster.position.set(Math.cos(vAngle)*vRadius, vHeight, Math.sin(vAngle)*vRadius);
      group.add(cluster);
      volumetricClouds.push({ group: cluster, angle: vAngle, radius: vRadius, height: vHeight, speed: 0.012 + Math.random()*0.018, bobOffset: Math.random()*Math.PI*2 });
    }

    var noteGlyphs = ['\\u266A', '\\u266B', '\\u266C', '\\u2669'];
    var noteTextures = noteGlyphs.map(function(g){ return makeMusicNoteTexture(g); });
    var noteCount = 80;
    var noteRadius = chamberRadius * 0.78;
    for (var n=0; n<noteCount; n++){
      var noteTex = noteTextures[n % noteTextures.length];
      var note = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent:true, depthWrite:false }));
      var nScale = 0.7 + Math.random()*0.4;
      note.scale.set(nScale, nScale, 1);
      var nAngle = (n/noteCount)*Math.PI*2;
      var nHeight = 3 + Math.sin(n*1.3)*2.2;
      note.position.set(Math.cos(nAngle)*noteRadius, nHeight, Math.sin(nAngle)*noteRadius);
      group.add(note);
      circlingNotes.push({ sprite: note, angle: nAngle, radius: noteRadius, height: nHeight, speed: 0.12, bobOffset: n*0.3 });
    }

    group.position.set(0, chamberY, 0);
    return group;
  }

  function buildWaterCascade(topY, bottomY, topRadius, bottomRadius){
    var span = topY - bottomY;
    var cascade = new THREE.Mesh(
      new THREE.CylinderGeometry(topRadius, bottomRadius, span, 32, 8, true),
      new THREE.MeshPhysicalMaterial({
        color:0xbfe9f2, transparent:true, opacity:0.28, roughness:0.05,
        metalness:0, transmission:0.7, emissive:0x8fd4e0, emissiveIntensity:0.2, side:THREE.DoubleSide
      })
    );
    cascade.position.y = bottomY + span/2;
    return cascade;
  }

  function buildParticles(){
    var count = 260;
    var geo = new THREE.BufferGeometry();
    var positions = new Float32Array(count*3);
    for (var i=0;i<count;i++){
      positions[i*3] = (Math.random()-0.5)*90;
      positions[i*3+1] = Math.random()*14 + 0.5;
      positions[i*3+2] = (Math.random()-0.5)*90;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions,3));
    var points = new THREE.Points(geo, new THREE.PointsMaterial({ color:0xffe6a8, size:0.05, transparent:true, opacity:0.55 }));
    scene.add(points);
  }

  // ---------- Navigation & Camera ----------
  function goToRoom(key){
    if (!rooms[key]) return;
    currentRoom = key;
    document.querySelectorAll('.navBtn').forEach(function(b){
      b.classList.toggle('active', b.getAttribute('data-room') === key);
    });
    var labelMap = {
      center: 'Central Rotunda',
      north: 'Hall of the Torah & Prophets',
      east: 'Hall of the Gospels',
      south: 'Hall of the Epistles',
      west: 'Hall of the Psalms & Wisdom',
      upper: 'Upper Chamber of Hymns'
    };
    var labelEl = document.getElementById('roomLabel');
    if (labelEl) labelEl.textContent = 'Room: ' + (labelMap[key] || key);

    var verseEl = document.getElementById('verse');
    if (verseEl && rooms[key].verse) {
      verseEl.textContent = rooms[key].verse;
    }

    var target = rooms[key].position.clone().add(new THREE.Vector3(0,4,0));
    cameraTarget.copy(target);

    orbit.targetRadius = key === 'center' ? 20 : (key === 'upper' ? 34 : 12);
    var dir = rooms[key].position.clone();
    dir.y = 0;
    if (dir.length() > 0.01){
      orbit.targetTheta = Math.atan2(dir.x, dir.z) + Math.PI;
    }
    orbit.targetPhi = 1.2;

    var chimeFreqs = { center: 528, north: 432, east: 639, south: 587, west: 741, upper: 852 };
    playEtherealChime(chimeFreqs[key] || 528, 2.0);
  }

  function openManuscriptModal(data){
    var modal = document.getElementById('manuscriptModal');
    if (!modal) return;
    document.getElementById('modalTitle').textContent = data.title || 'Sacred Codex Inspection';
    document.getElementById('modalRubric').textContent = data.rubric || 'Archivum Apostolicum • Sacred Scribe Roll';
    document.getElementById('modalLatin').textContent = data.latin || '“In principio erat Verbum…”';
    document.getElementById('modalEnglish').textContent = data.english || '“The Word of God stands eternal across all generations.”';
    modal.classList.add('open');
    playEtherealChime(639, 1.4);
  }

  // ---------- Interaction Handlers ----------
  function onDown(e){ isDragging = true; lastX = e.clientX; lastY = e.clientY; }
  function onUp(){ isDragging = false; }
  function onMove(e){
    if (!isDragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    orbit.targetTheta -= dx * 0.006;
    orbit.targetPhi -= dy * 0.006;
    orbit.targetPhi = Math.max(0.2, Math.min(1.5, orbit.targetPhi));
  }

  function onTouchStart(e){
    if (e.touches.length === 1){
      isDragging = true;
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
    } else if (e.touches.length === 2){
      isDragging = false;
      var dx = e.touches[0].clientX - e.touches[1].clientX;
      var dy = e.touches[0].clientY - e.touches[1].clientY;
      touchStartDist = Math.sqrt(dx*dx + dy*dy);
    }
  }

  function onTouchMove(e){
    if (e.touches.length === 1 && isDragging){
      var dx = e.touches[0].clientX - lastX, dy = e.touches[0].clientY - lastY;
      lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
      orbit.targetTheta -= dx * 0.006;
      orbit.targetPhi -= dy * 0.006;
      orbit.targetPhi = Math.max(0.2, Math.min(1.5, orbit.targetPhi));
    } else if (e.touches.length === 2 && touchStartDist > 0){
      var tdx = e.touches[0].clientX - e.touches[1].clientX;
      var tdy = e.touches[0].clientY - e.touches[1].clientY;
      var dist = Math.sqrt(tdx*tdx + tdy*tdy);
      var delta = touchStartDist - dist;
      orbit.targetRadius += delta * 0.04;
      orbit.targetRadius = Math.max(5, Math.min(45, orbit.targetRadius));
      touchStartDist = dist;
    }
  }

  function onTouchEnd(){
    isDragging = false;
    touchStartDist = 0;
  }

  function onWheel(e){
    e.preventDefault();
    orbit.targetRadius += e.deltaY * 0.02;
    orbit.targetRadius = Math.max(5, Math.min(45, orbit.targetRadius));
  }

  function onClick(e){
    mouse.x = (e.clientX/window.innerWidth)*2-1;
    mouse.y = -(e.clientY/window.innerHeight)*2+1;
    raycaster.setFromCamera(mouse, camera);

    var hits = raycaster.intersectObjects(portalMeshes);
    if (hits.length && hits[0].object.userData.targetRoom){
      goToRoom(hits[0].object.userData.targetRoom);
      return;
    }

    var lecternHits = raycaster.intersectObjects(lecternMeshes);
    if (lecternHits.length && lecternHits[0].object.userData.bookData){
      openManuscriptModal(lecternHits[0].object.userData.bookData);
    }
  }

  function onResize(){
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function onKeyDown(e){
    var keyMap = { '1':'center', '2':'north', '3':'east', '4':'south', '5':'west', '6':'upper' };
    if (keyMap[e.key]) {
      goToRoom(keyMap[e.key]);
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') orbit.targetTheta += 0.08;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') orbit.targetTheta -= 0.08;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') orbit.targetPhi = Math.max(0.2, orbit.targetPhi - 0.05);
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') orbit.targetPhi = Math.min(1.5, orbit.targetPhi + 0.05);
    if (e.key === 'm' || e.key === 'M') {
      audioEnabled = !audioEnabled;
      var btn = document.getElementById('audioToggleBtn');
      if (btn) btn.textContent = audioEnabled ? '🔔 Audio: On' : '🔕 Audio: Off';
    }
    if (e.key === 'Escape') {
      var modal = document.getElementById('manuscriptModal');
      if (modal) modal.classList.remove('open');
    }
  }

  // ---------- Init & Render Loop ----------
  function init(){
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x080503);
    scene.fog = new THREE.FogExp2(0x080503, 0.015);

    camera = new THREE.PerspectiveCamera(55, window.innerWidth/window.innerHeight, 0.1, 500);
    camera.position.set(0, 8, 24);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    holder.appendChild(renderer.domElement);

    clock = new THREE.Clock();
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    var ambLight = new THREE.AmbientLight(0xffecd1, 0.35);
    scene.add(ambLight);

    buildWorld();

    document.querySelectorAll('.navBtn').forEach(function(btn){
      btn.addEventListener('click', function(){
        goToRoom(this.getAttribute('data-room'));
      });
    });

    var audioBtn = document.getElementById('audioToggleBtn');
    if (audioBtn){
      audioBtn.addEventListener('click', function(){
        audioEnabled = !audioEnabled;
        audioBtn.textContent = audioEnabled ? '🔔 Audio: On' : '🔕 Audio: Off';
        if (audioEnabled) playEtherealChime(528, 1.2);
      });
    }

    var fsBtn = document.getElementById('fullscreenBtn');
    if (fsBtn){
      fsBtn.addEventListener('click', function(){
        if (!document.fullscreenElement){
          document.documentElement.requestFullscreen().catch(function(){});
          fsBtn.textContent = '✕ Exit FS';
        } else {
          document.exitFullscreen().catch(function(){});
          fsBtn.textContent = '⛶ Fullscreen';
        }
      });
    }

    var closeBtn = document.getElementById('closeManuscriptModalBtn');
    if (closeBtn){
      closeBtn.addEventListener('click', function(){
        document.getElementById('manuscriptModal').classList.remove('open');
      });
    }

    holder.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('mousemove', onMove);
    holder.addEventListener('wheel', onWheel, { passive:false });
    holder.addEventListener('touchstart', onTouchStart, { passive:false });
    window.addEventListener('touchmove', onTouchMove, { passive:false });
    window.addEventListener('touchend', onTouchEnd);
    holder.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);

    var loadEl = document.getElementById('loading');
    if (loadEl){
      loadEl.style.opacity = '0';
      setTimeout(function(){ loadEl.style.display = 'none'; }, 600);
    }

    animate();
  }

  function animate(){
    requestAnimationFrame(animate);
    var dt = Math.min(clock.getDelta(), 0.05);

    orbit.theta += (orbit.targetTheta - orbit.theta) * 0.06;
    orbit.phi += (orbit.targetPhi - orbit.phi) * 0.06;
    orbit.radius += (orbit.targetRadius - orbit.radius) * 0.06;

    var target = rooms[currentRoom] ? rooms[currentRoom].position.clone().add(new THREE.Vector3(0,3.2,0)) : new THREE.Vector3(0,3.2,0);

    var sinPhi = Math.sin(orbit.phi);
    var x = target.x + orbit.radius * sinPhi * Math.sin(orbit.theta);
    var y = target.y + orbit.radius * Math.cos(orbit.phi);
    var z = target.z + orbit.radius * sinPhi * Math.cos(orbit.theta);

    camera.position.lerp(new THREE.Vector3(x,y,z), 1);
    camera.lookAt(target);

    var t = clock.elapsedTime;
    portalMeshes.forEach(function(p,i){
      p.material.opacity = 0.65 + 0.25*Math.sin(t*1.5 + i);
      p.scale.setScalar(1 + 0.02*Math.sin(t*1.5+i));
    });

    koiFish.forEach(function(k){
      k.angle += k.speed * dt;
      var kx = Math.cos(k.angle) * k.radius;
      var kz = Math.sin(k.angle) * k.radius;
      var swimPhase = t * 3.2 + k.bobOffset;

      k.group.position.set(kx, 0.15 + Math.sin(swimPhase*0.5)*0.045, kz);
      k.group.rotation.y = -k.angle - Math.PI/2 + Math.sin(swimPhase)*0.06;

      if (k.tailPivot){
        k.tailPivot.rotation.y = Math.sin(swimPhase - 1.1) * 0.42;
      }
    });

    driftingClouds.forEach(function(cl){
      cl.angle += cl.speed * dt;
      var cx = Math.cos(cl.angle) * cl.radius;
      var cz = Math.sin(cl.angle) * cl.radius;
      var cy = cl.height + Math.sin(t*0.3 + cl.bobOffset) * 0.4;
      cl.sprite.position.set(cx, cy, cz);
    });

    volumetricClouds.forEach(function(vc){
      vc.angle += vc.speed * dt;
      var vx = Math.cos(vc.angle) * vc.radius;
      var vz = Math.sin(vc.angle) * vc.radius;
      var vy = vc.height + Math.sin(t*0.25 + vc.bobOffset) * 0.35;
      vc.group.position.set(vx, vy, vz);
      vc.group.rotation.y += 0.05 * dt;
    });

    circlingNotes.forEach(function(nt){
      nt.angle += nt.speed * dt;
      var nx = Math.cos(nt.angle) * nt.radius;
      var nz = Math.sin(nt.angle) * nt.radius;
      var ny = nt.height + Math.sin(t*1.4 + nt.bobOffset) * 0.35;
      nt.sprite.position.set(nx, ny, nz);
      nt.sprite.material.rotation = Math.sin(t*0.8 + nt.bobOffset) * 0.3;
    });

    if (angelStatue){
      angelStatue.rotation.y = Math.PI - 0.12 * t;
    }

    renderer.render(scene, camera);
  }

  init();
})();
</script>
</body>
</html>`;

export const STANDALONE_ASHWORTH_ROTUNDA_HTML_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <title>Ashworth Memorial Library & Rotunda</title>
  <style>
    :root { --ink:#1a1410; --walnut:#2c2118; --parchment:#e8dcc8; --brass:#c4a46a; --muted:#9a8d7a; }
    html, body { margin:0; height:100%; background:var(--ink); color:var(--parchment); font-family: Georgia, "Times New Roman", serif; overflow:hidden; touch-action:none; }
    canvas { display:block; width:100%; height:100%; }
    #ui { position:fixed; inset:0; pointer-events:none; z-index:10; }
    #blocker { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(22,17,14,.72); pointer-events:auto; }
    #panel { width:min(34rem, calc(100% - 2rem)); background:#2c2118; border:1px solid #3a3028; border-radius:16px; padding:2rem 1.75rem; box-shadow: 0 20px 50px rgba(0,0,0,0.8); }
    h1 { font-size:clamp(2rem, 5vw, 3rem); font-weight:600; margin:0.35rem 0 0; letter-spacing:-0.03em; line-height:1.1; color:#fef08a; }
    .kicker { color:var(--brass); letter-spacing:.22em; text-transform:uppercase; font-size:.72rem; }
    p { color:#cbbfa8; line-height:1.5; }
    button { font:inherit; cursor:pointer; }
    .row { display:flex; gap:.5rem; flex-wrap:wrap; margin-top:1.1rem; }
    .primary { flex:1; min-height:48px; background:var(--parchment); color:var(--ink); border:0; border-radius:8px; font-weight:600; padding:0 1rem; transition: background .2s ease; }
    .primary:hover { background:#fff; }
    .ghost { flex:1; min-height:48px; background:transparent; color:var(--parchment); border:1px solid #c4a46a80; border-radius:8px; padding:0 1rem; }
    #hud { position:absolute; left:1rem; top:1rem; background:rgba(22,17,14,.78); border:1px solid #3a3028; border-radius:12px; padding:.7rem 1rem; backdrop-filter: blur(8px); }
    #hud b { display:block; font-size:1.15rem; color:#fef08a; }
    #hud i { color:var(--brass); font-size:.85rem; }
    #cross { position:absolute; left:50%; top:50%; width:10px; height:10px; margin:-5px 0 0 -5px; border:1px solid rgba(232,220,200,.75); border-radius:50%; }
    #plaque { position:absolute; left:50%; bottom:5.5rem; transform:translateX(-50%); width:min(28rem, calc(100% - 2rem)); background:rgba(22,17,14,.92); border:1px solid #c4a46a99; border-radius:12px; padding:1rem 1.2rem; text-align:center; display:none; box-shadow: 0 10px 30px rgba(0,0,0,0.8); }
    #stick { display:none; position:absolute; left:1.25rem; bottom:1.5rem; width:7rem; height:7rem; border-radius:50%; border:1px solid rgba(232,220,200,.25); background:rgba(44,33,24,.5); pointer-events:auto; }
    #knob { position:absolute; left:50%; top:50%; width:3rem; height:3rem; margin:-1.5rem 0 0 -1.5rem; border-radius:50%; background:rgba(232,220,200,.8); }
    @media (pointer:coarse) { #stick { display:block; } }
  </style>
</head>
<body>
  <div id="ui">
    <div id="blocker">
      <div id="panel">
        <div class="kicker">Est. 1894 • Victorian Rotunda</div>
        <h1>Ashworth Memorial Library</h1>
        <p>Four rooms of a working Victorian library — marble atrium & rotunda, west stacks, east reading hall, and special collections. Click to look. WASD to walk.</p>
        <div class="row">
          <button class="primary" id="enter">Enter the library</button>
        </div>
        <p style="font-size:.9rem;margin:.8rem 0 0">Shift to hurry. Esc to pause. On a phone, use the left stick and drag to look.</p>
      </div>
    </div>
    <div id="hud" style="display:none"><b id="roomName">Grand Atrium</b><i id="roomLatin">Atrium Magnum</i></div>
    <div id="cross" style="display:none"></div>
    <div id="plaque"><b id="pTitle"></b><div id="pBody" style="color:#cbbfa8;margin-top:.35rem;font-size:.92rem"></div></div>
    <div id="stick"><div id="knob"></div></div>
  </div>
  <script type="module">
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js";
import { VRButton } from "https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/webxr/VRButton.js";
import { RoomEnvironment } from "https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/environments/RoomEnvironment.js";

const $ = (id) => document.getElementById(id);
const blocker = $("blocker");
const enterBtn = $("enter");
const hud = $("hud");
const cross = $("cross");
const plaque = $("plaque");
const stickEl = $("stick");
const knob = $("knob");

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function range(rng,a,b){return a+rng()*(b-a)}
function canvasTex(w,h,draw,rx=1,ry=1){
  const c=document.createElement("canvas"); c.width=w; c.height=h;
  const ctx=c.getContext("2d"); draw(ctx,w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); t.anisotropy=8; return t;
}
function wood(seed,base="#6b4a2e"){
  const rng=mulberry32(seed);
  return canvasTex(256,256,(ctx,w,h)=>{
    ctx.fillStyle=base; ctx.fillRect(0,0,w,h);
    for(let i=0;i<50;i++){ const x=rng()*w; ctx.strokeStyle=\`rgba(20,10,4,\${0.06+rng()*0.12})\`; ctx.lineWidth=1+rng()*3; ctx.beginPath(); ctx.moveTo(x,0); for(let y=0;y<=h;y+=8) ctx.lineTo(x+Math.sin(y*0.05+i)*8,y); ctx.stroke(); }
  },4,4);
}
function parquet(){
  const rng=mulberry32(42);
  return canvasTex(256,256,(ctx,w,h)=>{
    const tones=["#7a5233","#6b4529","#8a5a38","#5c3a24"];
    for(let y=0;y<h;y+=16){ const off=(Math.floor(y/16)%2)*32; for(let x=-32;x<w;x+=64){ ctx.fillStyle=tones[Math.floor(rng()*tones.length)]; ctx.fillRect(x+off,y,63,15); } }
  },8,8);
}
function marble(){
  const rng=mulberry32(9);
  return canvasTex(256,256,(ctx,w,h)=>{
    ctx.fillStyle="#d8d0c4"; ctx.fillRect(0,0,w,h);
    for(let i=0;i<12;i++){ ctx.strokeStyle=\`rgba(90,80,70,\${0.15+rng()*0.2})\`; ctx.beginPath(); let x=rng()*w,y=0; ctx.moveTo(x,y); while(y<h){ x+=Math.sin(y*0.03+i)*8; y+=8; ctx.lineTo(x,y);} ctx.stroke(); }
  },2,2);
}
function plaster(){ return canvasTex(128,128,(ctx,w,h)=>{ ctx.fillStyle="#cbb79a"; ctx.fillRect(0,0,w,h); },3,3); }
function leather(){ const rng=mulberry32(11); return canvasTex(128,128,(ctx,w,h)=>{ ctx.fillStyle="#3b2216"; ctx.fillRect(0,0,w,h); for(let i=0;i<200;i++){ ctx.fillStyle=\`rgba(0,0,0,\${0.05+rng()*0.08})\`; ctx.fillRect(rng()*w,rng()*h,2,2);} },2,2); }
function rug(){ return canvasTex(256,256,(ctx,w,h)=>{ ctx.fillStyle="#4a1e1a"; ctx.fillRect(0,0,w,h); ctx.strokeStyle="#c4a46a"; ctx.lineWidth=10; ctx.strokeRect(12,12,w-24,h-24); ctx.fillStyle="#1e3d32"; ctx.beginPath(); ctx.moveTo(w/2,50); ctx.lineTo(w-50,h/2); ctx.lineTo(w/2,h-50); ctx.lineTo(50,h/2); ctx.closePath(); ctx.fill(); }); }
function spines(){
  const rng=mulberry32(77); const cols=["#6b2d2d","#8b3a2a","#2c4a3e","#1e3a5f","#3d2b1f","#5c4a2a","#4a1c2c","#2b2b2b","#6a5a3a"];
  return canvasTex(256,256,(ctx,w,h)=>{
    for(let r=0;r<8;r++) for(let c=0;c<8;c++){ const x=c*(w/8), y=r*(h/8); ctx.fillStyle=cols[Math.floor(rng()*cols.length)]; ctx.fillRect(x,y,w/8-1,h/8); ctx.fillStyle="#c4a46a"; ctx.fillRect(x+3,y+6,w/8-8,2); }
  });
}
function signTex(title, sub){
  return canvasTex(512,160,(ctx,w,h)=>{
    ctx.fillStyle="#2c2118"; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="#c4a46a"; ctx.lineWidth=8; ctx.strokeRect(8,8,w-16,h-16);
    ctx.fillStyle="#e8dcc8"; ctx.font="600 40px Georgia"; ctx.textAlign="center"; ctx.fillText(title,w/2,78);
    ctx.fillStyle="#c4a46a"; ctx.font="italic 20px Georgia"; ctx.fillText(sub,w/2,118);
  });
}
function windowView(){
  return canvasTex(128,256,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h); g.addColorStop(0,"#9eb4c8"); g.addColorStop(1,"#6a7a58"); ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
  });
}

const renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:"high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
document.body.prepend(renderer.domElement);
try { const vr = VRButton.createButton(renderer); vr.style.position="fixed"; vr.style.bottom="18px"; vr.style.right="18px"; vr.style.left="auto"; document.body.appendChild(vr); } catch(e) {}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0a08);
scene.fog = new THREE.Fog(0x1a1410, 16, 42);
const camera = new THREE.PerspectiveCamera(72, innerWidth/innerHeight, 0.08, 80);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

const colliders = [];
const interactables = [];
function aabb(x,y,z,sx,sy,sz){ return {minX:x-sx/2,maxX:x+sx/2,minY:y-sy/2,maxY:y+sy/2,minZ:z-sz/2,maxZ:z+sz/2}; }

const woodMap=wood(1), darkMap=wood(2,"#4a2e1c"), floorMap=parquet(), marbleMap=marble(), plasterMap=plaster(), leatherMap=leather(), rugMap=rug(), spineMap=spines(), winMap=windowView();
const matWood=new THREE.MeshStandardMaterial({map:woodMap, roughness:.72, metalness:.04});
const matDark=new THREE.MeshStandardMaterial({map:darkMap, roughness:.7, metalness:.04});
const matFloor=new THREE.MeshStandardMaterial({map:floorMap, roughness:.45});
const matMarble=new THREE.MeshStandardMaterial({map:marbleMap, roughness:.28, metalness:.08});
const matPlaster=new THREE.MeshStandardMaterial({map:plasterMap, roughness:.9});
const matLeather=new THREE.MeshStandardMaterial({map:leatherMap, roughness:.8});
const matRug=new THREE.MeshStandardMaterial({map:rugMap, roughness:.95});
const matBook=new THREE.MeshLambertMaterial();
const matBrass=new THREE.MeshStandardMaterial({color:0xc4a46a, metalness:.85, roughness:.35});
const matGreen=new THREE.MeshStandardMaterial({color:0x1e3d32, roughness:.35, transparent:true, opacity:.72, emissive:0x0a2018, emissiveIntensity:.4});
const matGlow=new THREE.MeshStandardMaterial({color:0xffe6b0, emissive:0xffcc77, emissiveIntensity:2.2});
const matFire=new THREE.MeshStandardMaterial({color:0xff6a20, emissive:0xff4a10, emissiveIntensity:3});
const matGlass=new THREE.MeshStandardMaterial({color:0x88aacc, transparent:true, opacity:.18, roughness:.05});
const matPaper=new THREE.MeshStandardMaterial({color:0xe8dcc8, roughness:.9});
const matWin=new THREE.MeshStandardMaterial({map:winMap, emissive:0x8899aa, emissiveIntensity:.35});
const matCeil=new THREE.MeshStandardMaterial({color:0xbba78a, roughness:.88});

const box=new THREE.BoxGeometry(1,1,1);
const sph=new THREE.SphereGeometry(1,18,14);
const cyl=new THREE.CylinderGeometry(1,1,1,14);
const torus=new THREE.TorusGeometry(1,.12,8,20);

function add(geo,mat,x,y,z,sx,sy,sz,collide=false){
  const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow=true; m.receiveShadow=true; scene.add(m);
  if(collide) colliders.push(aabb(x,y,z,Math.abs(sx),Math.abs(sy),Math.abs(sz)));
  return m;
}
const doorW=3.05, doorH=3.55, thick=.5;
function wallZ(z,x0,x1,h,doorX){
  const y=h/2;
  if(doorX==null){ add(box,matPlaster,(x0+x1)/2,y,z,x1-x0,h,thick,true); return; }
  const half=doorW/2, lw=doorX-half-x0, rw=x1-(doorX+half);
  if(lw>0.15) add(box,matPlaster,x0+lw/2,y,z,lw,h,thick,true);
  if(rw>0.15) add(box,matPlaster,x1-rw/2,y,z,rw,h,thick,true);
  add(box,matPlaster,doorX,doorH+(h-doorH)/2,z,doorW,h-doorH,thick,true);
  add(box,matDark,doorX-half,doorH/2,z,.16,doorH,.58,true);
  add(box,matDark,doorX+half,doorH/2,z,.16,doorH,.58,true);
}
function wallX(x,z0,z1,h,doorZ){
  const y=h/2;
  if(doorZ==null){ add(box,matPlaster,x,y,(z0+z1)/2,thick,h,z1-z0,true); return; }
  const half=doorW/2, aw=doorZ-half-z0, bw=z1-(doorZ+half);
  if(aw>0.15) add(box,matPlaster,x,y,z0+aw/2,thick,h,aw,true);
  if(bw>0.15) add(box,matPlaster,x,y,z1-bw/2,thick,h,bw,true);
  add(box,matPlaster,x,doorH+(h-doorH)/2,doorZ,thick,h-doorH,doorW,true);
  add(box,matDark,x,doorH/2,doorZ-half,.58,doorH,.16,true);
  add(box,matDark,x,doorH/2,doorZ+half,.58,doorH,.16,true);
}

add(box,matMarble,0,-.08,0,16.6,.16,16.6);
add(box,matFloor,-17.2,-.08,0,18.4,.16,16.6);
add(box,matFloor,17.2,-.08,0,18.4,.16,16.6);
add(box,matFloor,0,-.08,-16.2,16.6,.16,16.4);
add(box,matCeil,0,7.55,0,16.6,.18,16.6);
add(box,matCeil,-17.2,5.35,0,18.4,.18,16.6);
add(box,matCeil,17.2,5.35,0,18.4,.18,16.6);
add(box,matCeil,0,5.35,-16.2,16.6,.18,16.4);
for(let i=-2;i<=2;i++){ add(box,matDark,i*3.1,7.32,0,.26,.32,16.4); add(box,matDark,0,7.32,i*3.1,16.4,.32,.26); }

wallZ(8.05,-8.3,8.3,7.5,null);
wallZ(-8.05,-8.3,8.3,7.5,0);
wallX(-8.05,-8.3,8.3,7.5,0);
wallX(8.05,-8.3,8.3,7.5,0);
wallX(-26.2,-8.3,8.3,5.25,null);
wallZ(8.05,-26.4,-8.05,5.25,null);
wallZ(-8.05,-26.4,-8.05,5.25,null);
wallX(26.2,-8.3,8.3,5.25,null);
wallZ(8.05,8.05,26.4,5.25,null);
wallZ(-8.05,8.05,26.4,5.25,null);
wallZ(-24.2,-8.3,8.3,5.25,null);
wallX(-8.05,-24.4,-8.05,5.25,null);
wallX(8.05,-24.4,-8.05,5.25,null);

function windowAt(x,y,z,w,h,axis){
  add(box,matWin,x,y,z, axis==="x"?0.08:w, h, axis==="z"?0.08:w);
  add(box,matDark,x,y,z, axis==="x"?0.12:w+0.16, h+0.16, axis==="z"?0.12:w+0.16);
}
windowAt(26.05,2.6,-4.2,1.6,3.2,"x"); windowAt(26.05,2.6,0,1.6,3.2,"x"); windowAt(26.05,2.6,4.2,1.6,3.2,"x");
windowAt(-26.05,3.4,-3,1.3,1.4,"x"); windowAt(-26.05,3.4,3,1.3,1.4,"x");
windowAt(-4.2,2.6,-24.05,1.6,2.8,"z"); windowAt(4.2,2.6,-24.05,1.6,2.8,"z");
windowAt(-3.5,4.6,8.05,1.8,1.6,"z"); windowAt(3.5,4.6,8.05,1.8,1.6,"z");

function addSign(x,y,z,title,sub,rotY){
  const m=add(box,new THREE.MeshStandardMaterial({map:signTex(title,sub), roughness:.7}),x,y,z,2.4,.7,.08);
  m.rotation.y=rotY;
}
addSign(0,4.05,-7.55,"SPECIAL COLLECTIONS","Codices Rari",0);
addSign(-7.55,4.05,0,"WEST STACKS","000 — 900",Math.PI/2);
addSign(7.55,4.05,0,"READING HALL","Silentium",-Math.PI/2);
addSign(0,3.2,7.55,"ASHWORTH MEMORIAL","Est. 1894",Math.PI);

for(const [cx,cz] of [[-4.2,-4.2],[4.2,-4.2],[-4.2,4.2],[4.2,4.2]]){
  add(cyl,matMarble,cx,3.4,cz,.32,6.8,.32,true);
  add(box,matMarble,cx,.18,cz,.9,.36,.9,true);
}
add(torus,matBrass,0,6.55,0,1.35,1.35,1.35);
add(cyl,matBrass,0,7.1,0,.04,1.1,.04);
for(let i=0;i<8;i++){ const a=i/8*Math.PI*2, lx=Math.cos(a)*1.35, lz=Math.sin(a)*1.35; add(cyl,matBrass,lx,6.25,lz,.02,.5,.02); add(sph,matGlow,lx,5.95,lz,.08,.1,.08); }
const chand=new THREE.PointLight(0xffd7a0,28,22,2); chand.position.set(0,5.9,0); chand.castShadow=true; chand.shadow.mapSize.set(1024,1024); scene.add(chand);

add(box,matRug,0,.02,.4,7.2,.03,7.2);
add(box,matDark,0,.55,5.4,4.4,1.1,1.15,true);
add(box,matWood,0,1.12,5.4,4.6,.08,1.3,true);
interactables.push({x:0,y:1.2,z:5.2,r:2.2,title:"Circulation Desk",body:"Ashworth Memorial Library — founded 1894. Walk the four rooms. Return nothing; take only silence."});
add(box,matWood,-5.6,.7,5.5,1.4,1.4,.7,true);
interactables.push({x:-5.6,y:1,z:5.5,r:1.6,title:"Card Catalog",body:"A–Z drawers in oak. The last card filed was 12 March 1978: Zoology, comparative."});

function lamp(x,y,z){ add(cyl,matBrass,x,y+.04,z,.12,.08,.12); add(cyl,matBrass,x,y+.22,z,.025,.36,.025); add(cyl,matGreen,x,y+.48,z,.18,.16,.18); add(sph,matGlow,x,y+.42,z,.05,.05,.05); }
function chair(x,z,rot){
  add(box,matLeather,x,.48,z,.52,.08,.52,true);
  const b=add(box,matLeather,x,.92,z,.52,.8,.08); b.rotation.y=rot;
  b.position.set(x-Math.sin(rot)*0.22,.92,z-Math.cos(rot)*0.22);
}
function table(x,z,w,d){
  add(box,matDark,x,.74,z,w,.07,d,true);
  for(const [lx,lz] of [[-w/2+.12,-d/2+.12],[w/2-.12,-d/2+.12],[-w/2+.12,d/2-.12],[w/2-.12,d/2-.12]]) add(cyl,matDark,x+lx,.37,z+lz,.05,.74,.05);
}

const rng=mulberry32(1894);
const dummy=new THREE.Object3D();
const bookCol=new THREE.Color();
const COLS=[0x6b2d2d,0x8b3a2a,0x2c4a3e,0x1e3a5f,0x3d2b1f,0x5c4a2a,0x4a1c2c,0x2b2b2b,0x6a5a3a,0x3a4a5c];
const MAX=3800;
const books=new THREE.InstancedMesh(box, matBook, MAX);
books.castShadow=true; books.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
let bc=0;
function addBook(x,y,z,rotY,bw,bh,bd){
  if(bc>=MAX) return;
  dummy.position.set(x,y+bh/2,z); dummy.rotation.set(0,rotY,0); dummy.scale.set(bw,bh,bd); dummy.updateMatrix();
  books.setMatrixAt(bc, dummy.matrix);
  bookCol.setHex(COLS[Math.floor(rng()*COLS.length)]);
  books.setColorAt(bc, bookCol);
  bc++;
}
function fillShelf(x,y,z,len,rotY){
  let cur=-len/2+.04, end=len/2-.04;
  while(cur<end && bc<MAX){
    const bw=range(rng,.04,.09), bh=range(rng,.22,.34);
    if(cur+bw>end) break;
    addBook(x+Math.cos(rotY)*cur, y, z+Math.sin(rotY)*cur, rotY, bw, bh, .2);
    cur+=bw+.006;
  }
}
function rangeStacks(x,z0,z1){
  const z=(z0+z1)/2, len=z1-z0, h=2.55;
  add(box,matWood,x,h/2,z,.72,h,len,true);
  for(let s=0;s<6;s++){ const y=.1+s*((h-.18)/6); fillShelf(x-.2,y,z,len-.2,Math.PI/2); fillShelf(x+.2,y,z,len-.2,Math.PI/2); }
}
function caseAlong(x,z,len,rotY){
  const depth=.38, h=2.55;
  const sx=Math.abs(Math.sin(rotY))>0.5?depth:len;
  const sz=Math.abs(Math.cos(rotY))>0.5?depth:len;
  add(box,matWood,x,h/2,z,sx,h,sz,true);
  const nx=-Math.sin(rotY), nz=Math.cos(rotY);
  for(let s=0;s<6;s++) fillShelf(x+nx*.08, .12+s*((h-.2)/6), z+nz*.08, len-.12, rotY);
}
[-23.6,-20.4,-17.2,-14,-10.8].forEach(x=>rangeStacks(x,-6.4,6.4));
interactables.push({x:-17,y:1.4,z:0,r:3,title:"West Book Stacks",body:"Oak ranges hold the circulating collection. Aisles run north–south."});

add(box,matRug,17,.02,0,14,.025,10);
[-4.2,0,4.2].forEach(tz=>{
  table(17.2,tz,7.2,1.15); lamp(14.6,.78,tz); lamp(17.2,.78,tz); lamp(19.8,.78,tz);
  chair(15.4,tz-.85,0); chair(17.2,tz-.85,0); chair(19,tz-.85,0);
  chair(15.4,tz+.85,Math.PI); chair(17.2,tz+.85,Math.PI); chair(19,tz+.85,Math.PI);
  add(box,matPaper,16.4,.8,tz,.45,.02,.32);
});
caseAlong(12.2,-6.6,6.5,0); caseAlong(22.2,-6.6,6.5,0);
caseAlong(12.2,6.6,6.5,Math.PI); caseAlong(22.2,6.6,6.5,Math.PI);
interactables.push({x:17,y:1.2,z:0,r:3.5,title:"East Reading Hall",body:"Silence is requested. Green shades burn from opening until dusk."});

add(box,matRug,0,.02,-16,6.5,.03,8);
function vitrine(x,z,title,body){
  add(box,matDark,x,.45,z,1.8,.9,.9,true);
  add(box,matGlass,x,1.15,z,1.7,.55,.8);
  add(box,matBrass,x,1.44,z,1.82,.05,.92);
  add(box,matPaper,x,.95,z,.7,.02,.5);
  interactables.push({x,y:1.1,z,r:1.6,title,body});
}
vitrine(-2.2,-14.2,"Book of Hours, c. 1480","Illuminated vellum. The gold leaf still catches the firelight.");
vitrine(2.2,-14.2,"Ashworth Letters","Correspondence of the founder, bound in morocco, 1861–1894.");
vitrine(0,-18.4,"Celestial Atlas","Hand-colored plates of the southern sky.");
add(cyl,matDark,-5.2,.45,-20.2,.28,.9,.28,true);
add(sph,new THREE.MeshStandardMaterial({color:0x2c4a3e, roughness:.55}),-5.2,1.15,-20.2,.38,.38,.38);
add(box,matMarble,0,1.1,-23.55,2.6,2.2,.7,true);
add(box,matFire,0,.55,-23.15,.9,.5,.2);
const fire=new THREE.PointLight(0xff6a22,10,12,2); fire.position.set(0,.9,-22.4); scene.add(fire);
chair(-1.6,-21.2,.4); chair(1.6,-21.2,-.4);
caseAlong(-6.6,-16,5.5,Math.PI/2); caseAlong(6.6,-16,5.5,-Math.PI/2);
interactables.push({x:0,y:1.2,z:-22.5,r:2.2,title:"Ashworth Hearth",body:"The fire is kept from October to April. No book nearer than four feet."});
caseAlong(-6.6,-5.6,3.2,Math.PI/2); caseAlong(6.6,-5.6,3.2,Math.PI/2);

books.count=bc; books.instanceMatrix.needsUpdate=true; if(books.instanceColor) books.instanceColor.needsUpdate=true; scene.add(books);

const hemi=new THREE.HemisphereLight(0xc8d4e0,0x3a2a1c,.55); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe6c0,.55); sun.position.set(12,18,8); scene.add(sun);
scene.add(new THREE.PointLight(0xc4b090,8,14,2)).position.set(-17,3.4,0);
scene.add(new THREE.PointLight(0xffd9a0,12,16,2)).position.set(17,3.2,0);
scene.add(new THREE.PointLight(0xe8c090,7,12,2)).position.set(0,3,-16);

const n=500, pos=new Float32Array(n*3);
for(let i=0;i<n;i++){ pos[i*3]=range(rng,-26,26); pos[i*3+1]=range(rng,.4,6.5); pos[i*3+2]=range(rng,-24,8); }
const dustG=new THREE.BufferGeometry(); dustG.setAttribute("position", new THREE.BufferAttribute(pos,3));
const dust=new THREE.Points(dustG, new THREE.PointsMaterial({size:.028,color:0xe8dcc8,transparent:true,opacity:.32,depthWrite:false}));
scene.add(dust);

const yawObj=new THREE.Object3D();
const pitchObj=new THREE.Object3D(); pitchObj.position.y=1.62;
yawObj.add(pitchObj); pitchObj.add(camera); camera.position.set(0,0,0);
yawObj.position.set(0,0,4.2); scene.add(yawObj);
let yaw=0, pitch=0, vx=0, vz=0, locked=false;
const keys=new Set();
const stick={x:0,y:0};
const look={x:0,y:0};
const R=.28, H=1.7, WALK=3.15, SPRINT=5.05;

function hits(x,z){
  for(const c of colliders){
    if(H-0.05<c.minY || 0.15>c.maxY) continue;
    if(c.maxY<=0.05) continue;
    if(x+R>c.minX && x-R<c.maxX && z+R>c.minZ && z-R<c.maxZ) return true;
  }
  return false;
}
function roomAt(x,z){
  if(x<-8.2) return ["West Book Stacks","Bibliotheca Occidens"];
  if(x>8.2) return ["East Reading Hall","Aula Lectionis"];
  if(z<-8.2) return ["Special Collections","Codices Rari"];
  return ["Grand Atrium & Rotunda","Atrium Magnum & Rotunda"];
}

addEventListener("keydown", e=>{ keys.add(e.code); if(["KeyW","KeyA","KeyS","KeyD","Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)) e.preventDefault(); });
addEventListener("keyup", e=>keys.delete(e.code));
addEventListener("blur", ()=>keys.clear());
document.addEventListener("mousemove", e=>{ if(document.pointerLockElement===renderer.domElement){ look.x+=e.movementX; look.y+=e.movementY; }});
document.addEventListener("pointerlockchange", ()=>{
  locked = document.pointerLockElement===renderer.domElement;
  blocker.style.display = locked ? "none" : "flex";
  hud.style.display = locked ? "block" : "none";
  cross.style.display = locked ? "block" : "none";
});
enterBtn.addEventListener("click", ()=>{
  const req=renderer.domElement.requestPointerLock.bind(renderer.domElement);
  try{ const p=req({unadjustedMovement:true}); if(p&&p.catch) p.catch(()=>renderer.domElement.requestPointerLock()); }
  catch{ renderer.domElement.requestPointerLock(); }
  unlockAudio();
});
addEventListener("resize", ()=>{ camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });

let lookPid=null, lastX=0, lastY=0;
renderer.domElement.addEventListener("pointerdown", e=>{
  if(matchMedia("(pointer: coarse)").matches){ lookPid=e.pointerId; lastX=e.clientX; lastY=e.clientY; }
});
addEventListener("pointermove", e=>{
  if(lookPid!==e.pointerId) return;
  look.x += (e.clientX-lastX)*1.6; look.y += (e.clientY-lastY)*1.6; lastX=e.clientX; lastY=e.clientY;
});
addEventListener("pointerup", e=>{ if(lookPid===e.pointerId) lookPid=null; });

let spid=null;
stickEl.addEventListener("pointerdown", e=>{ spid=e.pointerId; stickEl.setPointerCapture(e.pointerId); moveStick(e); });
stickEl.addEventListener("pointermove", e=>{ if(spid===e.pointerId) moveStick(e); });
stickEl.addEventListener("pointerup", e=>{ if(spid===e.pointerId){ spid=null; stick.x=0; stick.y=0; knob.style.transform="translate(0,0)"; }});
function moveStick(e){
  const r=stickEl.getBoundingClientRect();
  let x=(e.clientX-(r.left+r.width/2))/(r.width/2);
  let y=(e.clientY-(r.top+r.height/2))/(r.height/2);
  const m=Math.hypot(x,y); if(m>1){ x/=m; y/=m; }
  stick.x=x; stick.y=-y; knob.style.transform=\`translate(\${x*28}px,\${y*28}px)\`;
}

let audioCtx=null;
function unlockAudio(){
  if(!audioCtx){ audioCtx=new (window.AudioContext||window.webkitAudioContext)(); const o=audioCtx.createOscillator(); const g=audioCtx.createGain(); o.type="sine"; o.frequency.value=72; g.gain.value=.04; o.connect(g); g.connect(audioCtx.destination); o.start(); }
  if(audioCtx.state==="suspended") audioCtx.resume();
}

const timer=new THREE.Timer();
let acc=0; const STEP=1/60;
function step(dt){
  yaw -= look.x*0.0022; pitch -= look.y*0.0022; look.x=0; look.y=0;
  const lim=Math.PI/2-0.04; pitch=Math.max(-lim, Math.min(lim, pitch));
  yawObj.rotation.y=yaw; pitchObj.rotation.x=pitch;
  let wishZ=0, wishX=0;
  if(keys.has("KeyW")||keys.has("ArrowUp")) wishZ+=1;
  if(keys.has("KeyS")||keys.has("ArrowDown")) wishZ-=1;
  if(keys.has("KeyD")||keys.has("ArrowRight")) wishX+=1;
  if(keys.has("KeyA")||keys.has("ArrowLeft")) wishX-=1;
  wishX+=stick.x; wishZ+=stick.y;
  const mag=Math.hypot(wishX,wishZ); if(mag>1){ wishX/=mag; wishZ/=mag; }
  const fx=-Math.sin(yaw), fz=-Math.cos(yaw), rx=Math.cos(yaw), rz=-Math.sin(yaw);
  const max=(keys.has("ShiftLeft")||keys.has("ShiftRight"))?SPRINT:WALK;
  if(mag>0.01){ vx += (fx*wishZ+rx*wishX)*14*dt; vz += (fz*wishZ+rz*wishX)*14*dt; }
  else { const sp=Math.hypot(vx,vz); if(sp>0){ const drop=Math.min(sp,10*dt); vx*=(sp-drop)/sp; vz*=(sp-drop)/sp; } }
  const sp=Math.hypot(vx,vz); if(sp>max){ vx=vx/sp*max; vz=vz/sp*max; }
  let nx=yawObj.position.x+vx*dt, nz=yawObj.position.z;
  if(hits(nx,nz)){ nx=yawObj.position.x; vx=0; }
  nz=yawObj.position.z+vz*dt;
  if(hits(nx,nz)){ nz=yawObj.position.z; vz=0; }
  yawObj.position.x=nx; yawObj.position.z=nz;
  const [name,latin]=roomAt(nx,nz);
  $("roomName").textContent=name; $("roomLatin").textContent=latin;
  let near=null, best=99;
  for(const it of interactables){ const d=Math.hypot(it.x-nx,it.z-nz); if(d<it.r && d<best){ near=it; best=d; } }
  if(near){ plaque.style.display="block"; $("pTitle").textContent=near.title; $("pBody").textContent=near.body; }
  else plaque.style.display="none";
  fire.intensity=8.5+Math.sin(performance.now()*0.008)*2.2;
}
function animate(){
  timer.update(); let dt=Math.min(timer.getDelta(),.1); acc+=dt;
  while(acc>=STEP){ step(STEP); acc-=STEP; }
  const arr=dustG.attributes.position.array;
  for(let i=1;i<arr.length;i+=3){ arr[i]+=dt*0.04; if(arr[i]>6.8) arr[i]=0.3; }
  dustG.attributes.position.needsUpdate=true;
  renderer.render(scene,camera);
}
renderer.setAnimationLoop(animate);
window.__controlsTest={ getYaw:()=>yaw, getSpeed:()=>Math.hypot(vx,vz), getPosition:()=>({x:yawObj.position.x,y:1.62,z:yawObj.position.z}), setKeys:(codes)=>{ keys.clear(); codes.forEach(c=>keys.add(c)); } };
  </script>
</body>
</html>`;

