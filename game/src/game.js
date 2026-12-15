// Twin Hunt — game state, timer, scoring, hints and level flow.
import { LEVELS, buildLevel, PANEL_W, PANEL_H } from './scenes.js';
import { drawPanel } from './render.js';
import { sfx, ensureAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

export class TwinHunt {
  constructor() {
    this.left = $('left').getContext('2d');
    this.right = $('right').getContext('2d');
    this.levelIndex = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level') || 1) - 1));
    this.totalScore = 0;
    this.unlocked = LEVELS.length; // every scene open: pick your poison
    this.bind();
    this.startLevel(this.levelIndex, { shot: params.get('shot') });
    requestAnimationFrame((t) => this.frame(t));
  }

  bind() {
    for (const [id, side] of [['left', 'left'], ['right', 'right']]) {
      $(id).addEventListener('pointerdown', (e) => {
        ensureAudio();
        const r = e.target.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * PANEL_W;
        const y = ((e.clientY - r.top) / r.height) * PANEL_H;
        this.tap(x, y, side);
      });
    }
    $('hintBtn').addEventListener('click', () => this.useHint());
    $('pauseBtn').addEventListener('click', () => this.togglePause());
    $('restartBtn').addEventListener('click', () => { sfx.click(); this.startLevel(this.levelIndex); });
    $('nextBtn').addEventListener('click', () => {
      sfx.click();
      this.hideOverlay();
      this.startLevel(Math.min(LEVELS.length - 1, this.levelIndex + 1));
    });
    $('againBtn').addEventListener('click', () => { sfx.click(); this.hideOverlay(); this.startLevel(this.levelIndex); });
    $('startBtn').addEventListener('click', () => { ensureAudio(); sfx.click(); this.hideOverlay(); this.playing = true; this.lastTick = performance.now(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'h' || e.key === 'H') this.useHint();
      if (e.key === 'p' || e.key === 'P' || e.key === ' ') { e.preventDefault(); this.togglePause(); }
      if (e.key >= '1' && e.key <= String(LEVELS.length)) this.startLevel(Number(e.key) - 1);
      if (e.key === 'r' || e.key === 'R') this.startLevel(this.levelIndex);
      if (e.key === 'n' || e.key === 'N') this.startLevel(Math.min(LEVELS.length - 1, this.levelIndex + 1));
    });
    const dots = $('levelDots');
    LEVELS.forEach((lv, i) => {
      const b = document.createElement('button');
      b.className = 'dot'; b.textContent = String(i + 1);
      b.title = `${lv.name} — ${lv.diffs} differences`;
      b.addEventListener('click', () => { sfx.click(); this.hideOverlay(); this.startLevel(i); });
      dots.appendChild(b);
    });
  }

  startLevel(i, opts = {}) {
    this.levelIndex = i;
    this.level = buildLevel(i);
    this.found = new Set();
    this.wrong = [];
    this.hint = null;
    this.hintsLeft = 3;
    this.streak = 0;
    this.mistakes = 0;
    this.score = 0;
    this.timeLeft = this.level.cfg.time;
    this.playing = true;
    this.paused = false;
    this.finished = false;
    this.lastTick = performance.now();
    document.querySelectorAll('.dot').forEach((d, k) => d.classList.toggle('active', k === i));
    $('levelName').textContent = `Level ${i + 1} · ${this.level.cfg.name}`;
    $('levelBlurb').textContent = this.level.cfg.blurb;
    this.setMessage(`Find ${this.level.diffs.length} differences. Click either picture.`);
    if (opts.shot === 'play') {
      const n = Math.min(this.level.diffs.length - 2, 3);
      this.level.diffs.slice(0, n).forEach((d) => this.found.add(d.id));
      this.score = n * 240; this.streak = n; this.timeLeft = this.level.cfg.time * 0.68;
      this.setMessage('Nice eye! Keep hunting — a few are still hiding.');
    }
    if (opts.shot === 'start') {
      this.playing = false;
      this.showOverlay('start');
    }
    if (opts.shot === 'end') {
      this.level.diffs.forEach((d) => this.found.add(d.id));
      this.score = 2480; this.timeLeft = 41; this.finished = true; this.playing = false;
      this.showOverlay('win');
    }
    this.syncHud();
  }

  tap(x, y, side) {
    if (!this.playing || this.paused || this.finished) return;
    const hit = this.level.diffs.find(
      (d) => !this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6,
    );
    if (hit) {
      this.found.add(hit.id);
      this.streak += 1;
      const gained = 200 + this.streak * 25 + Math.round(this.timeLeft);
      this.score += gained;
      sfx.found(this.streak);
      const left = this.level.diffs.length - this.found.size;
      this.setMessage(left ? `Found it! +${gained} · ${left} to go.` : 'That was the last one!');
      if (!left) this.finish(true);
    } else {
      this.streak = 0;
      this.mistakes += 1;
      this.timeLeft = Math.max(0, this.timeLeft - 5);
      this.score = Math.max(0, this.score - 40);
      this.wrong.push({ x, y, side, at: performance.now() });
      sfx.wrong();
      this.setMessage('Not there — minus 5 seconds. Trust your eyes, not your luck.');
      document.body.classList.remove('shake'); void document.body.offsetWidth;
      document.body.classList.add('shake');
      if (this.timeLeft <= 0) this.finish(false);
    }
    this.syncHud();
  }

  useHint() {
    if (!this.playing || this.paused || this.finished) return;
    if (this.hintsLeft <= 0) { this.setMessage('No hints left. The pictures believe in you.'); return; }
    const rest = this.level.diffs.filter((d) => !this.found.has(d.id));
    if (!rest.length) return;
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score - 75);
    this.hint = { diff: rest[Math.floor(Math.random() * rest.length)], until: performance.now() + 1600 };
    sfx.hint();
    this.setMessage('A golden ring marks the neighbourhood. The rest is yours.');
    this.syncHud();
  }

  togglePause() {
    if (this.finished) return;
    this.paused = !this.paused;
    $('pauseBtn').textContent = this.paused ? '▶ Resume' : '⏸ Pause';
    this.setMessage(this.paused ? 'Paused. No peeking at the other panel.' : 'Back to the hunt.');
    this.lastTick = performance.now();
  }

  finish(won) {
    this.finished = true;
    this.playing = false;
    if (won) {
      this.score += Math.round(this.timeLeft) * 10;
      this.totalScore += this.score;
      sfx.win();
      this.confetti();
      this.showOverlay('win');
    } else {
      sfx.lose();
      this.showOverlay('lose');
    }
    this.syncHud();
  }

  showOverlay(kind) {
    const ov = $('overlay');
    ov.hidden = false;
    $('ovStart').hidden = kind !== 'start';
    $('ovEnd').hidden = kind === 'start';
    if (kind !== 'start') {
      const won = kind === 'win';
      $('ovTitle').textContent = won
        ? (this.levelIndex === LEVELS.length - 1 ? '🏆 Grand Spotter!' : '🎉 Scene cleared!')
        : '⏰ Time ran out';
      $('ovText').textContent = won
        ? `${this.level.cfg.name} solved with ${Math.ceil(this.timeLeft)}s to spare, ${this.mistakes} wrong tap${this.mistakes === 1 ? '' : 's'}. Score ${this.score.toLocaleString()}.`
        : `${this.found.size} of ${this.level.diffs.length} found in ${this.level.cfg.name}. The remaining differences send their regards.`;
      $('nextBtn').hidden = !won || this.levelIndex >= LEVELS.length - 1;
      $('againBtn').textContent = won ? '↻ Replay scene' : '↻ Try again';
    }
  }
  hideOverlay() { $('overlay').hidden = true; }

  confetti() {
    const host = $('confetti');
    host.innerHTML = '';
    const colors = ['#ffd166', '#06d6a0', '#ef476f', '#4cc9f0', '#f15bb5'];
    for (let i = 0; i < 90; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${Math.random() * 0.7}s`;
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      host.appendChild(p);
    }
    setTimeout(() => { host.innerHTML = ''; }, 4200);
  }

  setMessage(text) { $('message').textContent = text; }

  syncHud() {
    const total = this.level.diffs.length;
    const remain = total - this.found.size;
    $('foundCount').textContent = `${this.found.size} / ${total} found`;
    $('remainCount').textContent = remain === 0 ? 'All found!' : `${remain} remaining`;
    $('score').textContent = this.score.toLocaleString();
    $('streak').textContent = this.streak > 1 ? `🔥 ×${this.streak}` : '—';
    $('hintBtn').textContent = `💡 Hint (${this.hintsLeft})`;
    $('pips').innerHTML = this.level.diffs
      .map((d) => `<span class="pip${this.found.has(d.id) ? ' on' : ''}"></span>`).join('');
  }

  frame(t) {
    const now = performance.now();
    if (this.playing && !this.paused && !this.finished) {
      this.timeLeft -= (now - this.lastTick) / 1000;
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.finish(false); }
    }
    this.lastTick = now;
    const secs = Math.ceil(this.timeLeft);
    $('timer').textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    const frac = Math.max(0, this.timeLeft / this.level.cfg.time);
    $('timeBar').style.width = `${frac * 100}%`;
    $('timeBar').className = frac < 0.22 ? 'danger' : frac < 0.45 ? 'warn' : '';
    const state = { found: this.found, hint: this.hint, wrong: this.wrong };
    drawPanel(this.left, this.level, 'left', state, t);
    drawPanel(this.right, this.level, 'right', state, t);
    requestAnimationFrame((nt) => this.frame(nt));
  }
}
