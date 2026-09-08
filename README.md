# 饭点 · 每日推荐

私人看图选菜网站。点击菜图进入配方详情，支持原生 View Transition 图像过渡，并为不支持的浏览器和减少动态效果偏好提供回退。

## 范围

- 六道基础配方，按北京时间每日轮换展示顺序，不是每天自动生成新配方。
- 热量、蛋白质、碳水、脂肪按配方总量除以二，明确主食是否计入。
- 无数据库、付费接口、账号系统、上传或追踪。部署为静态文件；托管访问权限由 Sites 提供。
- 营养系数是人工参考近似值，尚未逐项验证品牌/权威数据库；不是医疗建议或精确控卡数据。配方未实测。

## 验证

Windows 的 Node 24 在官方模板 CLI 完成后退出时触发 libuv 断言。使用 `npm exec --yes --package=node@22.16.0 -- node node_modules/vinext/dist/cli.js build` 完成构建；未掩盖退出错误。另运行 `npx tsc --noEmit`、`node --experimental-strip-types --test lib/recipes.test.mjs`。

项目业务文件的定向 lint 通过；全量 lint 在官方模板未使用的 vendored UI 组件中报错，未擅自修改这些组件。

第二轮已按用户授权进行浏览器交互和截图检查：桌面打开菜谱与 Esc 返回；390×844 手机视口的长食谱滚动、固定返回入口、返回后的浏览位置和键盘焦点恢复。手机视口是浏览器模拟，不代表真机测试。过渡失败、无原生 API、减少动态效果及重复回调等回退路径由 `lib/view-transition.test.mjs` 覆盖；连同配方测试共 9 项。

初始官方模板安装报告存在依赖安全告警。当前发布只包含静态 HTML/CSS/JS/图片，无 RSC 服务端、图片解析接口或开发服务器；未为消除审计告警擅自升级模板依赖。开发服务器仅本机绑定，交付后停止。

## 图片

三张本地 PNG 由内置 imagegen 生成，已在界面标注 AI 示意图；网页使用同名 WebP 编码副本以减少加载体积，不改变构图。另三张来自 Wikimedia Commons，已下载到网站内，完整来源和许可在菜谱详情中。所有图片与营养份量无直接对应关系。

生成提示词公共部分：photorealistic-natural, light ceramic plate on dark wood, soft directional window light, 45-degree close view, horizontal 4:3, realistic appetizing texture, single dish, no text/logo/watermark/people/collage.

- `public/images/tomato-eggs.png`：Chinese tomato and scrambled eggs; red tomato, yellow egg curds, small scallion garnish; no rice.
- `public/images/kung-pao.png`：kung pao chicken cubes, toasted peanuts, dried chili, scallion, glossy sauce; no cucumber/rice.
- `public/images/chicken-curry.png`：Japanese chicken curry with potato, carrot, onion and white rice.

Commons 许可与作者保留在 `lib/recipes.ts`。未改动图片文件内容；界面使用裁切展示。
