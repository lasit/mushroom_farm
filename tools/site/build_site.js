// Builds the one-place hub: every doc, the drawings, the emails and the interactive models,
// as one multi-file page in build/site. Navigation comes from the README tables, so a doc
// added to the README shows up here on the next build.
// Usage: cd tools/site && npm install && node build_site.js
const fs = require('fs');
const path = require('path');
const { Marked } = require('marked');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'build/site');
const GH = 'https://github.com/lasit/mushroom_farm/blob/main/';
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['content', 'apps/model', 'apps/flow', 'apps/live', 'apps/emails', 'drawings']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const copy = (from, to) => fs.copyFileSync(path.join(ROOT, from), path.join(OUT, to));

// ---- routes for repo paths ----------------------------------------------------------
const slugOf = file => path.basename(file, '.md').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const PLAIN_PDFS = ['docs/drawings/filter_box_and_exhaust.pdf', 'docs/drawings/filter_boxes_overview.pdf'];
const SPECIAL = {
  'docs/drawings/farm_drawings.pdf': 'drawings',
  'docs/drawings/wall_holes.svg': 'drawings',
  'docs/drawings/drawings.html': 'drawings',
  'tools/model/index.html': 'model-3d',
  'tools/scenarios.html': 'scenarios',
  'tools/flow/index.html': 'production-sim',
  'tools/live/index.html': 'live-sim',
  'tools/climate_system_animation.html': 'animation-2d',
  'docs/emails': 'emails',
};
const emails = fs.readdirSync(path.join(ROOT, 'docs/emails')).filter(f => f.endsWith('.html')).sort();
emails.forEach(f => { SPECIAL['docs/emails/' + f] = 'email-' + slugOf(f.replace('.html', '.md')); });

// repo path (no ./, no trailing slash) -> '#route' or a GitHub URL
function target(repoPath, anchor) {
  const p = repoPath.replace(/\/$/, '');
  if (PLAIN_PDFS.includes(p)) return p.replace('docs/', '');   // not on the Drawings page: open the PDF itself
  let r = SPECIAL[p];
  if (!r && p.startsWith('docs/') && p.endsWith('.md') && fs.existsSync(path.join(ROOT, p))) r = slugOf(p);
  if (r) return '#' + r + (anchor ? '--' + anchor : '');
  return GH + p + (anchor ? '#' + anchor : '');
}

// ---- markdown rendering ---------------------------------------------------------------
const ghId = t => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');
function render(md, fromDir, selfSlug) {
  const seen = {};
  const renderer = {
    heading(text, level, raw) {
      let id = ghId(raw);
      if (seen[id] !== undefined) id += '-' + (++seen[id]); else seen[id] = 0;
      return `<h${level} id="${esc(id)}">${text}</h${level}>\n`;
    },
    link(href, title, text) {
      let h = href || '';
      if (/^(https?:|mailto:|tel:)/.test(h)) return `<a href="${esc(h)}" target="_blank" rel="noopener">${text}</a>`;
      if (h.startsWith('#')) h = '#' + selfSlug + '--' + h.slice(1);
      else {
        const [p, a] = h.split('#');
        h = target(path.posix.normalize(path.posix.join(fromDir, p)), a);
      }
      const ext = h.startsWith('http') || h.endsWith('.pdf');
      return `<a href="${esc(h)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
    },
  };
  return new Marked({ renderer }).parse(md);
}

// ---- navigation from the README ---------------------------------------------------------
const readme = read('README.md');
const groups = [];
let grp = null, inDocs = false;
for (const line of readme.split('\n')) {
  if (/^## /.test(line)) { inDocs = /Documentation|Tools/.test(line); if (/Tools/.test(line)) groups.push(grp = { name: 'Tools and models', items: [] }); continue; }
  if (inDocs && /^### /.test(line)) { groups.push(grp = { name: line.slice(4).trim(), items: [] }); continue; }
  const m = inDocs && grp && line.match(/^\|\s*\[([^\]]+)\]\(\.\/([^)]+)\)\s*\|\s*(.*?)\s*\|\s*$/);
  if (m) {
    const desc = m[3].replace(/\s*\(\[open online\][^)]*\)\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '').replace(/\s*\(open in a browser\)/, '');
    grp.items.push({ label: m[1], href: target(m[2]), desc });
  }
}

// docs not listed in the README still get a page
const allDocs = fs.readdirSync(path.join(ROOT, 'docs')).filter(f => f.endsWith('.md'));
const listed = new Set(groups.flatMap(g => g.items.map(i => i.href)));
const extra = allDocs.filter(f => !listed.has('#' + slugOf(f)));
if (extra.length) groups.push({ name: 'Other notes', items: extra.map(f => ({ label: read('docs/' + f).match(/^# (.+)$/m)?.[1] || f, href: '#' + slugOf(f), desc: '' })) });
if (!listed.has('#emails')) groups.find(g => g.name === 'Buying')?.items.push({ label: 'Emails', href: '#emails', desc: 'Quote requests and replies' });

// ---- doc fragments + search index ---------------------------------------------------------
const INTERACTIVE = new Set(['build-order-checklist']);
const index = [];
const titles = {};
for (const f of allDocs) {
  const s = slugOf(f);
  const md = read('docs/' + f);
  let html = render(md, 'docs', s);
  if (INTERACTIVE.has(s)) html = html.replace(/<input disabled="" type="checkbox">/g, '<input type="checkbox">').replace(/<input checked="" disabled="" type="checkbox">/g, '<input type="checkbox" checked>').replace(/☐/g, '<input type="checkbox">');
  const title = md.match(/^# (.+)$/m)?.[1]?.replace(/[*`]/g, '') || f;
  titles[s] = title;
  const src = GH + 'docs/' + f;
  fs.writeFileSync(path.join(OUT, 'content', s + '.html'), html + `\n<p class="src">Source: <a href="${src}" target="_blank" rel="noopener">docs/${esc(f)} on GitHub</a></p>\n`);
  const text = md.replace(/```[\s\S]*?```/g, ' ').replace(/[#>*`|_\[\]()-]+/g, ' ').replace(/https?:\S+/g, ' ').replace(/\s+/g, ' ').trim();
  index.push({ r: s, t: title, x: text });
}

// ---- apps, drawings, emails ---------------------------------------------------------------
for (const f of ['index.html', 'scene.js', 'climate_sim.js', 'layout.json', 'scenarios.js']) copy('tools/model/' + f, 'apps/model/' + f);
copy('tools/scenarios.html', 'apps/scenarios.html');
for (const f of ['index.html', 'flow_model.js', 'farm_link.js']) copy('tools/flow/' + f, 'apps/flow/' + f);
for (const f of ['index.html', 'farm_program.js', 'logic_view.js']) copy('tools/live/' + f, 'apps/live/' + f);
copy('tools/climate_system_animation.html', 'apps/climate_system_animation.html');
emails.forEach(f => copy('docs/emails/' + f, 'apps/emails/' + f));
const sheets = fs.readdirSync(path.join(ROOT, 'docs/drawings')).filter(f => /^sheet_\d+\.svg$/.test(f)).sort();
[...sheets, 'wall_holes.svg', 'farm_drawings.pdf', 'filter_box_and_exhaust.pdf', 'filter_boxes_overview.pdf'].forEach(f => copy('docs/drawings/' + f, 'drawings/' + f));
if (fs.existsSync(path.join(__dirname, 'hero.jpg'))) fs.copyFileSync(path.join(__dirname, 'hero.jpg'), path.join(OUT, 'hero.jpg'));
const emailList = emails.map(f => ({ r: 'email-' + slugOf(f.replace('.html', '.md')), f, t: read('docs/emails/' + f).match(/<title>([^<]*)<\/title>/)?.[1] || f }));

index.push({ r: 'model-3d', t: '3D model of both rooms', x: '3D model interactive simulation pre-con fruiting room layout ducts cables split fans fog compressor sub-board' });
index.push({ r: 'live-sim', t: 'Live farm simulator', x: 'live farm simulator real Opta program WebAssembly door fan failure power cut sensor fault purge scenarios record export alarms curves' });
index.push({ r: 'production-sim', t: 'Production flow simulator', x: 'production flow simulator bags per week grain spawn liquid culture steaming incubation racks fruiting flush harvest kg per week labour hours sawdust soy hulls grain shopping list' });
index.push({ r: 'scenarios', t: 'Scenario simulations', x: 'scenario door open split fails blackout sensor fault temperature CO2 humidity power' });
index.push({ r: 'animation-2d', t: '2D climate animation', x: '2D animation airflow cooling fog CO2 control' });
index.push({ r: 'drawings', t: 'Drawings (site plan, rooms, services, wall holes)', x: 'drawings site plan section elevation wall holes services sheet PDF A3' });
emailList.forEach(e => index.push({ r: e.r, t: 'Email: ' + e.t, x: 'email ' + e.t }));
fs.writeFileSync(path.join(OUT, 'search.json'), JSON.stringify(index));

// ---- the hub page -------------------------------------------------------------------------
const data = {
  groups, titles,
  apps: { 'model-3d': ['3D model of both rooms', 'apps/model/index.html'], 'scenarios': ['Scenario simulations', 'apps/scenarios.html'], 'production-sim': ['Production flow simulator', 'apps/flow/index.html'], 'live-sim': ['Live farm simulator', 'apps/live/index.html'], 'animation-2d': ['2D climate animation', 'apps/climate_system_animation.html'] },
  emails: emailList, sheets,
  pdf: 'drawings/farm_drawings.pdf',
  built: new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Australia/Darwin' }),
};
let hub = fs.readFileSync(path.join(__dirname, 'hub.html'), 'utf8');
hub = hub.replace('/*DATA*/null', JSON.stringify(data).replace(/</g, '\\u003c'));
fs.writeFileSync(path.join(OUT, 'index.html'), hub);

const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : files.push(path.relative(OUT, p)); } })(OUT);
console.log(`Built ${files.length} files in build/site (${allDocs.length} docs, ${emails.length} emails, ${sheets.length} sheets)`);
