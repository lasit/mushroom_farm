// Prints docs/drawings/drawings.html to docs/drawings/farm_drawings.pdf (A3 landscape). Needs Playwright.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = path.resolve(__dirname, '..', '..', 'docs', 'drawings');
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(dir, 'drawings.html'));
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: path.join(dir, 'farm_drawings.pdf'), width: '420mm', height: '297mm', printBackground: true, preferCSSPageSize: true });
  await b.close(); console.log('wrote', path.join(dir, 'farm_drawings.pdf'));
})();
