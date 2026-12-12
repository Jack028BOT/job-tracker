# 求职岗位库 · 每日抓取看板

小红书运营 / 新媒体运营 / 内容运营实习岗位的每日抓取记录。**限广州 · 佛山**，只收在招实习岗。

在线查看：https://jack028bot.github.io/job-tracker/

## 内容

| 文件 | 说明 |
|---|---|
| `index.html` | 静态看板（数据已内嵌，可直接打开 / GitHub Pages 托管） |
| `data.json` | 同一份数据的 JSON，便于二次使用 |
| `build.mjs` | 从「求职进度表.md」表 A 生成 `index.html` |
| `template.html` | 页面模板，`__DATA__` 处注入数据 |

## 更新

```bash
node build.mjs                     # 默认读 ../求职进度表.md
node build.mjs ../求职进度表.md .
```

生成后提交：

```bash
git add -A && git commit -m "update jobs $(date +%F)" && git push
```

## 数据字段

`id` 编号 · `date` 抓取日期 · `company` 公司 · `job` 岗位名 · `dir` 方向 · `city` 城市 · `link` 原始链接 · `stars` 匹配度 · `status` 状态（待筛 / 待投 / 已投）

## 说明

- 岗位链接优先指向 BOSS 直聘 `job_detail` 原始页；少数早期岗位来自官方/第三方渠道，无直链时显示为不可点卡片。
- 页面无外部依赖，支持深色模式与移动端。

## 已投标记

- 卡片底部点「标记已投」→ 卡片变绿、状态变「已投」，顶部「已投」数字 +1；再点一次取消。
- 标记存在**本机浏览器 localStorage**（键 `job-tracker.applied.v2`），换设备/换浏览器不会同步。
- 表格里状态写「已投」的岗位会默认显示为已投；本机取消标记则本机优先。
- 顶部「复制清单」按钮可一次复制所有已投岗位（`J133 新东方 · 新媒体实习生（内容运营）`），贴回进度表或交给 Agent 同步。

## 本地推送

本机 `git push` 因 schannel 证书吊销检查失败，改用 API 推送：

```bash
node push.mjs "update"
```
