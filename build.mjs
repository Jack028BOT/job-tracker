// 从「求职进度表.md」表 A 生成静态看板 index.html
// 用法：node build.mjs [表格路径] [输出目录]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = process.argv[2] || join(HERE, '..', '求职进度表.md');
const OUT = process.argv[3] || HERE;
const TPL = join(OUT, 'template.html');

if (!existsSync(SRC)) { console.error('找不到表格：' + SRC); process.exit(1); }

const md = readFileSync(SRC, 'utf8');
const lines = md.split('\n');
// 表 A 区间：从「## 表 A」到下一个「## 表」之前，避免把其他表也抓进来
const startA = lines.findIndex(l => /^##\s*表\s*A/.test(l));
const nextH2 = lines.slice(startA + 1).findIndex(l => /^##\s/.test(l));
const segEnd = nextH2 === -1 ? lines.length : startA + 1 + nextH2;
const seg = lines.slice(startA === -1 ? 0 : startA, segEnd);

const rows = seg.filter(l => /^\|\s*J\d{3}\s*\|/.test(l));
const parseRow = l => {
  const c = l.split('|').map(s => s.trim());
  // ['', id, date, company, job, dir, city, link, star, status]
  return {
    id: c[1], date: c[2], company: c[3], job: c[4],
    dir: c[5] || '', city: c[6] || '', link: c[7] || '',
    stars: (c[8] || '').replace(/[^⭐]/g, '').length,
    status: c[9] || '待筛',
  };
};

const jobs = rows.map(parseRow).filter(j => j.id);
const isUrl = l => /^https?:\/\//i.test(l);

// 汇总：总览数字 + 每日记录
const byDate = {};
for (const j of jobs) (byDate[j.date] ||= []).push(j);
const days = Object.entries(byDate)
  .map(([date, list]) => ({ date, count: list.length }))
  .sort((a, b) => b.date.localeCompare(a.date));

const metaLine = (md.match(/- 岗位库总数：.*/) || [''])[0].trim();
const stats = {
  total: jobs.length,
  gz: jobs.filter(j => /广州/.test(j.city)).length,
  fs: jobs.filter(j => /佛山/.test(j.city)).length,
  other: jobs.filter(j => !/广州|佛山/.test(j.city)).length,
  todo: jobs.filter(j => j.status === '待筛').length,
  sent: jobs.filter(j => j.status === '待投').length,
  applied: jobs.filter(j => j.status === '已投').length,
  days: days.length,
};

const data = {
  generatedAt: new Date().toISOString().slice(0, 10),
  metaLine,
  stats,
  days,
  jobs: jobs.map(j => ({ ...j, url: isUrl(j.link) ? j.link : '' })),
};

let html = readFileSync(TPL, 'utf8');
html = html.replace('__DATA__', JSON.stringify(data));
writeFileSync(join(OUT, 'index.html'), html, 'utf8');
writeFileSync(join(OUT, 'data.json'), JSON.stringify(data, null, 2), 'utf8');
console.log(`已生成：${jobs.length} 个岗位 / ${days.length} 个抓取日 -> index.html`);
console.log(days.map(d => `${d.date} ${d.count}`).join(' | '));
