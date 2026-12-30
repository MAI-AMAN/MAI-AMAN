// Lists my merged pull requests in other people's repositories in README.md, between the open-source markers.
// Runs on a schedule from .github/workflows/open-source.yml. By hand: node generator/open-source.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const user = 'MAI-AMAN';
const show = 10;
// Optional nicer wording. A pull request that isn't here uses its repository name and title.
const wording = {
  'https://github.com/jenkinsci/resources-ai-chatbot-plugin/pull/664':
    ['Jenkins AI chatbot plugin', 'fixed "does not require" being stored as a dependency'],
};

const file = new URL('../README.md', import.meta.url);
const [start, end] = ['<!-- open-source:start -->', '<!-- open-source:end -->'];
const headers = { accept: 'application/vnd.github+json', 'user-agent': 'profile-readme' };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const items = [];
for (let page = 1; ; page++) {
  const q = encodeURIComponent(`author:${user} -user:${user} is:pr is:merged is:public`);
  const res = await fetch(`https://api.github.com/search/issues?q=${q}&per_page=100&page=${page}`, { headers });
  if (!res.ok) throw new Error(`GitHub search failed: ${res.status}`);
  const data = await res.json();
  if (data.incomplete_results) throw new Error('GitHub returned incomplete results; README left as it was');
  items.push(...data.items);
  if (data.items.length < 100 || items.length >= 1000) break;
}
// Merged work doesn't disappear, so an empty answer means something went wrong.
if (!items.length) throw new Error('No merged pull requests found; README left as it was');
items.sort((a, b) => b.pull_request.merged_at.localeCompare(a.pull_request.merged_at));

const text = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/[\\`*_[\]~|@#]/g, c => `&#${c.charCodeAt(0)};`);
// "fix(graph): skip x" reads better as "Skip x"
const tidy = s => { const t = s.replace(/^\w+(\([^)]*\))?!?:\s+/, ''); return t[0].toUpperCase() + t.slice(1); };
const month = d => new Date(d).toLocaleString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

const lines = items.slice(0, show).map(pr => {
  const [name, what] = wording[pr.html_url] ?? [pr.repository_url.split('/repos/')[1], tidy(pr.title)];
  return `▸ **[${text(name)}](${pr.html_url})** · ${text(what)} · **merged** ${month(pr.pull_request.merged_at)}`;
});
const all = `https://github.com/search?q=author%3A${user}+-user%3A${user}+is%3Apr&type=pullrequests`;
lines.push(`▸ **${items.length} merged** so far · [see all, including the ones in review](${all})`);

const readme = readFileSync(file, 'utf8');
const [from, to] = [readme.indexOf(start), readme.indexOf(end)];
if (from < 0 || to < from) throw new Error('Open-source markers are missing from README.md');
const next = `${readme.slice(0, from + start.length)}\n${lines.join('<br>\n')}\n${readme.slice(to)}`;
if (next !== readme) writeFileSync(file, next);
console.log(next === readme ? 'No change' : `Updated: ${items.length} merged`);
