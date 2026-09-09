# 饭点 · 每日推荐

私人看图选菜网站。第三轮改为直接更新食谱开关状态，不再调用原生 View Transition，也不等待截图或动画帧。面板入场为 180ms，关闭立即隐藏，正文不再分批入场；支持减少动态效果偏好。

## 范围

- 六道基础配方，按北京时间（设备时钟转 UTC+8）切换早饭 05–10、午饭 10–14、下午 14–17、晚饭 17–21、夜间 21–05 的排序偏好，每半小时轮换优先菜；不是新食谱实时生成服务。
- 显示北京时间到分钟；每秒检查时间，分钟不变时不触发时钟重绘。页面恢复可见时立即同步；操作卡片、键盘焦点停留或阅读食谱期间冻结推荐顺序。
- 菜图横向轮播，每 6 秒前进一道；提供上一道、下一道与暂停按钮。悬停、焦点、阅读、隐藏页面、离开屏幕、减少动效偏好都会阻止自动前进；触摸或拖动后需主动开启自动轮播。
- 食谱提供“开始做”和“看食材”定位；首页明确区分含主食的一餐与不含米饭的单道菜。
- 热量、蛋白质、碳水、脂肪按配方总量除以二，明确主食是否计入。
- 无数据库、付费接口、账号系统、上传或追踪。部署为静态文件；托管访问权限由 Sites 提供。
- 营养系数是人工参考近似值，尚未逐项验证品牌/权威数据库；不是医疗建议或精确控卡数据。配方未实测。

## 验证

Windows 的 Node 24 在官方模板 CLI 完成后退出时触发 libuv 断言。使用 `npm exec --yes --package=node@22.16.0 -- node node_modules/vinext/dist/cli.js build` 完成构建；未掩盖退出错误。另运行 `npx tsc --noEmit`、`node --experimental-strip-types --test lib/recipes.test.mjs`。

项目业务文件的定向 lint 通过；全量 lint 在官方模板未使用的 vendored UI 组件中报错，未擅自修改这些组件。

第二轮已按用户授权进行浏览器交互和截图检查：桌面打开菜谱与 Esc 返回；390×844 手机视口的长食谱滚动、固定返回入口、返回后的浏览位置和键盘焦点恢复。手机视口是浏览器模拟，不代表真机测试。过渡失败、无原生 API、减少动态效果及重复回调等回退路径由 `lib/view-transition.test.mjs` 覆盖；连同配方测试共 9 项。

第三轮验证：增加北京时间各时段边界、跨午夜、半小时稳定/换序、全部菜品保留、自动轮播暂停条件的测试；交互源码契约测试防止重新引入异步过渡阻塞，并确认正文无错峰动画、退出隐藏和定位入口。旧 View Transition 工具及测试保留用于历史兼容，当前页面不再调用。浏览器现场验证受连接超时/标签失效限制，未取得可靠点击首帧或真机帧率，不宣称量化提速或已通过本轮浏览器验收。

初始官方模板安装报告存在依赖安全告警。当前发布只包含静态 HTML/CSS/JS/图片，无 RSC 服务端、图片解析接口或开发服务器；未为消除审计告警擅自升级模板依赖。开发服务器仅本机绑定，交付后停止。

## 图片

三张本地 PNG 由内置 imagegen 生成，已在界面标注 AI 示意图；网页使用同名 WebP 编码副本以减少加载体积，不改变构图。另三张来自 Wikimedia Commons，已下载到网站内，完整来源和许可在菜谱详情中。所有图片与营养份量无直接对应关系。

生成提示词公共部分：photorealistic-natural, light ceramic plate on dark wood, soft directional window light, 45-degree close view, horizontal 4:3, realistic appetizing texture, single dish, no text/logo/watermark/people/collage.

- `public/images/tomato-eggs.png`：Chinese tomato and scrambled eggs; red tomato, yellow egg curds, small scallion garnish; no rice.
- `public/images/kung-pao.png`：kung pao chicken cubes, toasted peanuts, dried chili, scallion, glossy sauce; no cucumber/rice.
- `public/images/chicken-curry.png`：Japanese chicken curry with potato, carrot, onion and white rice.

Commons 许可与作者保留在 `lib/recipes.ts`。未改动图片文件内容；界面使用裁切展示。
