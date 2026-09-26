# 饭点 · 健身人群的每日食谱

饭点帮助正在减脂、增肌或保持均衡饮食的人更快决定下一顿吃什么。浏览菜品、查看家常做法与每份营养估算，并把喜欢的菜收藏起来。

**线上网站：** [fandian-fit.pages.dev](https://fandian-fit.pages.dev/)

## 网站内容

- 减脂控能、增肌补能、日常均衡三个目标分类。
- 北京时间驱动的每日推荐与菜品轮播。
- 菜谱做法、食材、烹饪时间和每份营养估算。
- 收藏与逐步烹饪界面。
- 桌面端立体食谱封面，手机端轻量视频与静态回退。

## 本地运行

需要 Node.js 22 或更新版本。

```sh
npm ci
npm run dev
```

生成静态网站：

```sh
npm run build
```

## GitHub Pages

推送到 `main` 后，GitHub Actions 会自动构建并发布网站：

https://xghqqde.github.io/fandian-fit/

发布工作流会为 GitHub Pages 的项目路径添加静态资源前缀。原有 Cloudflare Pages 网站仍可独立访问。

## 访问统计

两个线上地址都将页面浏览记录发送到 Cloudflare Pages 的 `/visit` 接口，按北京时间、网站地址和页面路径汇总为每日浏览量。不会在数据库保存访客 IP、姓名、Cookie 或设备标识；刷新页面会再计一次，因此这里的数字是浏览量，不是独立访客数。统计从接入上线后开始，不会补算过去的访问。

已登录对应 Cloudflare 账号时，在项目目录运行 `npm run stats` 可以查看最近 60 条每日统计。Cloudflare Pages 部署需要 `functions/visit.ts` 和名为 `DB` 的 D1 绑定（数据库 `fandian-analytics`）。

## 数据说明

网站不要求注册；只有匿名汇总的访问计数会写入数据库。收藏保存在当前浏览器。热量和营养数据是按配方及原料参考值计算的估算，实际会随食材品牌和用量变化；菜谱及图片不构成医疗或营养治疗建议。部分成品图片为 AI 示意图，图片不用于判断实际份量。
