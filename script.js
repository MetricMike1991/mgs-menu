const items = [
  'Status', 'Equip', 'Item', 'Map', 'Options', 'Codec', 'Tactics', 'Records'
];

const carousel = document.querySelector('.carousel');
let index = 0; // logical selected index
let animating = false;

// Create cards
items.forEach((label, i) => {
  const el = document.createElement('div');
  el.className = 'card';
  el.setAttribute('role','button');
  el.setAttribute('tabindex',0);
  el.dataset.i = i;
  el.innerHTML = `<div class="label">${label}</div>`;
  carousel.appendChild(el);
});

const cards = Array.from(document.querySelectorAll('.card'));
const cardW = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--card-w')) || 360;
const gap = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--gap')) || 36;

function wrapIndex(i){
  const n = cards.length;
  return ((i % n) + n) % n;
}

function minimalOffset(from, to){
  // compute minimal signed offset between two indices on a circle
  const n = cards.length;
  let diff = to - from;
  if(Math.abs(diff) > n/2){
    if(diff > 0) diff -= n; else diff += n;
  }
  return diff;
}

function layout(){
  // For each card, compute its shortest offset relative to the selected index
  cards.forEach((card, i)=>{
    const offset = minimalOffset(index, i);
    const abs = Math.abs(offset);
    const tx = offset * (cardW + gap);
    const ty = Math.max(-20, -abs * 6);
    const rz = offset * -18;
    const scale = Math.max(.7, 1 - abs * 0.12);
    const opacity = abs > 3 ? 0 : 1 - abs * 0.18;

    card.style.transform = `translate3d(${tx}px, ${ty}px, ${-abs * 120}px) rotateY(${rz}deg) scale(${scale})`;
    card.style.opacity = opacity;
    card.classList.remove('card--center','card--side','card--far');
    if(offset===0) card.classList.add('card--center');
    else if(abs===1) card.classList.add('card--side');
    else card.classList.add('card--far');
  });
}

function clamp(v, a, b){return Math.max(a, Math.min(b, v));}

function goTo(target){
  if(animating) return;
  const n = cards.length;
  // accept either a wrapped index or a delta
  let newIndex = Number(target);
  if(isNaN(newIndex)) return;
  // if passed a relative delta like index+1, handle wrapping
  newIndex = wrapIndex(newIndex);
  if(newIndex === index) return;
  animating = true;
  // choose direction that yields minimal visual movement
  // compute minimal signed distance and update logical index accordingly
  const diff = minimalOffset(index, newIndex);
  index = wrapIndex(index + diff);
  layout();
  setTimeout(()=>animating=false, 350);
}

// Controls
window.addEventListener('keydown', e=>{
  if(e.key==='ArrowRight') goTo(index+1);
  if(e.key==='ArrowLeft') goTo(index-1);
});

// Click focus
carousel.addEventListener('click', e=>{
  const card = e.target.closest('.card');
  if(!card) return;
  const i = Number(card.dataset.i);
  goTo(i);
});

// Wheel
let wheelTimeout;
// Debounced wheel handling to avoid rapid repeated events that can trigger layout/paint thrash
let wheelDebounce = 0;
window.addEventListener('wheel', e=>{
  e.preventDefault();
  const now = Date.now();
  if(now - wheelDebounce < 160) return; // ignore very quick successive wheel events
  wheelDebounce = now;
  if(e.deltaY>0) goTo(index+1); else goTo(index-1);
},{passive:false});

// Touch
let startX = 0;
window.addEventListener('touchstart', e=>{ startX = e.touches[0].clientX; });
window.addEventListener('touchend', e=>{
  const dx = e.changedTouches[0].clientX - startX;
  if(Math.abs(dx)>40){ if(dx<0) goTo(index+1); else goTo(index-1); }
});

// Basic gamepad poll
// Poll gamepad with a short cooldown to avoid repeated triggers while holding axis
let lastGamepadMove = 0;
function pollGamepad(){
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for(const p of pads){
    if(!p) continue;
    const now = Date.now();
    // axis 0 horizontal
    const ax = p.axes[0] || 0;
    if(now - lastGamepadMove > 180){
      if(ax > 0.6) { goTo(index+1); lastGamepadMove = now; }
      if(ax < -0.6){ goTo(index-1); lastGamepadMove = now; }
      if(p.buttons[14] && p.buttons[14].pressed){ goTo(index+1); lastGamepadMove = now; }
      if(p.buttons[15] && p.buttons[15].pressed){ goTo(index-1); lastGamepadMove = now; }
    }
  }
  requestAnimationFrame(pollGamepad);
}

// Initial layout
window.addEventListener('resize', layout);
layout();
requestAnimationFrame(pollGamepad);

// Expose for debugging
window.mgs = {cards, goTo};
