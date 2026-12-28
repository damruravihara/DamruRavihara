// Runs the header: counts swats, burns the coil, redraws header.svg and the score in README.md.
// `node game/play.mjs`       update the files, remember which issues were counted
// `node game/play.mjs close` thank people and close those issues (after the push succeeded)
import { readFileSync, writeFileSync } from 'node:fs';

const { GITHUB_TOKEN, GITHUB_REPOSITORY = 'damruravihara/DamruRavihara' } = process.env;
const API = process.env.GITHUB_API_URL ?? 'https://api.github.com';
const [OWNER] = GITHUB_REPOSITORY.split('/');
const COIL_DAYS = 7;
const PENDING = `${process.env.RUNNER_TEMP ?? '/tmp'}/swats.json`;

async function gh(path, method = 'GET', body) {
  const res = await fetch(API + path, {
    method,
    headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status}`);
  return res.json();
}

if (process.argv[2] === 'close') {
  for (const { number, total } of JSON.parse(readFileSync(PENDING, 'utf8'))) {
    await gh(`/repos/${GITHUB_REPOSITORY}/issues/${number}/comments`, 'POST', {
      body: `Splat. That's number ${total}. It has already come back.`,
    });
    await gh(`/repos/${GITHUB_REPOSITORY}/issues/${number}`, 'PATCH', { state: 'closed' });
  }
  process.exit();
}

const state = JSON.parse(readFileSync('game/state.json', 'utf8'));

// Every open "swat" issue counts, so none are lost when several arrive at once.
const open = await gh(`/repos/${GITHUB_REPOSITORY}/issues?state=open&sort=created&direction=asc&per_page=100`);
const swats = open.filter((i) => !i.pull_request && i.title.trim().toLowerCase() === 'swat');
const counted = swats.map((i) => {
  state.swats += 1;
  if (/^[a-z\d-]+$/i.test(i.user.login)) state.last = i.user.login;
  return { number: i.number, total: state.swats };
});
writeFileSync(PENDING, JSON.stringify(counted));

try {
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;
  const { data } = await gh('/graphql', 'POST', { query, variables: { login: OWNER } });
  const days = data.user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  const last = days.findLastIndex((d) => d.contributionCount > 0);
  state.idle = last < 0 ? days.length : days.length - 1 - last;
} catch (e) {
  console.warn('Kept the old coil:', e.message);
}

writeFileSync('game/state.json', JSON.stringify(state, null, 2) + '\n');
writeFileSync('header.svg', draw(state));

const md = readFileSync('README.md', 'utf8');
const block = /<!--score-->[\s\S]*<!--\/score-->/;
if (!block.test(md)) throw new Error('README.md has lost its <!--score--> markers');
writeFileSync('README.md', md.replace(block, () => `<!--score-->\n${score(state)}\n<!--/score-->`));

function score({ swats, last, idle }) {
  const link = `https://github.com/${GITHUB_REPOSITORY}/issues/new?title=swat&body=Press+the+green+button+to+swing.`;
  const times = swats === 1 ? 'once' : `${swats} times`;
  const hit = swats
    ? `Swatted ${times}, most recently by [${last}](https://github.com/${last}). It came back.`
    : 'Nobody has got it yet.';
  const left = COIL_DAYS - idle;
  const coil =
    left <= 0
      ? `The coil burned out because I haven't pushed code in ${idle} days. They're winning.`
      : `The coil burns down when I don't push code. It has ${left} ${left === 1 ? 'day' : 'days'} left.`;
  return `**[Swat the mosquito](${link})**. ${hit}\n\n${coil}`;
}

function draw({ swats, idle }) {
  const burnt = Math.min(100, Math.max(3, (idle / COIL_DAYS) * 100)).toFixed(1);
  const lit = idle < COIL_DAYS;
  const COIL = 'M1164 215A142 142 0 0 1 880 215A131 131 0 0 1 1142 215A120 120 0 0 1 902 215A109 109 0 0 1 1120 215A98 98 0 0 1 924 215A87 87 0 0 1 1098 215A76 76 0 0 1 946 215A65 65 0 0 1 1076 215A54 54 0 0 1 968 215A43 43 0 0 1 1054 215A32 32 0 0 1 990 215';
  const FLIGHTS = [
    ['16s', '0;0;1', '0;.28;1', 'M508 46C560 -10 660 30 740 70S850 190 760 210S640 170 660 110S780 60 700 40S400 20 300 44S150 60 120 40S330 10 420 30S490 60 508 46'],
    ['13s', '0;1', '0;1', 'M700 120C780 60 860 60 1000 40S1170 90 1100 200S900 330 850 380S780 180 700 120'],
    ['19s', '0;1', '0;1', 'M100 395C300 370 500 410 800 385S1100 420 1120 340S900 400 600 392S180 415 100 395'],
    ['11s', '0;1', '0;1', 'M1020 215C1090 150 1160 260 1040 300S880 280 930 190S980 260 1020 215'],
    ['17s', '0;1', '0;1', 'M60 40C200 60 420 20 640 50S860 130 800 190S660 130 620 60S260 30 60 40'],
  ];
  const flies = FLIGHTS.slice(0, lit ? 1 : Math.min(5, 3 + idle - COIL_DAYS));
  const fly = ([dur, points, times, path]) => `<g><animateMotion dur="${dur}" repeatCount="indefinite" calcMode="linear" keyPoints="${points}" keyTimes="${times}" path="${path}"/>
<g transform="scale(1.2)"><g fill="none" stroke="#2B0D1A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M-4 0l-9-12-8 30M2 0l2-11 4 29M7 0l9-9 5 27M17-3l19 13"/><path stroke-width="8" d="M-26 7L-2-1"/><path stroke="#F4A9B8" stroke-width="2.4" d="M-20 1l3 8M-12-2l3 8"/><circle cx="4" cy="-3" r="5" fill="#2B0D1A"/><circle cx="14" cy="-3" r="3.4" fill="#2B0D1A"/></g>
<path class="w" fill="#FFF1F3" stroke="#2B0D1A" stroke-width="1.6" d="M2-7C-6-34-30-38-36-30S-14-9 2-7ZM4-7C8-34-8-46-16-42S-6-14 4-7Z"/></g></g>`;

  // The last ten swats leave a mark, always in the empty space around the name.
  const SPOTS = [[690, 130], [800, 60], [110, 398], [620, 60], [840, 385], [330, 402], [760, 175], [1160, 50], [560, 396], [870, 70]];
  const splats = Array.from({ length: Math.min(swats, 10) }, (_, k) => {
    const n = swats - 1 - k;
    const [x, y] = SPOTS[n % 10];
    return `<g transform="translate(${x} ${y}) rotate(${(n * 77) % 360}) scale(${0.75 + (n % 3) * 0.15})"><path fill="#B3173F" d="M0-17C5-13 6-9 13-12S17-4 14 1 23 9 15 12 5 11 3 18-7 15-9 10-21 9-16 1-18-10-10-10-5-21 0-17Z"/><g fill="#B3173F"><circle cx="25" cy="-13" r="3.5"/><circle cx="-23" cy="17" r="2.6"/><circle cx="8" cy="27" r="2.8"/></g><path stroke="#2B0D1A" stroke-width="2.4" stroke-linecap="round" fill="none" d="M-9-3L8 4M-3 0L-6 10M2 1L7-9M5 3L13 8"/></g>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 430" role="img" aria-label="Damru Ravihara, with a mosquito problem.">
<style>.s{animation:s 5s ease-out infinite;opacity:0}.t{animation-delay:1.7s}.v{animation-delay:3.4s}@keyframes s{0%{opacity:0;transform:translateY(12px)}25%{opacity:.75}100%{opacity:0;transform:translateY(-46px)}}.w{animation:w .09s linear infinite alternate}@keyframes w{to{transform:scaleY(.35)}}</style>
<rect width="1200" height="430" rx="14" fill="#F4A9B8"/>
${splats}
<g fill="none" stroke-linejoin="round" stroke-linecap="round">
<path transform="translate(0 30) scale(.87)" stroke="#2B0D1A" stroke-width="27" d="M72 72V194H102A54 61 0 0 0 102 72ZM190 194L236 72L282 194M210 160H262M316 194V72L368 148L420 72V194M463 194V72H507A33 34 0 0 1 507 140H463M505 140L541 194M584 72V153A41 41 0 0 0 666 153V72M72 360V238H116A33 34 0 0 1 116 306H72M114 306L150 360M184 360L230 238L276 360M204 326H256M292 238L338 360L384 238M427 238V360M470 238V360M548 238V360M470 299H548M582 360L628 238L674 360M602 326H654M708 360V238H752A33 34 0 0 1 752 306H708M750 306L786 360M820 360L866 238L912 360M840 326H892"/>
<path id="c" stroke="#E58FA2" stroke-width="13" d="${COIL}"/>
${lit ? `<path stroke="#17603F" stroke-width="13" pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="-${burnt}" d="${COIL}"/>` : ''}
</g>
${lit ? `<g><animateMotion dur="9s" repeatCount="indefinite" calcMode="linear" keyPoints="${burnt / 100};${burnt / 100}" keyTimes="0;1"><mpath href="#c"/></animateMotion>
<circle r="9" fill="#E8391D"/><circle r="4" fill="#FFD66B"/>
<g fill="none" stroke="#FFF1F3" stroke-width="5" stroke-linecap="round"><path class="s" d="M0-14c-12-14 12-24 0-40s10-22 2-36"/><path class="s t" d="M4-14c12-14-10-24 2-38s-10-20-2-34"/><path class="s v" d="M-3-14c-10-12 10-22 0-36s8-20 0-32"/></g></g>` : ''}
${flies.map(fly).join('\n')}
</svg>
`;
}
