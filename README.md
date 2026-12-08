# TapTap 模仿 · 移动端游戏社区网站

> 大连东软信息学院《高级网页设计 I》期末试题作品
>
> **作者：叶浩然　学号：24002120407**
>
> 选题：TapTap（移动 App 模仿与设计）

## 一、项目简介

本项目以 TapTap 移动客户端为原型，使用原生 HTML5 + CSS3 + JavaScript（ES6）从零实现了一个手机 App 形态的网页应用。站点包含首页推荐流、游戏库、排行榜、游戏详情、社区、帖子详情、AI 游戏助手、个人中心、个人设置、登录与后台管理共 **11 个页面**，完整覆盖「网站首页（一级）→ 栏目首页（二级）→ 内容页（三级）」的层级结构。在静态站点基础上，项目还新增了 Node.js + Express 后端与本地游戏知识库，实现带多轮上下文和 RAG 检索的 AI 游戏助手。

页面采用居中 480px 的 App 外壳 + 底部 Tab 导航，在桌面浏览器中呈现手机 App 的视觉与交互，在窄屏设备上自适应铺满屏幕。首页按 TapTap 手机客户端布局复刻：顶部搜索栏 + Ai 入口 + 头像、频道标签栏（推荐 / 今日游戏 / Tap 制造 / 游戏分类 / PC 游戏 / 安卓榜）、编辑推荐大卡与双图广告卡，并在下方新增「为你推荐」三张游戏卡（星轨远征 / 雾隐侦探社 / 云上农场），底部为五项导航（找游戏 / 排行榜 / 社区 / 消息 / 我的游戏）。除首页外，其余页面统一采用与首页一致的白色应用背景、五项底部导航、细描边圆角卡片与品牌色按钮：游戏库改为双列卡片网格，排行榜改为「分段标签 + 前三领奖台 + 榜单行」，游戏详情改为全幅头图 + 固定底部操作栏，登录页改为电影感背景 + 白色登录卡。全站资源（图标、封面、Banner、头像、截图、空状态插画、AI 生成宣传图）均为项目内本地文件，不依赖任何网络资源与第三方库。

## 二、技术架构

| 层次 | 技术选型 | 说明 |
| ---- | -------- | ---- |
| 结构层 | 语义化 HTML5 | `header / main / nav / section / article / figure` 等语义标签 |
| 样式层 | 原生 CSS3 | Flex + Grid 布局、CSS 变量主题、媒体查询、关键帧动画，无任何 UI 框架 |
| 行为层 | 原生 JavaScript（ES6） | 模块化 IIFE、事件委托、IntersectionObserver、requestAnimationFrame，无 jQuery / Vue / React |
| 数据层 | 本地 JSON + Node.js API | 页面数据使用本地 JSON 模拟接口；AI 助手通过 Express 调用大模型 API |
| AI 后端 | Node.js + Express | 端口 8408，提供静态页面与 `/api/chat`、`/api/kb/*` 接口，屏蔽 API Key 并处理 CORS |
| 大模型 | 硅基流动 / 七牛云 | `Qwen/Qwen2.5-7B-Instruct`、`qiniu/conatus-free`，支持前端切换平台 |
| 持久化 | localStorage + 本地文件 | 主题、收藏、登录态等；知识库解析结果保存在 `backend/data/yhr_kb.json` |
| 图形资源 | 本地 SVG + JPG | 矢量图标雪碧图、12 张游戏封面、10 张 AI 生成的无文字游戏宣传图（含 3 张新游横版原画与 3 张方形图标）、3 张 Banner、5 个头像、3 张截图、空状态插画 |
| 主题 | CSS 自定义属性 | 浅色 / 深色两套变量，`data-theme` 切换并记忆 |

## 三、目录结构

```text
四级项目/
├── index.html              # 网站首页（一级页面）
├── library.html            # 游戏库 / 分类筛选（二级页面）
├── rank.html               # 排行榜（二级页面）
├── detail.html             # 游戏详情（三级页面）
├── community.html          # 社区列表（二级页面）
├── post.html               # 帖子详情（三级页面）
├── profile.html            # 我的 / 个人中心
├── settings.html           # 个人设置
├── admin.html              # 后台管理
├── login.html              # 登录页
├── ai.html                 # AI 游戏助手（LLM 应用）
├── css/
│   ├── base.css            # 变量、重置、通用组件
│   ├── app.css             # App 外壳、顶部栏、底部导航、首页模块
│   └── pages.css           # 各页面与后台管理样式、响应式
├── js/
│   ├── theme-init.js       # 主题预加载（避免闪屏）
│   ├── common.js           # 公共工具：fetch、storage、Toast、主题、返回顶部等
│   ├── index.js            # 首页：搜索入口、频道、编辑推荐卡、广告卡
│   ├── library.js          # 游戏库：搜索、分类、排序
│   ├── rank.js             # 排行榜：榜单切换、数字滚动
│   ├── detail.js           # 游戏详情：资料渲染、收藏、评价
│   ├── community.js        # 社区：筛选、点赞、跳转
│   ├── post.js             # 帖子详情：正文、点赞、评论
│   ├── profile.js          # 我的：资料、收藏管理、主题开关
│   ├── settings.js         # 个人设置：资料保存、头像、数据清理
│   ├── login.js            # 登录：校验、密码显隐、本地登录态
│   ├── ai.js               # AI 助手：多轮对话、来源标注、知识库上传
│   └── admin.js            # 后台管理：统计、图表、增删改查
├── data/
│   ├── home.json           # 首页编辑推荐、广告卡与「为你推荐」数据
│   ├── feed.json           # 首页推荐备用数据（保留）
│   ├── games.json          # 17 款游戏资料（主数据）
│   ├── rank.json           # 热玩榜 / 新游榜 / 预约榜
│   ├── posts.json          # 社区帖子与评论
│   └── reviews.json        # 游戏玩家评价
├── backend/
│   ├── app.js              # Express 入口：静态页面 + /api 接口
│   ├── .env.example        # 环境变量示例（.env 不提交）
│   ├── routes/             # API 路由
│   ├── controllers/        # 对话、知识库控制器
│   ├── models/             # 大模型平台配置、请求与控制台日志
│   ├── utils/              # 文档解析、切片、检索、提示词
│   ├── data/yhr_kb.json    # 知识库运行时数据（不提交）
│   └── uploads/            # 上传临时文件（不提交）
├── images/
│   ├── logo.svg            # 站点 Logo
│   ├── icons.svg           # SVG 图标雪碧图
│   ├── empty.svg           # 空状态插画
│   ├── banners/            # 3 张首页 Banner
│   ├── covers/             # 12 张游戏封面
│   ├── keys/               # 12 张游戏主题原画（16:9，首页卡片与详情页）
│   ├── generated/          # 10 张 AI 生成的无文字游戏宣传图
│   ├── avatars/            # 5 个用户头像
│   └── shots/              # 3 张游戏截图
└── README.md
```

## 四、页面清单与层级

| 页面 | 文件 | 层级 | 主要功能 |
| ---- | ---- | ---- | -------- |
| 网站首页 | `index.html` | 一级 | 搜索栏、Ai 入口、频道标签、编辑推荐大卡、双图广告卡、三张「为你推荐」新游卡、五项底部导航 |
| 游戏库 | `library.html` | 二级 | 顶栏搜索、分类筛选、多条件排序、双列游戏卡片、空状态 |
| 排行榜 | `rank.html` | 二级 | 分段标签切换、前三名领奖台、榜单行、数字滚动 |
| 游戏详情 | `detail.html?id=` | 三级 | 全幅模糊头图、资料与数据胶囊、截图、简介展开、固定底部下载 / 收藏栏、评分评价 |
| 社区 | `community.html` | 二级 | 本周话题横幅、胶囊分类、帖子流、点赞 |
| 帖子详情 | `post.html?id=` | 三级 | 图文正文、点赞、评论发布、底部输入条 |
| 我的 | `profile.html` | 个人设置 | 浅色资料卡、数据统计、收藏管理、菜单与主题开关 |
| 个人设置 | `settings.html` | 个人设置 | 头像 / 昵称 / 签名编辑、深色模式、数据清理 |
| 后台管理 | `admin.html` | 后台 | 统计卡片、分类占比图、游戏增删改查 |
| 登录 | `login.html` | 功能页 | 电影感背景、表单校验、密码显隐、本地登录态 |

## 五、Mock 数据接口

所有数据均来自本地 `data/` 目录，使用 `fetch()` 访问，共 5 个核心接口：

| 接口 | 使用页面 | 主要字段 |
| ---- | -------- | -------- |
| `data/home.json` | 首页 | `featured`、`story`、`more`（编辑推荐卡、广告卡与三张「为你推荐」新游卡） |
| `data/games.json` | 首页、游戏库、排行榜、详情、我的、后台 | `id、name、category、tags、rating、download、size、version、developer、cover、shots、intro` |
| `data/rank.json` | 排行榜 | `hot / new / reserve` 三类榜单 |
| `data/posts.json` | 社区、帖子详情 | `author、avatar、title、content、images、tags、likes、comments` |
| `data/reviews.json` | 游戏详情 | 按游戏 `id` 组织的玩家评价数组 |

> 说明：由于浏览器对 `file://` 协议下的 `fetch` 存在跨域限制，**必须通过本地 HTTP 服务访问本项目**，详见「六、运行方式」。

## 六、AI 游戏助手（LLM 应用）

在原有 TapTap 静态站点上新增 Node.js + Express 中间层，统一提供静态页面与 AI 接口（端口 8408）。首页右上角 `Ai` 按钮进入 `ai.html`，支持以下功能：

1. **多轮对话**：前端保存聊天记录并随请求提交，后端只保留最近 10 条消息，兼顾上下文与 token 成本；
2. **游戏知识库（RAG）**：启动时自动把 `data/games.json` 的 17 款游戏转成检索文档；用户还可上传 TXT / MD / PDF / DOC / DOCX / PPT / PPTX 文件，后端解析、按 480 字切片（60 字重叠）后参与检索；
3. **来源标注**：回答中的 `[编号]` 对应检索到的游戏或知识库文件，前端渲染为可点击的来源标签；
4. **平台切换**：支持硅基流动与七牛云两家平台，API Key 仅保存在后端 `.env`；
5. **控制台日志**：每次请求打印完整 `messages` 与 `temperature`，响应打印 HTTP 状态与 JSON，便于测试与报告截图。

| 接口 | 方法 | 说明 |
| ---- | ---- | ---- |
| `/api/chat` | POST | 传入 `messages`、`provider`，返回回答、来源与模型信息 |
| `/api/kb/upload` | POST | 上传知识库文件（multipart/form-data，字段名 `file`） |
| `/api/kb/files` | GET | 获取已上传知识库文件列表 |
| `/api/kb/files/:id` | DELETE | 删除指定知识库文件 |
| `/api/health` | GET | 健康检查与模型配置状态 |

安全处理：`.env`、`node_modules`、上传文件与知识库运行数据均已加入 `.gitignore`；Express 静态服务禁止访问 `/backend` 与 `/node_modules`，前端代码中不出现任何 API Key。

示例知识库文件位于 `backend/samples/`（`TapTap新游试玩团规则.txt`、`TapTap社区公约.txt`），可在 AI 页面的「知识库管理」弹层中上传后测试 RAG 问答。

## 七、运行方式

### 方式一：Node.js 启动（推荐，包含 AI 助手）

1. 确保已安装 Node.js 18 及以上版本；
2. 进入 `backend` 目录，复制 `.env.example` 为 `.env` 并填写自己的 API Key；
3. 执行 `npm install` 安装依赖；
4. 执行 `npm start` 启动服务；
5. 浏览器访问 `http://localhost:8408/index.html`，AI 助手页面为 `http://localhost:8408/ai.html`。

### 方式二：静态服务（仅普通页面，AI 助手不可用）

1. 使用 VS Code 的 **Live Server** 插件打开 `index.html`；
2. 或在项目根目录执行静态服务命令：

   ```bash
   npx serve .
   # 或 python -m http.server 8080
   ```

3. 浏览器访问 `http://localhost:8080/index.html`；
4. 演示账号：手机号 `13800138000`，密码 `123456`（任意符合格式的账号均可登录，数据只保存在本地）。

> 直接双击 HTML 文件打开时，页面样式与结构正常，但 `fetch` 数据接口会因跨域被拦截，请务必使用本地服务器。AI 助手依赖后端，必须使用方式一。

## 八、JavaScript 效果清单

全站共实现 14 个有意义的前端交互效果（要求 ≥ 6 个）：

1. **骨架屏加载**：数据请求期间展示 shimmer 骨架，提升加载体验；
2. **实时搜索筛选**：游戏库关键词过滤（防抖 180ms）与空状态提示；
3. **多条件排序**：按评分、下载量（解析「亿 / 万」单位）、更新时间排序；
4. **数字滚动动画**：排行榜评分、我的页面统计数字基于 `requestAnimationFrame` 递增；
5. **收藏 / 点赞持久化**：详情页收藏、社区与帖子点赞，使用 localStorage 记忆并在多个页面同步；
6. **明暗主题切换**：全站 CSS 变量主题、记忆偏好、局部页面开关同步，页面加载前预置避免闪屏；
7. **滚动显现动画**：卡片进入视口时渐入上浮（IntersectionObserver）；
8. **评分星级交互**：详情页 1–5 星悬停预览、点击打分、发布评价后即时渲染；
9. **后台管理 CRUD**：新增 / 编辑 / 删除游戏、表单校验、弹窗、确认删除、统计与分类占比实时刷新；
10. **登录表单校验**：手机号与密码格式校验、错误提示、密码显隐、登录中状态；
11. **返回顶部按钮**：滚动超过阈值后淡入，平滑回到顶部；
12. **AI 多轮对话**：消息气泡、typing 动画、发送中禁用、错误兜底与最近 10 条上下文压缩；
13. **知识库上传管理**：文件选择、上传解析中状态、文件列表与删除、Toast 反馈；
14. **模型平台切换**：下拉切换硅基流动 / 七牛云并记忆选择，回答展示模型与来源标签。

## 九、命名规范

- 所有布局选择器统一使用姓名拼音首字母前缀 **`yhr_`**（叶浩然），例如：
  - `.yhr_app`、`.yhr_topbar`、`.yhr_home-topbar`、`.yhr_feature-card`、`.yhr_story-card`、`.yhr_detail-hero`、`.yhr_admin-row` 等；
  - 状态类使用 `is-` 前缀，如 `.is-active`、`.is-liked`、`.is-open`；
- 目录与文件名全部使用小写英文，无中文目录 / 中文文件名；
- 首页固定为 `index.html`，图片全部集中于 `images/` 并按用途分子目录；
- 每个页面 `<title>` 与文件头注释均包含姓名与完整学号。

## 十、资源与合规说明

- 全部图片资源为项目内手工绘制的 **SVG 矢量图**，无网络图片、无带文字截图、无第三方图片素材；
- 未使用 Bootstrap、Tailwind、jQuery、Vue、React、Flash 等第三方库；
- 未使用表格布局，页面布局基于 Flex / Grid；
- 字体使用系统字体栈，不引入网络字体；
- 少量图标勾选效果使用 CSS 内嵌 base64 SVG，属于课程允许的技术手段。

## 十一、Git 提交规范

项目使用 Git 管理，提交信息采用语义化前缀：

```text
feat:     新增功能
fix:      修复问题
style:    样式与交互细节调整
docs:     文档
chore:    工程配置、资源初始化
```

如需将项目上传到 Gitee / GitHub：

```bash
git remote add origin <你的仓库地址>
git push -u origin main
```

并在仓库设置中将项目设为 **公开（Public）**，或在提交评阅时添加教师账号为仓库成员。

## 十二、说明

- 后台管理的修改保存在浏览器 `localStorage`，可通过「恢复初始数据」按钮还原 `data/games.json` 中的初始数据；
- 「个人设置 → 清理数据」可清除本机的收藏、评价、评论等本地记录；
- 推荐使用最新版 Chrome / Edge 浏览器访问。