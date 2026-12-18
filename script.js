// Mod cards. Download counts are a CurseForge snapshot from December 2026;
// dates are each mod's first file upload on CurseForge.
const mods = [
  ['iron-generators', 'Iron Generators', '4.3M', 'Power generators, from Stone to Netherite.', '2021-02-14'],
  ['inzhefop-core', "inzhefop's Core", '3.1M', 'Core library for my mods, with debugging tools and utilities.', '2021-01-07'],
  ['extra-utilities-reborn', 'Extra Utilities Reborn', '879.8K', 'Extra Utilities, reimagined for modern modded Minecraft.', '2022-08-05'],
  ['avaritia-furnace', 'Avaritia Furnace', '615.8K', 'An incredible furnace in the style of the Avaritia mod.', '2020-10-30'],
  ['draconic-machinery', 'Draconic Machinery', '591.9K', 'Unofficial Draconic Evolution addon with more tech.', '2021-11-20'],
  ['mekanism-matter', 'Mekanism Matter', '441.2K', 'Unofficial Mekanism addon: energy ⬌ matter conversion.', '2021-03-13'],
  ['quantum-quarry-plus', 'Quantum Quarry Plus', '407.9K', 'A quarry that mines from a contained dimension.', '2020-08-08'],
  ['ultimate-solar-panels', 'Ultimate Solar Panels', '38.1K', 'Advanced and Super Solar Panels combined into one mod.', '2020-12-30'],
  ['advanced-crop-procession', 'Advanced Crop Procession', '845', 'Do more with your crops, the scientific way.', '2021-08-13'],
  ['eco-craft', 'Ecocraft Evolution', '505', 'CurseForge x MCreator project.', '2022-03-18'],
];
document.getElementById('modlist').innerHTML = mods.map(([slug, name, label, text, date]) => `
  <li class="reveal"><a class="card mod" href="https://www.curseforge.com/minecraft/mc-mods/${slug}">
    <img src="assets/${slug}.png" alt="" width="64" height="64" loading="lazy">
    <div><h3>${name}</h3><p>${text}</p></div>
    <div class="dl"><span><b>${label}</b>downloads</span><time datetime="${date}">${new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</time></div>
  </a></li>`).join('');

// Fade in on scroll
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }));
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}


// Heavensent screenshots: images load only once they are about to be shown
const slides = document.querySelector('.slides');
const shots = [5, 3, 4, 1, 6, 2].map(n => {
  const d = slides.appendChild(document.createElement('div'));
  d.dataset.src = `assets/heavensent/${n}.webp`;
  return d;
});
let shot = 0;
function show(i) {
  shots[shot].classList.remove('on');
  shot = (i + shots.length) % shots.length;
  const load = d => d.style.backgroundImage = `url(${d.dataset.src})`;
  load(shots[shot]);
  load(shots[(shot + 1) % shots.length]);
  shots[shot].classList.add('on');
}
document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => show(shot + +b.dataset.step)));
show(0);

// Top background: drifting blocks that turn into a network of nodes
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const field = document.getElementById('field'), f = field.getContext('2d');
let w, h, dots = [], lastWidth = 0;
function draw() {
  f.clearRect(0, 0, w, h);
  dots.forEach((a, i) => {
    const mix = a.x / w, s = 10 - mix * 6;
    f.fillStyle = `rgba(255,${70 + mix * 50 | 0},36,.45)`;
    f.beginPath();
    f.roundRect ? f.roundRect(a.x - s / 2, a.y - s / 2, s, s, mix * s / 2) : f.rect(a.x - s / 2, a.y - s / 2, s, s);
    f.fill();
    if (mix > .4) dots.slice(i + 1).forEach(b => {
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (b.x > w * .4 && dist < 120) {
        f.strokeStyle = `rgba(255,90,40,${(1 - dist / 120) * .35})`;
        f.beginPath(); f.moveTo(a.x, a.y); f.lineTo(b.x, b.y); f.stroke();
      }
    });
  });
}
function resize() {
  if (innerWidth === lastWidth) return;
  lastWidth = innerWidth;
  w = field.clientWidth; h = field.clientHeight;
  const d = devicePixelRatio || 1;
  field.width = w * d; field.height = h * d; f.setTransform(d, 0, 0, d, 0, 0);
  dots = Array.from({ length: Math.max(24, Math.min(70, w / 14 | 0)) }, () => ({
    x: Math.random() * w, y: Math.random() * h, v: .1 + Math.random() * .25 }));
  draw();
}
addEventListener('resize', resize);
resize();
if (!reduced) (function tick() {
  if (scrollY < h) {
    dots.forEach(p => { p.x = (p.x + p.v) % w; });
    draw();
  }
  requestAnimationFrame(tick);
})();
