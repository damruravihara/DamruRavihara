import { readFileSync } from 'node:fs';
const G = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));
const INK = '#171033';
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const f = (n) => +n.toFixed(1);
function text(set, str, gap = 0) {
  let x = 0, out = '';
  for (const c of str) { const [w, d] = G[set][c]; out += `<path transform="translate(${f(x)})" d="${d}"/>`; x += w + gap; }
  return { out, w: x - gap };
}
const COIL = (() => { let r = 112, x = 112, s = 1, d = 'M112 0'; while (r > 20) { x -= s * 2 * r; d += `A${r} ${r} 0 0 1 ${x} 0`; s = -s; x = x; r -= 9; if (r > 20) { /* spiral in */ } } return d; })();

function cloud(x, y, w, h, seed, [a, b, c]) {
  const r = rng(seed), P = [];
  for (let i = 0; i < 15; i++) { const t = (i + .5) / 15, top = Math.sin(Math.PI * t) ** .8; for (let k = 0; k < 3; k++) { const R = h * (.17 + r() * .13); P.push([x + (t - .5) * w * (1 - k * .16) + r() * 14, y - top * h * (k * .33) - R * .3, R]); } }
  const lay = (col, k, dx, dy) => `<path fill="${col}" d="${P.map(([X, Y, R]) => { const q = f(R * k); return `M${f(X + dx * R - q)} ${f(Y + dy * R)}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0`; }).join('')}"/>`;
  return lay(a, 1, 0, 0) + lay(b, .8, .14, -.17) + lay(c, .5, .34, -.4);
}
function city(seed, y, lo, hi, col, win) {
  const r = rng(seed); let x = -10, d = `M-10 500V${y}`, w = '';
  while (x < 1210) { const bw = 34 + r() * 60, h = lo + r() * (hi - lo), t = y - h; const kind = r();
    if (kind < .55) d += `L${f(x)} ${f(t + 12)}L${f(x + bw / 2)} ${f(t - 6)}L${f(x + bw)} ${f(t + 12)}`;
    else d += `V${f(t)}H${f(x + bw * .3)}V${f(t - 12)}H${f(x + bw * .55)}V${f(t)}H${f(x + bw)}`;
    if (win) for (let i = 0; i < 3; i++) if (r() < .5) w += `M${f(x + 8 + i * 13)} ${f(t + 22 + (i % 2) * 14)}h7v8h-7z`;
    x += bw; }
  return `<path fill="${col}" d="${d}V500Z"/>` + (win ? `<path fill="${win}" d="${w}"/>` : '');
}
function palm(x, y, h, lean, s, col) {
  const X = x + lean, Y = y - h; let fr = '';
  for (const a of [-168, -140, -108, -72, -40, -12, 14, 195]) { const q = a * Math.PI / 180, L = 62 * s, ex = X + Math.cos(q) * L, ey = Y + Math.sin(q) * L * .75 + 26 * s, cx = X + Math.cos(q) * L * .62, cy = Y + Math.sin(q) * L - 8 * s; fr += `M${X} ${Y}Q${f(cx)} ${f(cy - 8 * s)} ${f(ex)} ${f(ey)}Q${f(cx)} ${f(cy + 9 * s)} ${X} ${Y}Z`; }
  return `<path fill="none" stroke="${col}" stroke-width="${8 * s}" d="M${x} ${y}Q${x + lean * .2} ${y - h * .6} ${X} ${Y}"/><path fill="${col}" d="${fr}"/>`;
}
const boss = (dead) => `<g stroke-linecap="round" stroke-linejoin="round">
<g class="wing" stroke="${INK}" stroke-width="2.5"><path fill="#DDF3FF" fill-opacity=".72" d="M4-18C14-84 84-138 156-126C160-82 84-26 12-10Z"/><path fill="#FFFFFF" fill-opacity=".82" d="M-2-20C-18-80 14-146 70-160C92-118 52-46 8-14Z"/><path fill="none" stroke-width="1.6" d="M8-20C46-64 92-100 146-118M20-20C62-46 108-70 142-92M2-22C8-74 32-118 66-150"/></g>
<g fill="none" stroke="${INK}" stroke-width="6"><path d="M12 8L74 0L104 62L132 84M10 14L48 66L42 122L62 146M-2 18L-2 74L18 124L4 152M-12 14L-44 62L-30 116L-50 140"/><path stroke="#F4ECFF" stroke-width="3" stroke-dasharray="7 26" d="M74 0L104 62L132 84M48 66L42 122L62 146M-2 74L18 124L4 152M-44 62L-30 116L-50 140"/></g>
<path fill="#3A2348" stroke="${INK}" stroke-width="4" d="M4-16C52-22 98 12 116 66C80 58 34 44 2 20Z"/>
<path fill="none" stroke="#F4ECFF" stroke-width="6" d="M36-9Q38 14 28 30M58 0Q60 24 50 40M78 14Q80 34 72 49M96 34Q97 46 92 57"/>
<path fill="#FF3B4E" fill-opacity=".85" d="M18 14C48 26 82 44 108 58C76 54 40 42 10 24Z"/>
<path fill="#4A2D5C" stroke="${INK}" stroke-width="4" d="M-30-2C-32-26-10-38 10-30C28-22 28 8 12 20C-6 28-26 18-30-2Z"/><path fill="none" stroke="#F4ECFF" stroke-width="4" d="M-14-22Q2-14 6 8M-2-28Q14-18 16 0"/>
<path fill="none" stroke="${INK}" stroke-width="3" d="M-48-4C-60-24-78-30-92-28M-44-8C-50-30-62-42-76-46M-62-20l-4-10M-72-25l-2-10M-56-28l-9-6"/>
<path fill="${INK}" d="M-52 8L-128 44L-50 20Z"/>
<circle cx="-42" cy="6" r="18" fill="#4A2D5C" stroke="${INK}" stroke-width="4"/>
${dead ? `<circle cx="-46" cy="4" r="11" fill="#fff"/><path fill="none" stroke="${INK}" stroke-width="4" d="M-52-2l12 12M-40-2l-12 12"/>` : `<path fill="#FF2A3F" stroke="${INK}" stroke-width="3" d="M-62-4L-34 0C-32 12-42 18-50 16C-58 14-62 6-62-4Z"/><circle cx="-50" cy="6" r="3.4" fill="#fff"/><path stroke="${INK}" stroke-width="6" d="M-66-8L-32-3"/>`}</g>`;

const UP = `<path fill="#EDE6F7" d="M24-190C46-194 70-204 92-222L104-206C84-184 58-168 34-160Z"/><path fill="#B3A2DA" stroke="none" d="M34-164C58-171 82-186 101-206L97-211C78-194 56-180 32-176Z"/>
<path fill="none" stroke-width="13" d="M100-218L142-240"/><path fill="none" stroke="#FFC933" stroke-width="7" d="M100-218L142-240"/>
<path fill="#D9956B" d="M92-224C98-234 112-234 116-224C120-212 108-202 100-206Z"/>
<g transform="translate(176 -258) rotate(-27)"><ellipse rx="40" ry="29" fill="#FFF7C2" fill-opacity=".35" stroke-width="12"/><ellipse rx="40" ry="29" fill="none" stroke="#FFC933" stroke-width="6"/><path stroke="#FFF6C9" stroke-width="1.8" d="M-28-18V18M-14-26V26M0-28V28M14-26V26M28-18V18M-37-10H37M-39 0H39M-37 10H37"/></g>`;
const DOWN = `<path fill="none" stroke-width="13" d="M60-108L72-62"/><path fill="none" stroke="#FFC933" stroke-width="7" d="M60-108L72-62"/><g transform="translate(82 -26) rotate(75)"><ellipse rx="38" ry="27" fill="#FFF7C2" fill-opacity=".35" stroke-width="12"/><ellipse rx="38" ry="27" fill="none" stroke="#FFC933" stroke-width="6"/><path stroke-width="1.6" d="M-26-18V18M-13-25V25M0-27V27M13-25V25M26-18V18M-35-9H35M-37 0H37M-35 9H35"/></g>
<path fill="#EDE6F7" d="M32-184C52-172 68-146 62-118L44-114C44-134 34-150 20-162Z"/><path fill="#B3A2DA" stroke="none" d="M22-164C36-150 44-134 45-116L51-117C50-140 42-158 28-170Z"/><path fill="#D9956B" d="M63-118C68-104 58-94 48-98C40-100 40-112 45-116Z"/>`;
const hero = (up = true) => `<g stroke-linecap="round" stroke-linejoin="round" stroke="${INK}" stroke-width="3.5">
<g fill="#C9825B"><path d="M-34-62L-46-8L-28-6L-10-60Z"/><path d="M12-60L30-6L48-8L36-64Z"/></g><path fill="#8F4F45" stroke="none" d="M-32-60L-43-9L-37-8L-22-58ZM15-58L31-8L36-9L24-58Z"/>
<path fill="#2F7BFF" d="M-58 1C-56-10-34-12-24-4L-24 3H-56ZM24 3C24-8 46-12 58-3L60 3Z"/>
<path fill="#33307A" d="M-30-116L-42-54L-8-50L2-84L10-50L44-56L30-116Z"/><path fill="#211D55" stroke="none" d="M-28-112L-39-56L-26-55L-14-108ZM4-84L11-53L20-54L12-100Z"/>
<path fill="#EDE6F7" d="M-34-186C-48-160-40-130-52-104C-30-92 14-92 36-102C32-130 42-160 36-188C18-200-16-200-34-186Z"/>
<path fill="#B3A2DA" stroke="none" d="M-33-184C-45-160-38-130-49-105C-38-100-24-97-12-96C-24-122-10-160-20-192ZM10-96C16-108 12-124 24-138C22-122 28-110 34-103Z"/>
<path fill="none" stroke-width="2.5" d="M-12-150Q-4-138-8-120M14-160Q8-146 14-132"/>
<path fill="#EDE6F7" d="M-32-184C-52-172-68-146-62-118L-44-114C-44-134-34-150-20-162Z"/><path fill="#B3A2DA" stroke="none" d="M-34-179C-52-166-64-146-60-120L-53-118C-54-140-44-158-30-168Z"/>
<path fill="#D9956B" d="M-63-118C-68-104-58-94-48-98C-40-100-40-112-45-116Z"/>
${up ? UP : DOWN}
<path fill="#D9956B" stroke-width="3" d="M-10-204V-188Q4-180 16-190V-206Z"/>
<path fill="#EDE6F7" d="M-32-188C-26-210 30-212 34-190C24-172-20-170-32-188Z"/><path fill="#B3A2DA" stroke="none" d="M-28-188C-18-196 16-198 30-190C18-178-16-176-28-188Z"/>
<path fill="#D9956B" d="M4-246C22-250 32-236 30-222C28-208 14-202 2-206Z"/>
<g${up ? ' class="tail"' : ' transform="rotate(-62 -18 -228)"'} fill="#FF3B4E"><path d="M-18-232C-46-246-62-222-98-238C-92-228-88-224-82-222C-58-212-42-228-20-222Z"/><path d="M-18-228C-40-224-50-204-78-206C-72-198-66-194-60-194C-42-196-34-212-16-220Z"/></g>
<path fill="#1C1640" d="M29-240L38-256L25-256L35-279L14-271L15-296L-4-277L-18-301L-22-277L-48-290L-39-266L-68-265L-46-248L-70-234L-44-232L-56-212L-32-218L-32-202L-14-211L-4-200L6-210L15-204L16-226C22-228 27-234 29-240Z"/>
<path fill="#5B4FB0" stroke="none" d="M20-262L12-264L10-284L-4-267L-15-287L-16-266L-34-276L-27-259L-8-256L4-262L12-253Z"/>
<path fill="#FF3B4E" stroke-width="3" d="M-24-238C-6-230 14-232 29-242L30-232C14-222-8-220-26-227Z"/><path fill="#FF3B4E" stroke-width="3" d="M-28-240L-12-232L-26-222Z"/>
<path fill="none" stroke="#C8FFD9" stroke-width="3.5" d="M34-64L42-14${up ? 'M33-184C40-162 31-130 34-106M30-196C48-200 66-208 82-218' : ''}"/></g>`;

export function draw({ swats = 0, idle = 0, fresh = false, comeback = false }) {
  if (comeback || (fresh && idle < 7 && swats % 5 === 0)) return flat(swats, comeback);
  const boss2 = idle >= 10;
  const swarm = idle >= 7, hit = fresh && !swarm;
  const ep = Math.max(1, swats), burnt = Math.min(100, Math.max(3, idle / 7 * 100));
  const sky = swarm ? ['#12060F', '#4A0D22', '#B3202E', '#FF6A3D'] : ['#10184A', '#3E3A8C', '#C0568F', '#FFB07A'];
  const cl = swarm ? ['#5E1428', '#8C1F30', '#D9483C'] : ['#7C4A97', '#D2719B', '#FFC7A3'];
  const r = rng(77);
  const stars = Array.from({ length: 42 }, () => `<circle cx="${f(r() * 1200)}" cy="${f(r() * 190)}" r="${f(.7 + r() * 1.3)}"/>`).join('');
  const T1 = text('t', 'DAMRU', 2), T2 = text('t', 'RAVIHARA', 1), k1 = 452 / T1.w, k2 = 548 / T2.w;
  const title = `<g transform="translate(0 ${f(108 * k1 * .92)}) scale(${f(k1 * 100) / 100})">${T1.out}</g><g transform="translate(-12 ${f(108 * k1 * .92 + 92 * k2 + 4)}) scale(${f(k2 * 100) / 100})">${T2.out}</g>`;
  const E = text('j', swarm ? '最終話' : `第${ep}話`, 4), K = text('j', 'ダムル・ラヴィハラ'.replace('・', ''), 10);
  const rays = hit ? Array.from({ length: 46 }, (_, i) => { const a = i / 46 * 6.283 + r() * .09, w = .012 + r() * .035, q = 150 + r() * 90; return `M${f(980 + Math.cos(a) * q)} ${f(215 + Math.sin(a) * q)}L${f(980 + Math.cos(a - w) * 1300)} ${f(215 + Math.sin(a - w) * 1300)}L${f(980 + Math.cos(a + w) * 1300)} ${f(215 + Math.sin(a + w) * 1300)}Z`; }).join('') : '';
  const burst = (R, q, n, s) => { const z = rng(s); return Array.from({ length: n * 2 }, (_, i) => { const a = i / n * 3.1416, m = (i % 2 ? q : R) * (.86 + z() * .28); return `${i ? 'L' : 'M'}${f(Math.cos(a) * m)} ${f(Math.sin(a) * m)}`; }).join('') + 'Z'; };
  const mini = (x, y, s, i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="hov" style="animation-delay:-${i * .7}s"><use href="#boss"/></g></g>`;
  let roof = ''; for (let i = 0; i < 26; i++) roof += `M${f(560 + i * 15)} 432L${f(470 + i * 22.5)} 500`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" role="img" aria-label="Damru Ravihara as an anime title card: a hero with an electric racket faces a giant mosquito at dusk.">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".38" stop-color="${sky[1]}"/><stop offset=".68" stop-color="${sky[2]}"/><stop offset=".92" stop-color="${sky[3]}"/></linearGradient>
<radialGradient id="glow"><stop offset=".3" stop-color="#C8FFD9" stop-opacity=".55"/><stop offset="1" stop-color="#C8FFD9" stop-opacity="0"/></radialGradient>
<clipPath id="card"><rect width="1200" height="500" rx="14"/></clipPath><path id="coil" d="${COIL}"/><linearGradient id="haze" x2="0" y2="1"><stop stop-color="#B3202E" stop-opacity="0"/><stop offset=".75" stop-color="#FF6A3D" stop-opacity=".85"/></linearGradient>${swarm ? `<g id="boss">${boss(false)}</g>` : ''}</defs>
<style>.wing{animation:w .1s linear infinite alternate}@keyframes w{to{transform:scaleY(.72) skewX(6deg)}}.hov{animation:h 2.6s ease-in-out infinite alternate}@keyframes h{from{transform:translate(0,-9px)}to{transform:translate(-6px,9px)}}.tail{transform-origin:-18px -228px;animation:t .7s ease-in-out infinite alternate}@keyframes t{from{transform:rotate(-7deg) scaleX(.96)}to{transform:rotate(9deg) scaleX(1.06)}}.d1{animation:d 70s linear infinite alternate}.d2{animation:d 45s linear infinite alternate-reverse}@keyframes d{from{transform:translateX(-26px)}to{transform:translateX(26px)}}.z{animation:z .5s steps(2) infinite}.z2{animation-delay:-.25s}@keyframes z{50%{opacity:0}}.sm{animation:s 5s ease-out infinite;opacity:0}@keyframes s{25%{opacity:.8}100%{opacity:0;transform:translateY(-40px)}}.tw{animation:k 3s ease-in-out infinite alternate}@keyframes k{to{opacity:.35}}.ry{animation:z .24s steps(2) infinite}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<g clip-path="url(#card)"><rect width="1200" height="500" fill="url(#sky)"/>
<g class="tw" fill="#fff" opacity=".85">${stars}</g>
<g class="d1">${cloud(330, 420, 620, 190, 9, cl)}${cloud(1090, 440, 520, 250, 31, cl)}</g><g class="d2">${cloud(720, 445, 420, 130, 5, cl)}</g>
${swarm ? '' : '<circle cx="1000" cy="170" r="215" fill="url(#glow)"/>'}
<g transform="translate(1000 170)" fill="none" stroke-linecap="round"><use href="#coil" stroke="${swarm ? '#3A0A1A' : '#8C93C9'}" stroke-opacity="${swarm ? .8 : .45}" stroke-width="10"/>
${swarm ? '' : `<path pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="-${f(burnt)}" d="${COIL}" stroke="#C8FFD9" stroke-width="10"/><g><animateMotion dur="9s" repeatCount="indefinite" calcMode="linear" keyPoints="${burnt / 100};${burnt / 100}" keyTimes="0;1"><mpath href="#coil"/></animateMotion><circle r="15" fill="#FF7A3D" fill-opacity=".45" stroke="none"/><circle r="8" fill="#FF4A2A" stroke="none"/><circle r="4" fill="#FFE9A8" stroke="none"/><path class="sm" stroke="#fff" stroke-width="4" d="M0-14c-10-14 10-22 0-38s8-20 2-32"/></g>`}</g>
${boss2 ? `<g class="ry2" fill="#FFD9A0" fill-opacity=".16"><path d="M250 460L560-10H680L270 460Z"/><path d="M1120 460L760-10H860L1140 460Z"/></g><g transform="translate(925 205)"><g class="hov"><g transform="scale(2.35)"><use href="#boss"/></g></g></g><rect y="250" width="1200" height="250" fill="url(#haze)"/>` : ''}
${city(12, 440, 24, 74, swarm ? '#3D0C1E' : '#5A3A86')}${city(41, 474, 26, 78, swarm ? '#240713' : '#2E2360', '#FFD27A')}
${palm(1150, 500, 170, -26, 1.1, INK)}${palm(1096, 500, 116, 18, .8, INK)}${palm(52, 500, 96, 14, .8, INK)}
<g fill="none" stroke="${INK}"><path stroke-width="9" d="M446 500V318"/><path stroke-width="6" d="M414 336H478M420 356H472"/><path stroke-width="2" d="M416 334Q200 372-10 318M476 334Q820 420 1210 286M424 354Q200 396-10 344M470 354Q820 446 1210 318"/></g>
${hit ? `<path class="ry" fill="#fff" fill-opacity=".9" d="${rays}"/>` : ''}
<path fill="${INK}" d="M470 500L560 430H950L1040 500Z"/><path stroke="#453A86" stroke-width="2.5" d="${roof}"/><path fill="none" stroke="#6D5CB8" stroke-width="7" stroke-linecap="round" d="M556 431H954"/>
${boss2 ? [[560, 300, .16], [1120, 60, .2], [420, 330, .14], [700, 70, .18], [1150, 330, .16]].map((m, i) => mini(...m, i)).join('') : swarm
  ? [[880, 150, .55], [1080, 110, .7], [1130, 300, .5], [965, 262, .95], [640, 70, .36], [790, 60, .42], [1010, 40, .3], [600, 330, .3], [1160, 190, .32], [330, 385, .3], [130, 400, .36]].map((m, i) => mini(...m, i)).join('')
  : hit ? `<g transform="translate(985 215)"><path fill="#FF3B4E" stroke="${INK}" stroke-width="5" d="${burst(190, 112, 15, 3)}"/><path fill="#FFE14D" d="${burst(150, 92, 15, 8)}"/><path fill="#fff" d="${burst(112, 72, 13, 5)}"/><g transform="translate(8 6) rotate(38) scale(.92 .8)">${boss(true)}</g></g>`
  : `<g transform="translate(1024 216)"><g class="hov">${boss(false)}</g></g>`}
<g transform="translate(${boss2 ? '640 430) scale(.5' : '730 430'})">${hero()}</g>
${swarm ? '' : `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path class="z" stroke="#FFF36B" stroke-width="5" d="M930 140l14 14-10 6 18 16M868 168l-10-14 12-2-8-16M918 208l16 6-6 8 16 10"/><path class="z z2" stroke="#fff" stroke-width="4" d="M890 124l4-18 8 8 6-18M942 178l18-6-4 12 16-2M876 206l-14 8 6 8-14 8"/></g>`}
<g transform="translate(58 44) rotate(-4) skewX(-9)" stroke-linejoin="round"><g fill="${INK}" stroke="${INK}" stroke-width="15" transform="translate(7 8)">${title}</g><g fill="#FF3B4E" stroke="${INK}" stroke-width="13">${title}</g><g fill="#FF3B4E" transform="translate(4 5)">${title}</g><g fill="#fff">${title}</g></g>
<g transform="translate(58 356) rotate(-4) skewX(-9)"><path fill="#FF3B4E" stroke="${INK}" stroke-width="4" d="M-14-37H${f(E.w * .36 + 14)}V11H-14Z"/><g fill="#fff" transform="scale(.36)">${E.out}</g><g transform="translate(${f(E.w * .36 + 34)} -4) scale(.24)"><g fill="${INK}" stroke="${INK}" stroke-width="22" stroke-linejoin="round">${K.out}</g><g fill="#fff">${K.out}</g></g></g>
</g></svg>
`;
}

// Every fifth swat, and whenever a commit beats the boss: no fight, no effects, just going home.
function flat(swats, giant) {
  const A = text('t', 'DAMRU', 4), B = text('t', 'RAVIHARA', 4), T = { out: `${A.out}<g transform="translate(${A.w + 44})">${B.out}</g>` }, E = text('j', `第${Math.max(1, swats)}話`, 4);
  const k = giant ? 1.75 : .34, x = giant ? 890 : 905;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" role="img" aria-label="Damru Ravihara. The mosquito is already on the floor and the hero is walking home.">
<style>.walk{animation:b .9s ease-in-out infinite alternate}@keyframes b{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg) translateY(-3px)}}.leg{transform-origin:12px 14px;animation:l 4s steps(1) infinite}@keyframes l{0%,86%,94%{transform:none}90%,97%{transform:rotate(5deg)}}.leaf{animation:f 14s linear infinite}@keyframes f{from{transform:translate(1240px,330px) rotate(0)}to{transform:translate(-60px,425px) rotate(-900deg)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect width="1200" height="500" rx="14" fill="#F6F1E4"/>
<path stroke="${INK}" stroke-width="4" stroke-linecap="round" d="M60 430H1140"/>
<g transform="translate(60 92) scale(.36)" fill="${INK}">${T.out}</g><g transform="translate(60 142) scale(.3)" fill="${INK}">${E.out}</g>
<ellipse cx="430" cy="436" rx="66" ry="6" fill="${INK}" fill-opacity=".14"/><g transform="translate(430 430) scale(-1 1)"><g class="walk">${hero(false)}</g></g>
<g transform="translate(${x} ${430 - 27 * k}) scale(${k} ${-k})"><g class="leg">${boss(true).replace('class="wing"', 'transform="scale(1.15 .3)"')}</g></g>
<path class="leaf" fill="#8FA36B" stroke="${INK}" stroke-width="2" d="M-14 0C-6-10 8-10 16 0C8 8-6 8-14 0ZM-14 0H16"/>
</svg>
`;
}
