// Scroll choreography adapted from Inkwell Scroll Comic by Kedhareswer Naidu (MIT).

const find = selector => document.querySelector(selector);
const track = find('.track');
const stage = find('.stage');
const walk = find('.walk');
const face = find('.face');
const steps = find('.steps');
const agent = find('.agent');
const clerk = find('.clerk');
const slip = find('.slip');
const lever = find('.lever');
const camera = find('.camera');
const clock = find('.clock');
const ending = find('.ending');
const counter = find('.counter');
const hint = find('.hint');
const title = find('h1');
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 540px) and (min-width: 340px)');

const clamp = n => Math.max(0, Math.min(1, n));
const span = (p, start, end) => clamp((p - start) / (end - start));
const out = t => 1 - (1 - t) ** 3;
const ease = t => t < .5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;
const mix = (a, b, t) => a + (b - a) * t;
const size = (el, w, h) => {
  el.style.width = w + 'px';
  el.style.height = h + 'px';
};

const beats = [[0, .05], [.18, .24], [.42, .46], [.46, .52], [.66, .71], [.73, .78]];
const captions = Array.from(document.querySelectorAll('.caption'), (el, i) => {
  // Keep the complete sentence available to assistive technology and reserve its space.
  const full = document.createElement('span');
  const typed = document.createElement('span');
  full.textContent = el.textContent;
  typed.className = 'typed';
  typed.setAttribute('aria-hidden', 'true');
  el.replaceChildren(full, typed);
  return t => {
    const count = Math.round(t * full.textContent.length);
    el.style.opacity = t > 0 ? 1 : 0;
    typed.classList.toggle('typing', t > 0 && t < 1);
    if (typed.textContent.length !== count) typed.textContent = full.textContent.slice(0, count);
  };
});

// Measured in the 1536 by 1024 hatch drawing.
const lamp = { x: 768, y: 628, radius: 64 };
let width, height, wide, tall, inset, scale, distance;
let progress = 0, target = 0, started, last, frameId;

function layout() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  distance = track.offsetHeight - height;
  const portrait = width / height <= .9;
  const available = width - 2 * parseFloat(getComputedStyle(find('nav')).paddingRight);
  function box(ratio) {
    const w = Math.min(available, (height - (portrait ? 250 : 114)) * ratio);
    const h = w / ratio;
    return { w, h, x: (width - w) / 2, y: (height - h) / 2 + 12 };
  }
  wide = box(portrait ? 1 / 1.32 : 1.5);
  tall = box(portrait ? 1 / 1.35 : .72);
  size(walk, wide.w, wide.h);
  size(steps, wide.w, wide.h);
  inset = slip.offsetWidth * 1.05;
  scale = Math.max(wide.w / 1536, wide.h / 1024);
  size(camera, 1536 * scale, 1024 * scale);
  camera.style.left = (wide.w / 2 - lamp.x * scale) + 'px';
  camera.style.transformOrigin = lamp.x * scale + 'px ' + lamp.y * scale + 'px';
}

function draw(p, intro) {
  const open = out(span(intro, 0, .46));
  const leave = ease(span(p, .28, .38));
  walk.style.clipPath = open < 1 ? `inset(0 0 ${100 * (1 - open)}% 0)` : '';
  walk.style.transform = `translate(${wide.x}px, ${wide.y - leave * (wide.y + wide.h + 50)}px) rotateX(${32 * leave}deg)`;
  title.style.opacity = out(span(intro, .3, .74));
  agent.style.transform = `scale(${1.3 - .18 * out(intro) - .12 * ease(span(p, 0, .1))})`;
  const handIn = out(span(p, .07, .13));
  slip.style.transform = `translateX(${(handIn - 1) * (wide.x + inset * 1.3)}px) rotate(${10 * handIn - 12}deg)`;

  // The inset and full portrait are the same frame, with a continuous crop.
  const faceIn = out(span(p, .14, .2));
  const grow = ease(span(p, .3, .42));
  const exit = ease(span(p, .55, .62));
  const x = mix(width + inset, wide.x + wide.w - inset + Math.min(inset * .2, wide.x - 8), faceIn);
  const y = wide.y + wide.h * .37;
  size(face, mix(inset, tall.w, grow), mix(inset * 1.25, tall.h, grow));
  face.style.transform = `translate(${mix(x, tall.x, grow)}px, ${mix(y, tall.y, grow) - exit * (tall.y + tall.h + 60)}px) rotate(${3 * (1 - grow)}deg) rotateX(${exit * 28}deg)`;
  clerk.style.transform = `scale(${2 - grow})`;

  // Start the hatch while the portrait is still leaving, even on tall screens.
  const enter = out(span(p, .57, .68));
  steps.style.transform = `translate(${wide.x}px, ${mix(height + 50, wide.y, enter)}px) rotateX(${(enter - 1) * 18}deg)`;
  clock.style.transform = `translateY(${100 * (1 - out(span(p, .61, .74)))}%)`;
  const leverIn = out(span(p, .71, .77));
  lever.style.transform = `translateX(${(1 - leverIn) * (wide.x + inset * 1.3)}px) rotate(${12 - 10 * leverIn}deg)`;

  // Move the lamp to centre as the camera closes in. Expand the ending from that exact point.
  const push = span(p, .8, .93);
  const zoom = 1 + 1.6 * push ** 2;
  const pan = (wide.h / 2 - lamp.y * scale) * push ** 2;
  camera.style.transform = `translateY(${pan}px) scale(${zoom})`;
  const cy = wide.y + lamp.y * scale + pan;
  const flood = ease(span(p, .88, .95));
  const far = Math.hypot(width / 2, Math.max(cy, height - cy)) + 2;
  const radius = mix(lamp.radius * scale * zoom, far, flood);
  ending.style.clipPath = `circle(${p < .88 ? 0 : radius}px at 50% ${cy}px)`;
  const reveal = out(span(p, .94, .99));
  ending.firstElementChild.style.opacity = reveal;
  ending.firstElementChild.style.transform = `translateY(${24 * (1 - reveal)}px)`;
  stage.classList.toggle('done', flood === 1);
  counter.style.color = flood === 1 ? 'var(--cream)' : '';
  counter.style.background = flood > 0 && flood < 1 ? 'var(--paper)' : '';
  const chapter = p < .38 ? 'I' : p < .6 ? 'II' : 'III';
  counter.textContent = `Ch. ${chapter} / III`;
  hint.style.opacity = span(intro, .78, 1) * (1 - span(p, .01, .05));
  captions.forEach((type, i) => type(Math.max(span(p, ...beats[i]), i === 0 ? span(intro, .5, 1) : 0)));
}

function frame(now) {
  const intro = clamp((now - started) / 2100);
  progress = mix(progress, target, 1 - Math.exp(-(now - last) / 125));
  last = now;
  if (Math.abs(target - progress) < .0001) progress = target;
  draw(progress, intro);
  frameId = intro < 1 || progress !== target ? requestAnimationFrame(frame) : 0;
}

function scroll() {
  target = clamp(-track.getBoundingClientRect().top / distance);
  if (!frameId && progress !== target) {
    last = performance.now();
    frameId = requestAnimationFrame(frame);
  }
}

function resize() {
  layout();
  scroll();
  progress = target;
  draw(progress, clamp((performance.now() - started) / 2100));
}

function setup() {
  track.classList.toggle('moving', motion.matches);
  if (motion.matches) {
    started = last = performance.now();
    frameId = requestAnimationFrame(frame);
    resize();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
  } else {
    cancelAnimationFrame(frameId);
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('resize', resize);
    stage.classList.remove('done');
    track.querySelectorAll('[style]').forEach(el => el.removeAttribute('style'));
    track.querySelectorAll('.typing').forEach(el => el.classList.remove('typing'));
  }
}

// The ending stays in the tab order; bring it into view when it takes focus.
ending.addEventListener('focusin', () => {
  if (!motion.matches) return;
  stage.scrollTop = stage.scrollLeft = 0;
  window.scrollTo(0, scrollY + track.getBoundingClientRect().top + distance);
});

motion.addEventListener('change', setup);
setup();

// The same worker play.html registers (scope /). Chrome shows its install prompt only once a worker is registered,
// and the installed app now opens here. The Update notice stays in the game; a waiting worker just waits.
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const register = () => navigator.serviceWorker.register('sw.js').catch(() => {}); // the page works without it
  // the 7 MB precache waits for the page load and an idle moment, so it never competes with the scroll comic
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(register) : setTimeout(register, 2000));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}
