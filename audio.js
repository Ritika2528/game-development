/* ==========================================================================
   G0291 - CONSTRUCTION SITE SIMULATOR
   Procedural Web Audio API Sound Effects & Cheerful Arcade BGM + Confetti
   ========================================================================== */

const SoundFX = (() => {
  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let bgmStep = 0;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', gainVal = 0.14, delay = 0) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function click() {
    tone(520, 0.07, 'sine', 0.11);
    tone(760, 0.06, 'triangle', 0.07, 0.02);
  }

  function coin() {
    tone(987.77, 0.08, 'sine', 0.12);
    tone(1318.51, 0.18, 'sine', 0.13, 0.07);
  }

  function hire() {
    tone(392, 0.09, 'triangle', 0.13);
    tone(523.25, 0.1, 'triangle', 0.13, 0.07);
    tone(659.25, 0.16, 'triangle', 0.14, 0.14);
  }

  function build() {
    tone(220, 0.09, 'square', 0.08);
    tone(330, 0.09, 'triangle', 0.11, 0.05);
    tone(440, 0.1, 'triangle', 0.1, 0.1);
  }

  function machine() {
    tone(140, 0.18, 'sawtooth', 0.07);
    tone(190, 0.16, 'triangle', 0.08, 0.08);
    tone(260, 0.14, 'triangle', 0.08, 0.16);
  }

  function repair() {
    tone(440, 0.08, 'square', 0.09);
    tone(587.33, 0.09, 'square', 0.09, 0.08);
    tone(880, 0.18, 'triangle', 0.13, 0.16);
  }

  function alert() {
    tone(340, 0.14, 'sawtooth', 0.11);
    tone(260, 0.18, 'sawtooth', 0.11, 0.15);
  }

  function error() {
    tone(210, 0.12, 'sawtooth', 0.1);
    tone(160, 0.16, 'sawtooth', 0.1, 0.1);
  }

  function zoneComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => tone(n, 0.16, 'triangle', 0.13, i * 0.07));
  }

  function levelWin() {
    const fanfare = [523.25, 659.25, 783.99, 659.25, 1046.5];
    const times = [0, 0.11, 0.22, 0.34, 0.45];
    fanfare.forEach((n, i) => tone(n, 0.24, 'triangle', 0.15, times[i]));
  }

  function startBGM() {
    if (bgmTimer) return;
    // Light cheerful marimba-like construction groove
    const melody = [523.25, 0, 659.25, 587.33, 523.25, 0, 392.0, 440.0, 523.25, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 0];
    bgmTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== 'running') return;
      const freq = melody[bgmStep % melody.length];
      if (freq > 0) {
        tone(freq, 0.15, 'sine', 0.032);
      }
      if (bgmStep % 4 === 0) {
        tone(130.81, 0.12, 'triangle', 0.035);
      }
      bgmStep++;
    }, 260);
  }

  function stopBGM() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function setMuted(isMuted) {
    muted = Boolean(isMuted);
    if (!muted) ensureContext();
  }

  function isMuted() {
    return muted;
  }

  function unlock() {
    ensureContext();
    startBGM();
  }

  return {
    click, coin, hire, build, machine, repair, alert, error, zoneComplete, levelWin,
    setMuted, isMuted, unlock, startBGM, stopBGM
  };
})();

/* ==================== CONFETTI CELEBRATION ENGINE ==================== */
const ConfettiFX = (() => {
  let particles = [];
  let animId = null;

  function launch(count = 130) {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#ffca28', '#ff7043', '#29b6f6', '#66bb6a', '#ab47bc', '#ec407a', '#fff176'];
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.4,
        vx: (Math.random() - 0.5) * 5,
        vy: 3 + Math.random() * 5,
        size: 6 + Math.random() * 8,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2
      });
    }

    if (animId) cancelAnimationFrame(animId);
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.rot += p.rotSpeed;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      });
      particles = particles.filter((p) => p.y < canvas.height + 40);
      if (particles.length > 0) {
        animId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        animId = null;
      }
    }
    frame();
  }

  return { launch };
})();
