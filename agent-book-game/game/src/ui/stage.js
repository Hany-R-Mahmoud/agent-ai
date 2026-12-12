// Full-room backdrop stage rendered onto a responsive canvas with Playful Geometric ambient motion.
const MOTES = Array.from({ length: 20 }, (_, i) => {
  const col = i % 5;
  const row = Math.floor(i / 5);
  return {
    ax: (col + 0.5) / 5,
    ay: (row + 0.5) / 4,
    phase: i * 1.17,
    speed: 1.9 + (i % 4) * 0.45,
    color: ['rgba(124, 58, 237, 0.22)', 'rgba(244, 114, 182, 0.20)', 'rgba(251, 191, 36, 0.24)', 'rgba(52, 211, 153, 0.20)'][i % 4],
  };
});

export function createStage(still) {
  const canvas = document.createElement('canvas');
  canvas.className = 'room-stage';
  canvas.dataset.gaArtStage = '';
  canvas.setAttribute('aria-hidden', 'true');

  const cache = new Map();
  let scene = { file: null, focalTop: 0.38 };
  let rafId = 0;

  function loadImage(file) {
    if (!file) return null;
    let entry = cache.get(file);
    if (!entry) {
      const img = new Image();
      entry = { img, ready: false };
      img.addEventListener('load', () => {
        entry.ready = img.naturalWidth > 0;
        if (scene.file === file) canvas.dataset.loaded = '1';
        drawFrame(performance.now());
      });
      img.addEventListener('error', () => {
        if (scene.file === file) canvas.dataset.loaded = '0';
      });
      img.src = file;
      cache.set(file, entry);
      if (img.complete && img.naturalWidth > 0) entry.ready = true;
    }
    return entry;
  }

  function warm(files) {
    for (const file of files) loadImage(file);
  }

  function sizeToHost() {
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width || canvas.parentElement?.clientWidth || innerWidth);
    const cssH = Math.max(1, rect.height || canvas.parentElement?.clientHeight || innerHeight);
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const targetW = Math.max(1, Math.round(cssW * dpr));
    const targetH = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    return { w: targetW, h: targetH };
  }

  function drawFrame(now) {
    if (!canvas.isConnected) return;
    const { w, h } = sizeToHost();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, w, h);

    const entry = loadImage(scene.file);
    if (entry?.ready && entry.img.naturalWidth > 0) {
      const img = entry.img;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (w - dw) * 0.5;
      const dy = (h - dh) * scene.focalTop;
      ctx.drawImage(img, dx, dy, dw, dh);
      canvas.dataset.loaded = '1';
    } else {
      canvas.dataset.loaded = '0';
      const wash = ctx.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, '#EDE9FE');
      wash.addColorStop(1, '#FFFDF5');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle paper veil keeps foreground cards and slate typography crisp over detailed backdrops.
    ctx.fillStyle = 'rgba(255, 253, 245, 0.14)';
    ctx.fillRect(0, 0, w, h);

    if (still.matches) return;

    // Pure clock-driven Playful Geometric floating light motes ensure live room ambience across distributed screen cells.
    const t = now * 0.001;
    const minDim = Math.min(w, h);
    const radius = Math.max(4, minDim * 0.019);
    const orbit = Math.max(6, minDim * 0.04);
    for (const m of MOTES) {
      const angle = t * m.speed + m.phase;
      const cx = m.ax * w + Math.cos(angle) * orbit;
      const cy = m.ay * h + Math.sin(angle * 0.85 + m.phase) * orbit;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = m.color;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 253, 245, 0.34)';
      ctx.fill();
    }
  }

  function loop(now) {
    rafId = 0;
    if (!canvas.isConnected) return;
    drawFrame(now);
    rafId = requestAnimationFrame(loop);
  }

  function ensureLoop() {
    if (still.matches) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      drawFrame(performance.now());
    } else if (!rafId) {
      rafId = requestAnimationFrame(loop);
    }
  }

  still.addEventListener?.('change', ensureLoop);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => drawFrame(performance.now())) : null;
  observer?.observe(canvas);

  return {
    canvas,
    destroy() {
      cancelAnimationFrame(rafId);
      still.removeEventListener?.('change', ensureLoop);
      observer?.disconnect();
    },
    setScene({ file, roomId, focalTop = 0.38 }) {
      scene = { file, focalTop };
      canvas.dataset.room = roomId ?? '';
      canvas.dataset.roomArt = file ?? '';
      loadImage(file);
      ensureLoop();
    },
    sync() {
      drawFrame(performance.now());
    },
    warm,
  };
}
