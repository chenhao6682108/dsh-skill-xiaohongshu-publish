// 小红书配图卡片生成器（3:4 / 1080x1440）
// 用法：node gen_cards.cjs [输出目录]
//   输出目录默认 ./out（相对当前工作目录）；也可用环境变量 XHS_OUT 指定。
// 说明：cards 里的内容只是「示例」，按你的笔记主题改写 title/items/flow 即可；
//       每个卡片会渲染成 HTML 再截图，产出 <name>.png。
//
// playwright 依赖：按顺序尝试
//   1) 当前目录及父目录的 node_modules（普通 require）
//   2) NODE_PATH 指向的 node_modules
//   3) DSH 的 web profile（~/.dsh/profiles/web/node_modules）
//   4) 全局 npm 安装（%APPDATA%\npm\node_modules）
const fs = require('fs');
const os = require('os');
const path = require('path');

function loadChromium() {
  const candidates = [
    'playwright',
    path.join(os.homedir(), '.dsh', 'profiles', 'web', 'node_modules', 'playwright'),
    path.join(process.env.APPDATA || '', 'npm', 'node_modules', 'playwright'),
  ];
  if (process.env.NODE_PATH) {
    for (const dir of process.env.NODE_PATH.split(path.delimiter).filter(Boolean)) {
      candidates.push(path.join(dir, 'playwright'));
    }
  }
  for (const candidate of candidates) {
    try {
      return require(candidate).chromium;
    } catch {
      // try the next location
    }
  }
  return null;
}

const chromium = loadChromium();
if (!chromium) {
  console.error('未找到 playwright。请先安装（npm i playwright），或设置 NODE_PATH 指向含 playwright 的 node_modules。');
  console.error('已尝试：本地 node_modules、NODE_PATH、~/.dsh/profiles/web/node_modules、%APPDATA%\\npm\\node_modules');
  console.error('当前工作目录：' + process.cwd());
  process.exit(1);
}

const OUT = process.argv[2] ? path.resolve(process.argv[2]) : process.env.XHS_OUT
  ? path.resolve(process.env.XHS_OUT)
  : path.resolve(process.cwd(), 'out');

const base = (body, extra = '') => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1080px; height:1440px; overflow:hidden; }
body { background:#FDF7EF; font-family:'Microsoft YaHei','PingFang SC',sans-serif; color:#2B2622;
       display:flex; flex-direction:column; justify-content:center; align-items:center; padding:100px 90px; position:relative; }
.badge { font-size:36px; color:#E8590C; letter-spacing:6px; margin-bottom:44px; font-weight:700; }
.title { font-size:96px; font-weight:900; line-height:1.3; text-align:center; }
.title em { color:#E8590C; font-style:normal; }
.sub { font-size:42px; color:#8A7F76; margin-top:60px; text-align:center; line-height:1.7; }
.divider { width:180px; height:12px; background:#E8590C; border-radius:8px; margin:64px 0; }
.items { font-size:42px; line-height:1.75; text-align:left; width:100%; }
.item { display:flex; margin-bottom:30px; }
.num { color:#E8590C; font-weight:900; width:80px; flex-shrink:0; }
.flow { font-size:40px; text-align:left; line-height:1.9; width:100%; }
.flow b { color:#E8590C; }
.arrow { text-align:center; font-size:52px; color:#E8590C; margin:20px 0; }
.footer { position:absolute; bottom:64px; font-size:30px; color:#B0A69D; letter-spacing:8px; }
${extra}
</style></head><body>${body}</body></html>`;

// —— 示例卡片：按你的笔记改写这些内容 ——
const cards = {
  'cover': base(`
    <div class="badge">📕 封面口号</div>
    <div class="title">大字标题<br><em>强调词</em></div>
    <div class="divider"></div>
    <div class="sub">一句话副标题<br>第二行说明</div>
    <div class="footer">@你的账号</div>`),

  'list': base(`
    <div class="badge">📋 清单卡</div>
    <div class="items">
      <div class="item"><div class="num">1</div><div>第一条要点写在这里</div></div>
      <div class="item"><div class="num">2</div><div>第二条要点写在这里</div></div>
      <div class="item"><div class="num">3</div><div>第三条要点写在这里</div></div>
    </div>`),

  'flow': base(`
    <div class="badge">🔄 流程卡</div>
    <div class="flow">
      <b>起点</b><br>
      <div class="arrow">↓ 中间步骤</div>
      <b>中间</b><br>
      <div class="arrow">↓</div>
      <b>终点</b>
    </div>`),
};

(async () => {
  const os = require('os');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'xhs-cards-'));
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1440 }, deviceScaleFactor: 1 });
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, html] of Object.entries(cards)) {
    const f = path.join(tmp, name + '.html');
    fs.writeFileSync(f, html, 'utf8');
    await page.goto('file:///' + f.replace(/\\/g, '/'));
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    console.log('done: ' + name);
  }
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('ALL DONE -> ' + OUT);
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
