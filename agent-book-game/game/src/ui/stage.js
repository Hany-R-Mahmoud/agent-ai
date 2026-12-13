// Full-room backdrop with quiet scrim and optional still dots in wide outer margins only.
const MARGIN_MOTES = [
  { side: 'left', y: 0.22, color: 'rgba(124, 58, 237, 0.22)' },
  { side: 'left', y: 0.50, color: 'rgba(244, 114, 182, 0.20)' },
  { side: 'left', y: 0.78, color: 'rgba(52, 211, 153, 0.20)' },
  { side: 'right', y: 0.22, color: 'rgba(251, 191, 36, 0.24)' },
  { side: 'right', y: 0.50, color: 'rgba(124, 58, 237, 0.22)' },
  { side: 'right', y: 0.78, color: 'rgba(244, 114, 182, 0.20)' },
];

export function createStage() {
  const canvas = document.createElement('canvas');
  canvas.className = 'room-stage';
  canvas.dataset.gaArtStage = '';
  canvas.setAttribute('aria-hidden', 'true');

  const cache = new Map();
  let scene = { file: null, focalTop: 0.38 };

  function loadImage(file) {
    if (!file) return null;
    let entry = cache.get(file);
    if (!entry) {
      const img = new Image();
      entry = { img, ready: false };
      img.addEventListener('load', () => {
        entry.ready = img.naturalWidth > 0;
        if (scene.file === file) canvas.dataset.loaded = '1';
        drawFrame();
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

  // One soft lamp glow, a 6 s breath at about 15 frames a second; still under reduced motion.
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let raf = 0;
  let last = 0;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (now - last < 66 || document.hidden || !canvas.isConnected || still?.matches || !cache.get(scene.file)?.ready) return;
    last = now;
    drawFrame(now);
  }
  if (!still?.matches) raf = requestAnimationFrame(tick);
  still?.addEventListener?.('change', () => { if (!still.matches && !raf) raf = requestAnimationFrame(tick); drawFrame(); });

  // The art, scrim and dots are painted once per size and scene into `base`; each glow frame only copies it and adds the glow.
  let base = null;
  let baseKey = '';
  function paintBase(w, h, entry) {
    base ??= document.createElement('canvas');
    base.width = w;
    base.height = h;
    const ctx = base.getContext('2d');
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, w, h);
    if (entry?.ready && entry.img.naturalWidth > 0) {
      const img = entry.img;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.save();
      if (scene.roomId !== 'title') ctx.filter = 'saturate(0.8)';
      ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * scene.focalTop, dw, dh);
      ctx.restore();
    } else {
      const wash = ctx.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, '#EDE9FE');
      wash.addColorStop(1, '#FFFDF5');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
    }
    // Cream scrim pushes room art back so the opaque play layer stands apart cleanly.
    ctx.fillStyle = scene.roomId === 'title' ? 'rgba(255, 253, 245, 0.24)' : 'rgba(255, 253, 245, 0.5)';
    ctx.fillRect(0, 0, w, h);
    // Keep decorative dots still and strictly in empty wide outer margins, never behind play areas.
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    if (scene.roomId !== 'title' && w / dpr >= 1200) {
      const radius = 6 * dpr;
      const inset = 14 * dpr;
      for (const m of MARGIN_MOTES) {
        ctx.beginPath();
        ctx.arc(m.side === 'left' ? inset : w - inset, m.y * h, radius, 0, Math.PI * 2);
        ctx.fillStyle = m.color;
        ctx.fill();
      }
    }
  }

  function drawFrame(time) {
    const now = typeof time === 'number' ? time : 0; // ResizeObserver passes entries
    if (!canvas.isConnected) return;
    const { w, h } = sizeToHost();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const entry = loadImage(scene.file);
    const ready = Boolean(entry?.ready && entry.img.naturalWidth > 0);
    canvas.dataset.loaded = ready ? '1' : '0';
    const key = `${w}x${h}|${scene.file}|${scene.roomId}|${scene.focalTop}|${ready}`;
    if (key !== baseKey) { paintBase(w, h, entry); baseKey = key; }
    ctx.drawImage(base, 0, 0);

    // Lamp glow: warm, wide, top of the room; the breath never moves anything, it only brightens.
    if (ready) {
      const breath = still?.matches ? 0.5 : 0.5 + 0.5 * Math.sin((now / 6000) * Math.PI * 2);
      const g = ctx.createRadialGradient(w * 0.5, h * 0.12, 0, w * 0.5, h * 0.12, Math.max(w, h) * 0.55);
      g.addColorStop(0, `rgba(251, 191, 36, ${0.1 + 0.3 * breath})`);
      g.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }

  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(drawFrame) : null;
  observer?.observe(canvas);

  return {
    canvas,
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      observer?.disconnect();
    },
    setScene({ file, roomId, focalTop = 0.38 }) {
      scene = { file, focalTop };
      canvas.dataset.room = roomId ?? '';
      canvas.dataset.roomArt = file ?? '';
      loadImage(file);
    },
    sync: drawFrame,
    warm,
  };
}
