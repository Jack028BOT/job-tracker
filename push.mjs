// 用 GitHub API 上传看板文件（本机 git push 受 schannel 证书吊销检查限制，走 gh api 更稳）
// 用法：node push.mjs ["提交说明"]
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = 'Jack028BOT/job-tracker';
const BRANCH = 'main';
const MSG = process.argv[2] || `update ${new Date().toISOString().slice(0, 10)}`;
const FILES = ['README.md', 'build.mjs', 'push.mjs', 'template.html', 'data.json', 'index.html'];

// 取得已有文件的 sha（更新时必须带）
const shaOf = path => {
  try {
    const out = execFileSync('gh', ['api', `repos/${REPO}/contents/${encodeURIComponent(path)}?ref=${BRANCH}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return JSON.parse(out).sha;
  } catch { return null; }
};

const tmp = join(HERE, '_push_payload.json');
for (const f of FILES) {
  const content = readFileSync(join(HERE, f)).toString('base64');
  const payload = { message: `${MSG} · ${f}`, content, branch: BRANCH };
  const sha = shaOf(f);
  if (sha) payload.sha = sha;
  writeFileSync(tmp, JSON.stringify(payload));
  try {
    execFileSync('gh', ['api', '--method', 'PUT', `repos/${REPO}/contents/${encodeURIComponent(f)}`, '--input', tmp], { stdio: 'pipe' });
    console.log('OK  ', f);
  } catch (e) {
    console.log('FAIL', f, String(e.stderr || e.message).slice(0, 200));
  }
}
unlinkSync(tmp);
