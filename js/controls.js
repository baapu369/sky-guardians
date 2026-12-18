// Keyboard, touch joystick and up/down buttons for flying Breeze
const keys = new Set();
export const input = { x: 0, z: 0, y: 0, enabled: false };
const joy = { x: 0, z: 0, active: false };
const hold = { up: false, down: false };

addEventListener('keydown', e => {
  if (e.target && /input|textarea/i.test(e.target.tagName)) return;
  keys.add(e.key.toLowerCase());
  if (input.enabled && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

export function bindTouch() {
  if (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) document.body.classList.add('touch');
  const pad = document.getElementById('joy'), knob = pad.querySelector('.knob');
  let id = null;
  const move = e => {
    const r = pad.getBoundingClientRect();
    let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let dz = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const m = Math.hypot(dx, dz); if (m > 1) { dx /= m; dz /= m; }
    joy.x = dx; joy.z = dz; joy.active = true;
    knob.style.transform = `translate(${dx * 35}px, ${dz * 35}px)`;
  };
  pad.addEventListener('pointerdown', e => { id = e.pointerId; pad.setPointerCapture(id); move(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
  const end = () => { id = null; joy.x = joy.z = 0; joy.active = false; knob.style.transform = ''; };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  for (const [btn, k] of [['upBtn', 'up'], ['downBtn', 'down']]) {
    const b = document.getElementById(btn);
    b.addEventListener('pointerdown', e => { hold[k] = true; b.setPointerCapture(e.pointerId); });
    const off = () => (hold[k] = false);
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  }
}

// extra hold sources for other screens (e.g. climb buttons in the panel)
export function holdButton(el, k) {
  el.addEventListener('pointerdown', e => { hold[k] = true; try { el.setPointerCapture(e.pointerId); } catch (x) { /* */ } e.preventDefault(); });
  const off = () => (hold[k] = false);
  el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
  el.addEventListener('pointerleave', off);
}

export function readInput() {
  const k = keys;
  let x = 0, z = 0, y = 0;
  if (k.has('arrowleft') || k.has('a')) x -= 1;
  if (k.has('arrowright') || k.has('d')) x += 1;
  if (k.has('arrowup') || k.has('w')) z -= 1;
  if (k.has('arrowdown') || k.has('s')) z += 1;
  if (k.has('r') || k.has('e') || k.has(' ') || k.has('pageup') || hold.up) y += 1;
  if (k.has('f') || k.has('q') || k.has('shift') || k.has('pagedown') || hold.down) y -= 1;
  if (joy.active) { x += joy.x; z += joy.z; }
  input.x = Math.max(-1, Math.min(1, x)); input.z = Math.max(-1, Math.min(1, z)); input.y = Math.max(-1, Math.min(1, y));
  return input;
}
export function releaseAll() { keys.clear(); hold.up = hold.down = false; }
