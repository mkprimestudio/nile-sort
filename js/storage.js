<!doctype html>
<html lang="en">
<head><link rel="icon" href="favicon.svg">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<meta name="theme-color" content="#2a6f86">
<title>Nile Sort</title>
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<div id="app">
  <section id="sHome" class="screen show">
    <div class="bg bg-home"></div>
    <div class="home-box">
      <div class="logo" aria-label="Nile Sort">
        <svg class="logo-jar" viewBox="0 0 64 64" aria-hidden="true"><use href="#jar"/></svg>
        <h1>Nile Sort</h1>
        <p>Pour, match, and fill every jar</p>
      </div>
      <button class="btn-play" id="btnPlay"><span id="playLbl">Play</span><small id="playLvl">Level 1</small></button>
      <div class="home-row">
        <button class="pill-btn glass" id="btnSound" aria-label="Sound"><svg viewBox="0 0 24 24"><use href="#i-sound"/></svg><span id="soundLbl">Sound on</span></button>
        <button class="pill-btn glass" id="btnHow"><svg viewBox="0 0 24 24"><use href="#i-help"/></svg><span>How to play</span></button>
      </div>
    </div>
  </section>

  <section id="sGame" class="screen">
    <div class="bg bg-game"></div>
    <header class="bar">
      <button class="round-btn" id="btnHome" aria-label="Home"><svg viewBox="0 0 24 24"><use href="#i-home"/></svg></button>
      <div class="bar-title"><strong id="gLevel">Level 1</strong><small id="gMoves">0 moves</small></div>
      <button class="round-btn" id="btnSymbols" aria-label="Show symbols"><svg viewBox="0 0 24 24"><use href="#i-eye"/></svg></button>
    </header>
    <main id="board"></main>
    <footer class="tools">
      <button class="tool glass" id="tUndo"><svg viewBox="0 0 24 24"><use href="#i-undo"/></svg><span>Undo</span></button>
      <button class="tool glass" id="tHint"><svg viewBox="0 0 24 24"><use href="#i-bulb"/></svg><span>Hint</span></button>
      <button class="tool glass" id="tTube"><svg viewBox="0 0 24 24"><use href="#i-plus"/></svg><span>Add jar</span><b id="tubeLeft">1</b></button>
      <button class="tool glass" id="tReset"><svg viewBox="0 0 24 24"><use href="#i-restart"/></svg><span>Restart</span></button>
    </footer>
    <div class="fx" id="fx"></div>
  </section>

  <div id="win" class="modal">
    <div class="card glass">
      <div class="stars" id="stars"></div>
      <h2>Level complete</h2>
      <p id="winSub">12 moves</p>
      <button class="btn-play small" id="btnNext"><span>Next level</span></button>
      <button class="link" id="btnReplay">Play again</button>
    </div>
  </div>
  <div id="how" class="modal">
    <div class="card glass">
      <h2>How to play</h2>
      <ol>
        <li>Tap a jar, then tap another jar to pour.</li>
        <li>You can pour onto the same colour, or into an empty jar.</li>
        <li>Fill every jar with one colour to win.</li>
        <li>Stuck? Undo, use a hint, or add one extra jar.</li>
      </ol>
      <button class="btn-play small" id="btnHowOk"><span>Got it</span></button>
    </div>
  </div>
  <div id="toast" class="toast"></div>
</div>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <g id="jar"><path d="M22 6h20v6c0 3 6 6 6 14v22c0 6-5 10-10 10H26c-5 0-10-4-10-10V26c0-8 6-11 6-14z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/><path d="M20 30h24v18c0 5-4 8-8 8h-8c-4 0-8-3-8-8z" fill="currentColor" opacity=".55"/></g>
    <g id="i-home"><path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></g>
    <g id="i-undo"><path d="M9 7L4 12l5 5M4 12h10a6 6 0 010 12" transform="translate(0 -4)" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g id="i-bulb"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g id="i-plus"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></g>
    <g id="i-restart"><path d="M20 12a8 8 0 11-2.6-5.9M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g id="i-eye"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></g>
    <g id="i-sound"><path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g id="i-help"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9.5 9.5a2.6 2.6 0 115 .8c0 1.6-2.5 2-2.5 3.7M12 17.3v.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></g>
  </defs>
</svg>
<script type="module" src="js/ui.js"></script>
</body>
</html>
