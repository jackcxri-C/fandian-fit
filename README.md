# 饭点 · 每日推荐

2026-09-10 入口升级：Three.js 立体精装书与 8 个环绕食材，悬停展开并快速翻动 8 页。桌面点击直接进入；手机首次点击翻开，再次点击进入。独立加载 3D 场景，不支持 WebGL 时显示原静态封面；导航不等待动画结束。桌面与模拟手机交互已实测，尚未做真机帧率评测。

当前版本面向健身人群：减脂控能、增肌补能、日常均衡各 30 道独立目标餐（共 90 道），另保留原 24 道家常配方。入口为可点击的摊开菜谱画面；主页按北京时间每半小时更新 6 道精选，也可在目标页完整浏览并使用早餐、快速、含主食、蛋白质和蔬菜筛选。

私人看图选菜网站。第三轮改为直接更新食谱开关状态，不再调用原生 View Transition，也不等待截图或动画帧。面板入场为 180ms，关闭立即隐藏，正文不再分批入场；支持减少动态效果偏好。

## 范围

- 24 道参考配方，按北京时间（设备时钟转 UTC+8）切换早饭 05–10、午饭 10–14、下午 14–17、晚饭 17–21、夜间 21–05 的推荐偏好。每组最多 6 道，每半小时选新菜单并保留当前菜及其位置；不是新食谱实时生成服务。
- 显示北京时间到分钟；每秒检查时间，分钟不变时不触发时钟重绘。页面恢复可见时立即同步；操作卡片、键盘焦点停留或阅读食谱期间冻结推荐顺序。
- 菜图横向轮播，每 3 秒前进一道；提供上一道、下一道与暂停按钮。悬停、普通焦点、阅读、隐藏页面、离开屏幕、减少动效偏好阻止自动前进；触摸或拖动后需主动开启。主动开启可覆盖当前按钮的焦点暂停，新一轮焦点操作仍会暂缓，按钮旁显示实际运行状态。
- 早餐、15 分钟内、含主食、蛋白质估算 ≥25g、蔬菜与汤筛选，以及“换一组”。当前页面内维护最多 48 个推荐记录，优先避开近期菜单；不跨刷新追踪用户。筛选不足 6 道时展示全部匹配菜，不用不匹配菜凑数。
- 食谱提供“开始做”和“看食材”定位；首页明确区分含主食的一餐与不含米饭的单道菜。
- 热量、蛋白质、碳水、脂肪按配方总量除以各自人份数（原有菜多为 2 人份，新增菜为 1 人份），明确主食是否计入。
- 无数据库、付费接口、账号系统、上传或追踪。部署为静态文件；托管访问权限由 Sites 提供。
- 营养系数是人工参考近似值，尚未逐项验证品牌/权威数据库；不是医疗建议或精确控卡数据。配方未实测。

## 验证

Windows 的 Node 24 在官方模板 CLI 完成后退出时触发 libuv 断言。使用 `npm exec --yes --package=node@22.16.0 -- node node_modules/vinext/dist/cli.js build` 完成构建；未掩盖退出错误。另运行 `npx tsc --noEmit`、`node --experimental-strip-types --test lib/recipes.test.mjs`。

项目业务文件的定向 lint 通过；全量 lint 在官方模板未使用的 vendored UI 组件中报错，未擅自修改这些组件。

第二轮已按用户授权进行浏览器交互和截图检查：桌面打开菜谱与 Esc 返回；390×844 手机视口的长食谱滚动、固定返回入口、返回后的浏览位置和键盘焦点恢复。手机视口是浏览器模拟，不代表真机测试。过渡失败、无原生 API、减少动态效果及重复回调等回退路径由 `lib/view-transition.test.mjs` 覆盖；连同配方测试共 9 项。

第三轮验证：增加北京时间各时段边界、跨午夜、半小时稳定/换序、全部菜品保留、自动轮播暂停条件的测试；交互源码契约测试防止重新引入异步过渡阻塞，并确认正文无错峰动画、退出隐藏和定位入口。旧 View Transition 工具及测试保留用于历史兼容，当前页面不再调用。浏览器现场验证受连接超时/标签失效限制，未取得可靠点击首帧或真机帧率，不宣称量化提速或已通过本轮浏览器验收。

初始官方模板安装报告存在依赖安全告警。当前发布只包含静态 HTML/CSS/JS/图片，无 RSC 服务端、图片解析接口或开发服务器；未为消除审计告警擅自升级模板依赖。开发服务器仅本机绑定，交付后停止。

## 图片

第四轮增加三张内置 imagegen 生成的菜品图集，按配方主题排列。原始图保存在项目外 `output/food-gallery-assets-20260909`，网页使用 `public/images/food-sheet-1.webp`、`food-sheet-2.webp`、`food-sheet-3.webp`（总计约 1.1 MB）。仅转码减少体积，原图未改变构图；页面按已检查的分界坐标显示单道菜。18 道新增菜及虾仁炒饭使用新图，其余原图保留。所有新增图片标明 AI 示意图，不能用来判断份量。

图集公共提示词：photorealistic natural food photography sprite sheet, 3×3 grid, no gutters or text, centered dishes on pale ceramic tableware, neutral tabletop, warm natural daylight, consistent overhead camera, realistic ingredients.

- A：番茄炒蛋、宫保鸡丁、咖喱鸡饭、麻婆豆腐、虾仁鸡蛋炒饭、肉酱面、鸡蛋生菜三明治、香蕉牛奶燕麦、香蕉酸奶燕麦。
- B：玉米鸡蛋、番茄鸡蛋汤面、鸡胸西兰花饭、三文鱼饭、西兰花虾仁、番茄牛肉土豆、香菇鸡饭、冬瓜豆腐蛋汤、蒜蓉菠菜。
- C：香菇青菜、蒸南瓜、黄瓜鸡蛋、彩椒牛肉、鸡肉生菜卷、香菇豆腐饭；末行三张备用未接入菜谱。

第四轮实测：桌面与 390×844 浏览器手机视口；开启后 3.4 秒内从 01 前进至 02；手机早餐筛选展示 5 道匹配菜，开食谱、定位步骤与返回正常；“换一组”前后 6 道无重复；手机页面无横向溢出，当前图片无加载失败。不是实体手机或真实网络性能测试。单元和契约测试共 24 项，覆盖恢复播放、四组无重复、全部筛选与时段更新保位。

三张本地 PNG 由内置 imagegen 生成，已在界面标注 AI 示意图；网页使用同名 WebP 编码副本以减少加载体积，不改变构图。另三张来自 Wikimedia Commons，已下载到网站内，完整来源和许可在菜谱详情中。所有图片与营养份量无直接对应关系。

生成提示词公共部分：photorealistic-natural, light ceramic plate on dark wood, soft directional window light, 45-degree close view, horizontal 4:3, realistic appetizing texture, single dish, no text/logo/watermark/people/collage.

- `public/images/tomato-eggs.png`：Chinese tomato and scrambled eggs; red tomato, yellow egg curds, small scallion garnish; no rice.
- `public/images/kung-pao.png`：kung pao chicken cubes, toasted peanuts, dried chili, scallion, glossy sauce; no cucumber/rice.
- `public/images/chicken-curry.png`：Japanese chicken curry with potato, carrot, onion and white rice.

Commons 许可与作者保留在 `lib/recipes.ts`。未改动图片文件内容；界面使用裁切展示。
