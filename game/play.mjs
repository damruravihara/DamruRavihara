// Runs the header: counts swats, burns the coil, redraws header.svg and the score in README.md.
// `node game/play.mjs`       update the files, remember which issues were counted
// `node game/play.mjs close` thank people and close those issues (after the push succeeded)
import { readFileSync, writeFileSync } from 'node:fs';
import { draw } from './anime.mjs';

const { GITHUB_TOKEN, GITHUB_REPOSITORY = 'damruravihara/DamruRavihara' } = process.env;
const API = process.env.GITHUB_API_URL ?? 'https://api.github.com';
const [OWNER] = GITHUB_REPOSITORY.split('/');
const COIL_DAYS = 7;
const BOSS_DAYS = 10;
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

const idleBefore = state.idle;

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

// The hit and comeback scenes stay up until the next nightly run.
const nightly = process.env.GITHUB_EVENT_NAME === 'schedule';
if (counted.length) state.fresh = true;
else if (nightly) state.fresh = false;
if (idleBefore >= BOSS_DAYS && state.idle < COIL_DAYS) state.comeback = true;
else if (nightly || counted.length) state.comeback = false;

writeFileSync('game/state.json', JSON.stringify(state, null, 2) + '\n');
writeFileSync('header.svg', draw(state));

const md = readFileSync('README.md', 'utf8');
const block = /<!--score-->[\s\S]*<!--\/score-->/;
if (!block.test(md)) throw new Error('README.md has lost its <!--score--> markers');
writeFileSync('README.md', md.replace(block, () => `<!--score-->\n${score(state)}\n<!--/score-->`));

function score({ swats, last, idle, fresh, comeback }) {
  const link = `https://github.com/${GITHUB_REPOSITORY}/issues/new?title=swat&body=Press+the+green+button+to+swing.`;
  const left = COIL_DAYS - idle;
  const title =
    comeback ? 'He Pushed One Commit' : !swats ? 'It Begins' : fresh && swats % 5 === 0 ? 'That Was It?' : 'It Came Back';
  const episode =
    idle >= BOSS_DAYS ? 'Final Episode: It Got Bigger.'
    : left <= 0 ? 'Final Episode: The Swarm.'
    : `Episode ${Math.max(1, swats)}: ${title}${title.endsWith('?') ? '' : '.'}`;
  const guest = swats ? ` Guest star: [${last}](https://github.com/${last}).` : '';
  const coil =
    left <= 0
      ? `The coil burned out because I haven't pushed code in ${idle} days. They're winning.`
      : `The coil in the sky burns down when I don't push code. It has ${left} ${left === 1 ? 'day' : 'days'} left. After that, the swarm.`;
  return `**${episode}**${guest} **[Swat the mosquito](${link})** to star in the next one.\n\n${coil}`;
}
