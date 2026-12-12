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

  function drawFrame() {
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
      ctx.save();
      if (scene.roomId !== 'title') ctx.filter = 'blur(2px) saturate(0.7)';
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
      canvas.dataset.loaded = '1';
    } else {
      canvas.dataset.loaded = '0';
      const wash = ctx.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, '#EDE9FE');
      wash.addColorStop(1, '#FFFDF5');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
    }

    // Cream scrim pushes room art back so the opaque play layer stands apart cleanly.
    ctx.fillStyle = scene.roomId === 'title' ? 'rgba(255, 253, 245, 0.24)' : 'rgba(255, 253, 245, 0.64)';
    ctx.fillRect(0, 0, w, h);

    // Keep decorative dots still and strictly in empty wide outer margins, never behind play areas.
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    if (scene.roomId !== 'title' && w / dpr >= 1200) {
      const radius = 6 * dpr;
      const inset = 14 * dpr;
      for (const m of MARGIN_MOTES) {
        const cx = m.side === 'left' ? inset : w - inset;
        const cy = m.y * h;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = m.color;
        ctx.fill();
      }
    }
  }

  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(drawFrame) : null;
  observer?.observe(canvas);

  return {
    canvas,
    destroy() {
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
