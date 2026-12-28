import puppeteer from 'puppeteer';
import { mkdirSync } from 'fs';
import { join } from 'path';

const OUT  = 'D:/Majorproject/outputs/report_diagrams';
const ART  = 'C:/Users/DELL/.gemini/antigravity/brain/b0ba4679-c3d7-4f90-97b6-1f129029c435';
const BASE = 'http://localhost:5173';

mkdirSync(OUT, { recursive: true });

const shots = [
  { name: 'fig_7_2_login_page',          url: `${BASE}/login`,           wait: 2000 },
  { name: 'fig_7_3_setup_form',           url: `${BASE}/setup`,           wait: 2000 },
  { name: 'fig_7_4_results_page',         url: `${BASE}/results`,         wait: 2000 },
  { name: 'fig_7_5_dashboard',            url: `${BASE}/dashboard`,       wait: 2000 },
  { name: 'fig_7_6_crop_library',         url: `${BASE}/crops`,           wait: 2000 },
  { name: 'fig_7_7_advice_page',          url: `${BASE}/advice`,          wait: 2000 },
  { name: 'fig_7_8_intelligence_report',  url: `${BASE}/intelligence`,    wait: 2000 },
  { name: 'fig_7_9_explore',              url: `${BASE}/explore`,         wait: 2000 },
];

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900'],
    defaultViewport: { width: 1280, height: 900 },
  });

  const page = await browser.newPage();

  for (const shot of shots) {
    try {
      console.log(`📸 Capturing: ${shot.name}  →  ${shot.url}`);
      await page.goto(shot.url, { waitUntil: 'networkidle2', timeout: 15000 });
      await new Promise(r => setTimeout(r, shot.wait));

      const outPath = join(OUT, `${shot.name}.png`);
      const artPath = join(ART, `${shot.name}.png`);

      await page.screenshot({ path: outPath, fullPage: false });

      // copy to artifact dir using fs
      const { copyFileSync } = await import('fs');
      copyFileSync(outPath, artPath);

      console.log(`   ✔  Saved → ${outPath}`);
    } catch (e) {
      console.error(`   ✖  Failed ${shot.name}: ${e.message}`);
    }
  }

  await browser.close();
  console.log('\n✅ All screenshots done!');
})();

