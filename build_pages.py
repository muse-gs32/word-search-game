#!/usr/bin/env python3
"""Generate static landing pages (index + per-theme) from one template."""
import pathlib

ROOT = pathlib.Path(__file__).parent

PAGES = [
    dict(file="index.html", theme="christmas",
         title="Christmas Word Search Online Free — Play Daily Puzzles",
         desc="Play a free Christmas word search puzzle online. Drag to find hidden holiday words, three difficulty levels, a new daily puzzle every day. No download, works on phone and desktop.",
         h1="Christmas Word Search",
         intro="Find the hidden Christmas words in the letter grid. Drag across letters (or tap the first and last letter) to select a word. Words can run across, down, or diagonally."),
    dict(file="christmas-word-search.html", theme="christmas",
         title="Christmas Word Search Puzzle — Free Online Game for Kids & Adults",
         desc="A festive free Christmas word search game online: Santa, reindeer, snowflakes and more hidden in the grid. Easy, medium and hard levels plus a daily Christmas puzzle.",
         h1="Christmas Word Search Puzzle",
         intro="Santa, reindeer, mistletoe and gingerbread are hiding in this grid. Pick a difficulty, start the timer, and cross every holiday word off the list."),
    dict(file="new-year-word-search.html", theme="newyear",
         title="New Year Word Search Online Free — Countdown Puzzle Game",
         desc="Celebrate with a free New Year word search puzzle online. Fireworks, confetti and resolutions hidden in the letters — three levels and a daily puzzle.",
         h1="New Year Word Search",
         intro="Count down to midnight by hunting fireworks, confetti and resolutions in the letter grid. A fresh daily puzzle is ready every morning."),
    dict(file="winter-word-search.html", theme="winter",
         title="Winter Word Search Online Free — Cozy Snow Day Puzzle",
         desc="A cozy free winter word search game online. Snowflakes, fireplaces and hot cocoa hidden in the grid, with easy to hard levels and a daily puzzle.",
         h1="Winter Word Search",
         intro="A snow-day puzzle: find blizzards, icicles, mittens and hot cocoa hiding in the letters. Best played with a warm drink nearby."),
    dict(file="cozy-word-search.html", theme="nostalgic",
         title="Cozy Word Search Online Free — Large, Relaxing Letter Puzzle",
         desc="A relaxing free word search game with cozy nostalgic words: gardens, quilts, teapots and Sunday dinners. Large letters, three levels, daily puzzle, no download.",
         h1="Cozy Word Search",
         intro="Slow down with nostalgic words — porch swings, quilts, teapots and fireflies. Large, clear letters make this puzzle easy on the eyes."),
]

TEMPLATE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{{"token": "0158b127d23749468a4fc087289a5829"}}'></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://play.msntyz.com/{file}">
<meta property="og:image" content="https://play.msntyz.com/favicon-512.png">
<meta name="twitter:card" content="summary">
<link rel="canonical" href="https://play.msntyz.com/{file}">
<meta name="theme-color" content="#14532d">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<style>
*{{box-sizing:border-box;-webkit-tap-highlight-color:transparent}}
body{{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,'PingFang SC','Microsoft YaHei',sans-serif;background:linear-gradient(180deg,#0b3d24,#14532d 40%,#f7f3e8 40.2%,#f7f3e8);color:#1f2937;min-height:100vh}}
.snow{{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:0}}
.snow i{{position:absolute;top:-10px;background:#fff;border-radius:50%;opacity:.85;animation:fall linear infinite}}
@keyframes fall{{to{{transform:translateY(105vh) translateX(4vw)}}}}
header,main,footer{{position:relative;z-index:1;max-width:760px;margin:0 auto;padding:0 14px}}
header{{text-align:center;color:#fff;padding-top:26px}}
header .tree{{width:54px;height:54px}}
h1{{margin:6px 0 4px;font-size:clamp(28px,7vw,44px);letter-spacing:.5px}}
.sub{{color:#d1fae5;font-style:italic;margin:0 0 18px}}
.card{{background:#fffdf7;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:16px;margin-bottom:18px}}
.controls{{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:12px}}
.controls .group{{display:flex;gap:4px;background:#eef2e6;border-radius:999px;padding:3px}}
button{{font-family:inherit;font-size:15px;border:0;border-radius:999px;padding:10px 16px;min-height:44px;background:transparent;color:#374151;cursor:pointer}}
button.on{{background:#b91c1c;color:#fff;font-weight:bold}}
button.act{{background:#16652d;color:#fff}}
button.act:active{{transform:scale(.97)}}
.status{{display:flex;justify-content:space-between;align-items:center;font-size:16px;margin:4px 2px 10px;color:#4b5563}}
#streak{{text-align:center;font-size:15px;color:#92400e;background:#fef3c7;border-radius:999px;padding:6px 12px;margin:0 auto 12px;width:fit-content;max-width:100%}}
#streak b{{color:#b91c1c}}
#shareBtn{{background:#b91c1c;color:#fff;margin-left:8px}}
.status b{{color:#14532d;font-size:19px}}
#grid{{display:grid;gap:2px;touch-action:none;user-select:none;-webkit-user-select:none;margin:0 auto;width:100%;max-width:560px}}
.cell{{aspect-ratio:1;display:flex;align-items:center;justify-content:center;background:#f3efe2;border-radius:6px;font-weight:bold;color:#374151;cursor:pointer;transition:background .12s,transform .12s}}
@media(hover:hover){{.cell:hover{{background:#e7dfc8}}}}
.cell.sel{{transform:scale(1.08);box-shadow:0 2px 6px rgba(0,0,0,.18);position:relative;z-index:1}}
.cell.pop{{animation:pop .35s}}
@keyframes pop{{40%{{transform:scale(1.22)}}}}
.cell.wrong{{background:#fecaca!important;color:#991b1b;animation:shake .3s}}
@keyframes shake{{25%{{transform:translateX(-2px)}}75%{{transform:translateX(2px)}}}}
#pbar{{height:8px;background:#eef2e6;border-radius:999px;overflow:hidden;margin:0 2px 10px}}
#pbar i{{display:block;height:100%;width:0;background:linear-gradient(90deg,#16652d,#22c55e);border-radius:999px;transition:width .35s}}
.cell.sel{{background:#fbbf24;color:#78350f}}
.cell.found{{background:#bbf7d0;color:#14532d}}
.cell.hint{{background:#fca5a5;color:#7f1d1d;animation:pulse .5s 3}}
@keyframes pulse{{50%{{transform:scale(1.18)}}}}
#words{{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;margin-top:14px;padding:0;list-style:none}}
#words li{{font-size:16px;letter-spacing:1px;color:#374151}}
#words li.done{{text-decoration:line-through;color:#9ca3af}}
#words li.justfound{{animation:pop .4s;color:#16652d;font-weight:bold}}
#words li.hintword{{background:#fecaca;border-radius:6px;padding:0 5px}}
#win{{display:none;text-align:center;background:#fef3c7;border:2px dashed #b45309;border-radius:14px;padding:16px;margin-top:14px}}
#win h2{{margin:0 0 6px;color:#92400e}}
.seo{{color:#4b5563;line-height:1.65;font-size:16px}}
.seo h2{{color:#14532d;font-size:21px}}
nav.themes{{text-align:center;margin:6px 0 18px}}
nav.themes a{{color:#16652d;margin:0 8px}}
footer{{text-align:center;padding:8px 14px 34px;color:#6b7280;font-size:14px;line-height:1.6}}
footer a{{color:#b91c1c;font-weight:bold;text-decoration:none}}
/* AD SLOT: insert AdSense unit here after approval (responsive display ad) */
.ad-slot{{min-height:0}}
canvas#confetti{{position:fixed;inset:0;pointer-events:none;z-index:5}}
button:focus-visible,a:focus-visible{{outline:3px solid #f59e0b;outline-offset:2px}}
@media (prefers-reduced-motion:reduce){{.snow{{display:none}}.cell.hint,.cell.pop,.cell.wrong,#words li.justfound{{animation:none}}.cell.sel{{transform:none}}}}
h1,h2{{font-family:Georgia,'Times New Roman',serif}}
</style>
</head>
<body data-sound-mood="{theme}">
<style>.topnav{{position:relative;z-index:50;background:#0b3d24;display:flex;flex-wrap:wrap;gap:2px 4px;justify-content:center;padding:6px 70px 6px 8px}}.topnav a{{color:#d1fae5;text-decoration:none;font-weight:700;font-size:15px;padding:10px 12px;border-radius:999px;min-height:44px;display:inline-flex;align-items:center}}.topnav a:hover{{background:rgba(255,255,255,.14)}}@media print{{.topnav{{display:none!important}}}}</style><nav class="topnav" aria-label="Site"><a href="">🔎 Word Search</a><a href="games/">🎮 Games</a><a href="printable/">🖨️ Printables</a><a href="about.html">About</a></nav>
<div class="snow" id="snow" aria-hidden="true"></div>
<canvas id="confetti"></canvas>
<header>
<svg class="tree" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,2 82,48 64,48 90,86 10,86 36,48 18,48" fill="#22c55e"/><circle cx="50" cy="8" r="6" fill="#fbbf24"/><circle cx="38" cy="58" r="4" fill="#ef4444"/><circle cx="62" cy="66" r="4" fill="#fbbf24"/><circle cx="50" cy="76" r="4" fill="#ef4444"/><rect x="44" y="86" width="12" height="12" fill="#7c4a21"/></svg>
<h1>{h1}</h1>
<p class="sub">Free online puzzle &middot; new daily game every day</p>
</header>
<main>
<section class="card" aria-label="Word search game">
<div class="controls">
<div class="group" id="themes" role="group" aria-label="Theme">
<button data-theme="christmas">Christmas</button><button data-theme="newyear">New Year</button><button data-theme="winter">Winter</button><button data-theme="nostalgic">Cozy</button>
</div>
<div class="group" id="levels" role="group" aria-label="Difficulty">
<button data-level="easy">Easy</button><button data-level="medium">Medium</button><button data-level="hard">Hard</button>
</div>
</div>
<div id="streak" aria-live="polite"></div>
<div class="status"><span>Time <b id="timer">0:00</b></span><span id="progress"></span><span id="best"></span><span id="mode"></span></div>
<div id="pbar" aria-hidden="true"><i></i></div>
<div id="grid" aria-label="Letter grid"></div>
<ul id="words"></ul>
<div id="win"><h2 id="winTitle">You found them all!</h2><p id="winText"></p>
<button class="act" id="againBtn">Play another</button><button class="act" id="shareBtn">Share result</button></div>
<div class="controls" style="margin-top:14px">
<button class="act" id="newBtn">New puzzle</button>
<button class="act" id="dailyBtn">Daily puzzle</button>
<button class="act" id="hintBtn">Hint</button>
<button class="act" id="soundBtn" aria-label="Toggle sound" style="display:none">🔊 Sound</button>
</div>
</section>
<div class="ad-slot"><!-- AD SLOT placeholder --></div>
<section class="card seo">
<h2>How to play</h2>
<p>{intro}</p>
<p>On <b>Easy</b> words run across, down and diagonally. <b>Medium</b> adds the other diagonal, and <b>Hard</b> hides words backwards and upwards too — a proper brain workout. Use the <b>Hint</b> button if you get stuck, and come back tomorrow for a brand-new <b>daily puzzle</b>: everyone gets the same grid that day, difficulty climbs through the week (easy on Monday, hardest at the weekend), and finishing keeps your <b>daily streak</b> alive — no account needed, it is saved in your browser. Share your time and challenge the family to beat it.</p>
<h2>More free word search puzzles</h2>
<nav class="themes">
<a href="christmas-word-search.html">Christmas</a>
<a href="new-year-word-search.html">New Year</a>
<a href="winter-word-search.html">Winter</a>
<a href="cozy-word-search.html">Cozy Memories</a>
</nav>
<h2>Free mini games</h2>
<nav class="themes">
<a href="games/sudoku.html">Daily Sudoku</a>
<a href="games/maze.html">Maze Challenge</a>
<a href="games/spot-difference.html">Spot the Difference</a>
<a href="games/color-by-number.html">Color by Sums</a>
<a href="games/word-scramble.html">Word Scramble</a>
<a href="games/spot-difference-2.html">Spot the Difference 2 · 11 levels · 30 scenes</a>
</nav>
</section>
</main>
<footer>
<p>Enjoying the puzzle? For kids ages 4–8 we made a printable
<a href="https://payhip.com/b/F6XL5" rel="noopener">Nuonuo &amp; Ali Christmas Activity Pack</a>
— 54 pages of mazes, word searches and spot-the-difference, now <s>$4.99</s> $2.49 (50% off), ready to print at home.</p>
<p>Made with care &middot; Free to play, no sign-up</p>
<p>🎮 <a href="games/">Mini Games Hall</a> · 🖨️ <a href="printable/">Printable Puzzle Generator</a> · <a href="printable/christmas-printables.html">Christmas Printables</a> · <a href="printable/calendar/">2027 Printable Calendar</a> — free worksheets to print · 打印版谜题与日历生成器</p>
</footer>
<script src="js/puzzle.js"></script>
<script>
(function(){{
'use strict';
var PRESET_THEME = '{theme}';
var theme = PRESET_THEME, level = 'easy', puzzle = null, found = {{}}, startTime = null, timerId = null, finished = false;
var isDaily = false, dailyKey = '', lastWinTime = '';
var gridEl = document.getElementById('grid'), wordsEl = document.getElementById('words');
var timerEl = document.getElementById('timer'), progressEl = document.getElementById('progress'), modeEl = document.getElementById('mode');
var COLORS = ['#bbf7d0','#bfdbfe','#fbcfe8','#fde68a','#ddd6fe','#99f6e4','#fed7aa','#fecaca'];
var muted=false; try{{ muted=localStorage.getItem('play-sound')==='off'||localStorage.getItem('ws-muted')==='1'; }}catch(e){{}}
function isMuted(){{ return window.SiteSound ? !SiteSound.isOn() : muted; }}
var audioCtx=null;
function beep(freq,dur,delay){{
 if(isMuted()) return;
 try{{
  audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended') audioCtx.resume();
  var t=audioCtx.currentTime+(delay||0), o=audioCtx.createOscillator(), g=audioCtx.createGain();
  o.type='sine'; o.frequency.value=freq;
  g.gain.setValueAtTime(.12,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t+dur);
 }}catch(e){{}}
}}
function buzz(ms){{ try{{ if(navigator.vibrate) navigator.vibrate(ms); }}catch(e){{}} }}
function soundBtnLabel(){{ document.getElementById('soundBtn').textContent=isMuted()?'🔇 Muted':'🔊 Sound'; }}
function bestKey(){{ return 'ws-best-'+theme+'-'+level; }}
function renderBest(){{
 var b=null; try{{ b=+localStorage.getItem(bestKey())||null; }}catch(e){{}}
 document.getElementById('best').textContent=b?('Best '+fmt(b)):'';
}}

function snow(){{ var s=document.getElementById('snow'); for(var i=0;i<40;i++){{ var d=document.createElement('i'); var sz=3+Math.random()*5;
 d.style.width=d.style.height=sz+'px'; d.style.left=Math.random()*100+'vw';
 d.style.animationDuration=(7+Math.random()*8)+'s'; d.style.animationDelay=(-Math.random()*10)+'s'; s.appendChild(d); }} }}
snow();

function fmt(ms){{ var s=Math.floor(ms/1000); return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2); }}
var elapsed=0, timerStarted=false, lastTick=0;
function startTimer(){{ stopTimer(); elapsed=0; timerStarted=false; lastTick=Date.now(); timerEl.textContent='0:00';
 timerId=setInterval(function(){{ var now=Date.now();
  if(timerStarted && !finished && !document.hidden) elapsed+=now-lastTick;
  lastTick=now; timerEl.textContent=fmt(elapsed); }},250); }}
function stopTimer(){{ if(timerId) clearInterval(timerId); timerId=null; }}

function markOn(id, attr, val){{ var bs=document.querySelectorAll('#'+id+' button');
 bs.forEach(function(b){{ b.classList.toggle('on', b.dataset[attr]===val); }}); }}

/* ---- daily puzzle: same grid for everyone that day, weekday difficulty ramp, streak in localStorage ---- */
function dateKey(d){{ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }}
function dailyLevel(d){{ var day=d.getDay(); return (day===1||day===2)?'easy':(day===3||day===4)?'medium':'hard'; }}
function loadStreak(){{ try{{ return JSON.parse(localStorage.getItem('ws-daily-streak'))||{{}}; }}catch(e){{ return {{}}; }} }}
function saveStreak(st){{ try{{ localStorage.setItem('ws-daily-streak', JSON.stringify(st)); }}catch(e){{}} }}
function renderStreak(){{
 var st=loadStreak(), today=dateKey(new Date()), el=document.getElementById('streak');
 var n=st.streak||0, best=st.best||0, done=st.last===today;
 el.innerHTML='🔥 Daily streak <b>'+n+'</b> '+(n===1?'day':'days')+' · Best <b>'+best+'</b>'+(done?' · ✓ Done today, come back tomorrow!':' · Finish today\'s puzzle to keep it going');
}}
function recordDailyWin(){{
 var st=loadStreak(), today=dateKey(new Date());
 if(st.last===today) return st;
 var y=new Date(); y.setDate(y.getDate()-1);
 st.streak=(st.last===dateKey(y))?(st.streak||0)+1:1;
 st.best=Math.max(st.best||0, st.streak);
 st.last=today; st.total=(st.total||0)+1;
 saveStreak(st); return st;
}}
function startDaily(){{
 var d=new Date(); dailyKey=dateKey(d); level=dailyLevel(d); isDaily=true;
 newGame('daily-'+theme+'-'+dailyKey, 'Daily '+dailyKey+' · '+level.charAt(0).toUpperCase()+level.slice(1));
}}
function newGame(seed, label){{
 puzzle = WordSearch.generate(theme, level, seed);
 found = {{}}; finished = false;
 document.getElementById('win').style.display='none';
 modeEl.textContent = label || '';
 markOn('themes','theme',theme); markOn('levels','level',level);
 render(); renderBest(); startTimer();
}}
function render(){{
 var n = puzzle.size;
 gridEl.style.gridTemplateColumns = 'repeat('+n+',1fr)';
 gridEl.innerHTML='';
 var fs = n<=10 ? 'clamp(15px,4.6vw,24px)' : n<=13 ? 'clamp(12px,3.8vw,20px)' : 'clamp(10px,3.1vw,17px)';
 for(var r=0;r<n;r++) for(var c=0;c<n;c++){{
   var d=document.createElement('div'); d.className='cell'; d.textContent=puzzle.grid[r][c];
   d.style.fontSize=fs; d.dataset.r=r; d.dataset.c=c; gridEl.appendChild(d);
 }}
 wordsEl.innerHTML='';
 puzzle.words.forEach(function(p){{ var li=document.createElement('li'); li.textContent=p.word; li.id='w-'+p.word; wordsEl.appendChild(li); }});
 updateProgress();
}}
function updateProgress(){{ var done=Object.keys(found).length;
 progressEl.textContent = done+' / '+puzzle.words.length+' found';
 document.querySelector('#pbar i').style.width=(puzzle.words.length?done/puzzle.words.length*100:0)+'%'; }}
function cellEl(r,c){{ return gridEl.children[r*puzzle.size+c]; }}

/* selection: drag or tap-tap */
var selStart=null, selCells=[], dragging=false;
function lineCells(a,b){{
 var dr=b.r-a.r, dc=b.c-a.c;
 if(dr===0 && dc===0) return [{{r:a.r,c:a.c}}];
 var ang=Math.atan2(dr,dc), sector=Math.round(ang/(Math.PI/4));
 var dirs=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
 var d=dirs[((sector%8)+8)%8];
 var steps=(d[0]&&d[1])?Math.max(Math.abs(dr),Math.abs(dc)):Math.abs(dr*d[0]+dc*d[1]);
 if(steps<0) steps=0;
 var maxSteps=steps;
 while(maxSteps>0 && (a.r+d[0]*maxSteps<0||a.r+d[0]*maxSteps>=puzzle.size||a.c+d[1]*maxSteps<0||a.c+d[1]*maxSteps>=puzzle.size)) maxSteps--;
 var out=[];
 for(var i=0;i<=maxSteps;i++) out.push({{r:a.r+d[0]*i, c:a.c+d[1]*i}});
 return out;
}}
function paintSel(){{
 gridEl.querySelectorAll('.sel').forEach(function(e){{e.classList.remove('sel');}});
 selCells.forEach(function(p){{ cellEl(p.r,p.c).classList.add('sel'); }});
}}
function trySubmit(){{
 if(selCells.length<3) return;
 var str=selCells.map(function(p){{return puzzle.grid[p.r][p.c];}}).join('');
 var rev=str.split('').reverse().join('');
 for(var i=0;i<puzzle.words.length;i++){{
   var p=puzzle.words[i];
   if(found[p.word]) continue;
   if(p.word===str || p.word===rev){{
     found[p.word]=true;
     var col=COLORS[(Object.keys(found).length-1)%COLORS.length];
     p.cells.forEach(function(cell,idx){{ var e=cellEl(cell[0],cell[1]); e.classList.add('found'); e.style.background=col;
       e.classList.remove('pop'); void e.offsetWidth; e.style.animationDelay=(idx*35)+'ms'; e.classList.add('pop'); }});
     var li=document.getElementById('w-'+p.word); li.classList.add('done','justfound');
     beep(660,.12); beep(880,.16,.09); buzz(30);
     if(theme==='christmas' && window.SiteSound) SiteSound.speak(p.word);
     updateProgress();
     if(Object.keys(found).length===puzzle.words.length) win();
     return true;
   }}
 }}
 var bad=selCells.slice();
 bad.forEach(function(c){{ cellEl(c.r,c.c).classList.add('wrong'); }});
 setTimeout(function(){{ bad.forEach(function(c){{ cellEl(c.r,c.c).classList.remove('wrong'); }}); }},320);
 beep(196,.15); buzz([40,40,40]);
 return false;
}}
function win(){{
 finished=true; stopTimer();
 var t=fmt(elapsed); lastWinTime=t;
 var prevBest=null; try{{ prevBest=+localStorage.getItem(bestKey())||null; }}catch(e){{}}
 var newBest=!prevBest||elapsed<prevBest;
 if(newBest){{ try{{ localStorage.setItem(bestKey(),String(elapsed)); }}catch(e){{}} renderBest(); }}
 beep(523,.15); beep(659,.15,.13); beep(784,.15,.26); beep(1047,.3,.39); buzz([60,50,60,50,120]);
 var extra='';
 if(isDaily && dailyKey===dateKey(new Date())){{ var st=recordDailyWin(); renderStreak(); extra=' 🔥 '+st.streak+'-day streak!'; }}
 document.getElementById('winText').textContent='Finished in '+t+(newBest?' 🏆 New best time!':'')+extra+' — share your time and challenge the family!';
 document.getElementById('win').style.display='block';
 confetti();
}}
function posFromEvent(e){{
 var el=document.elementFromPoint(e.clientX,e.clientY);
 if(el && el.classList && el.classList.contains('cell')) return {{r:+el.dataset.r, c:+el.dataset.c}};
 return null;
}}
gridEl.addEventListener('pointerdown',function(e){{
 if(finished) return;
 var p=posFromEvent(e); if(!p) return;
 e.preventDefault(); timerStarted=true;
 if(selStart && !dragging){{ /* second tap */
   var cells=lineCells(selStart,p);
   if(cells){{ selCells=cells; paintSel(); trySubmit(); }}
   selStart=null; selCells=[]; paintSel(); return;
 }}
 selStart=p; selCells=[p]; dragging=true; paintSel();
}});
gridEl.addEventListener('pointermove',function(e){{
 if(!dragging || !selStart) return;
 var p=posFromEvent(e); if(!p) return;
 var cells=lineCells(selStart,p);
 if(cells && cells.length!==selCells.length){{ selCells=cells; paintSel(); beep(440+selCells.length*30,.05); }}
}});
window.addEventListener('pointerup',function(){{
 if(!dragging) return;
 dragging=false;
 if(selCells.length>=3){{ trySubmit(); selStart=null; selCells=[]; paintSel(); }}
 /* single tap keeps selStart for tap-tap */
}});

function confetti(){{
 var cv=document.getElementById('confetti'), ctx=cv.getContext('2d');
 cv.width=innerWidth; cv.height=innerHeight;
 var parts=[], cols=['#b91c1c','#16652d','#f59e0b','#3b82f6','#ec4899'];
 for(var i=0;i<140;i++) parts.push({{x:Math.random()*cv.width,y:-20-Math.random()*cv.height*0.4,
   w:6+Math.random()*6,h:8+Math.random()*8,vy:2+Math.random()*3,vx:-1.5+Math.random()*3,
   rot:Math.random()*Math.PI,vr:-0.1+Math.random()*0.2,col:cols[i%cols.length]}});
 var t0=Date.now();
 (function frame(){{
   ctx.clearRect(0,0,cv.width,cv.height);
   parts.forEach(function(p){{ p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr;
     ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillStyle=p.col;
     ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h); ctx.restore(); }});
   if(Date.now()-t0<3200) requestAnimationFrame(frame); else ctx.clearRect(0,0,cv.width,cv.height);
 }})();
}}

document.getElementById('themes').addEventListener('click',function(e){{
 if(e.target.dataset.theme){{ theme=e.target.dataset.theme; isDaily=false;
  if(window.SiteSound) SiteSound.setMood(theme);
  newGame(theme+level+Date.now()); }} }});
document.getElementById('levels').addEventListener('click',function(e){{
 if(e.target.dataset.level){{ level=e.target.dataset.level; isDaily=false; newGame(theme+level+Date.now()); }} }});
document.getElementById('newBtn').addEventListener('click',function(){{ isDaily=false; newGame(theme+level+Date.now()+Math.random()); }});
document.getElementById('againBtn').addEventListener('click',function(){{ isDaily=false; newGame(theme+level+Date.now()+Math.random()); }});
document.getElementById('dailyBtn').addEventListener('click',startDaily);
document.getElementById('shareBtn').addEventListener('click',function(){{
 var st=loadStreak(), url='https://play.msntyz.com/';
 var text=isDaily
  ? 'I finished the '+dailyKey+' Daily Word Search ('+level+') in '+lastWinTime+(st.streak?' 🔥 '+st.streak+'-day streak!':'')+' Play the same puzzle: '+url
  : 'I finished a Word Search puzzle in '+lastWinTime+'! Play free: '+url;
 var btn=this, orig=btn.textContent;
 function done(msg){{ btn.textContent=msg; setTimeout(function(){{ btn.textContent=orig; }},2200); }}
 if(navigator.share){{ navigator.share({{title:'Daily Word Search', text:text, url:url}}).catch(function(){{}}); return; }}
 if(navigator.clipboard && navigator.clipboard.writeText){{
   navigator.clipboard.writeText(text).then(function(){{ done('Copied!'); }},function(){{ window.prompt('Copy your result:', text); }});
 }} else window.prompt('Copy your result:', text);
}});
document.getElementById('hintBtn').addEventListener('click',function(){{
 var rest=puzzle.words.filter(function(p){{return !found[p.word];}});
 if(!rest.length) return;
 var p=rest[Math.floor(Math.random()*rest.length)];
 var e=cellEl(p.cells[0][0],p.cells[0][1]);
 e.classList.add('hint');
 var li=document.getElementById('w-'+p.word); li.classList.add('hintword');
 beep(988,.1);
 setTimeout(function(){{e.classList.remove('hint'); li.classList.remove('hintword');}},1600);
}});

document.getElementById('soundBtn').addEventListener('click',function(){{
 if(window.SiteSound){{ SiteSound.toggle(); }}
 else{{ muted=!muted; try{{ localStorage.setItem('ws-muted',muted?'1':'0'); }}catch(e){{}} }}
 soundBtnLabel(); if(!isMuted()) beep(880,.1);
}});
document.addEventListener('sitesoundchange',soundBtnLabel);
soundBtnLabel();
renderStreak();
startDaily();
}})();
</script>
<script src="js/i18n.js?v=20261218a"></script>
<script src="js/site-sound.js?v=20261218a"></script>
</body>
</html>
"""

for page in PAGES:
    html = TEMPLATE.format(**page)
    (ROOT / page["file"]).write_text(html, encoding="utf-8")
    print("wrote", page["file"], len(html))

(ROOT / "README.md").write_text("""# Word Search Game

Free online word search puzzles: Christmas, New Year, Winter and Cozy themes,
three difficulty levels, and a daily puzzle. Pure static HTML/CSS/JS, no build step.

Play: https://muse-gs32.github.io/word-search-game/

Run tests: `node test/puzzle.test.js`
Regenerate landing pages: `python3 build_pages.py`
""", encoding="utf-8")
print("done")
