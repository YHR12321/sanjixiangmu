# TapTap 模仿 · 移动端游戏社区网站

> 大连东软信息学院《高级网页设计 I》期末试题作品
>
> **作者：叶浩然　学号：24002120407**
>
> 选题：TapTap（移动 App 模仿与设计）

## 一、项目简介

本项目以 TapTap 移动客户端为原型，使用原生 HTML5 + CSS3 + JavaScript（ES6）从零实现了一个手机 App 形态的网页应用。站点包含首页推荐流、游戏库、排行榜、游戏详情、社区、帖子详情、个人中心、个人设置、登录与后台管理共 **10 个页面**，完整覆盖「网站首页（一级）→ 栏目首页（二级）→ 内容页（三级）」的层级结构。

页面采用居中 480px 的 App 外壳 + 底部 Tab 导航，在桌面浏览器中呈现手机 App 的视觉与交互，在窄屏设备上自适应铺满屏幕。首页按 TapTap 手机客户端布局复刻：顶部搜索栏 + Ai 入口 + 头像、频道标签栏（推荐 / 今日游戏 / Tap 制造 / 游戏分类 / PC 游戏 / 安卓榜）、编辑推荐大卡与双图广告卡、底部五项导航（找游戏 / 排行榜 / 社区 / 消息 / 我的游戏）。全站资源（图标、封面、Banner、头像、截图、空状态插画、AI 生成宣传图）均为项目内本地文件，不依赖任何网络资源与第三方库。

## 二、技术架构

| 层次 | 技术选型 | 说明 |
| ---- | -------- | ---- |
| 结构层 | 语义化 HTML5 | `header / main / nav / section / article / figure` 等语义标签 |
| 样式层 | 原生 CSS3 | Flex + Grid 布局、CSS 变量主题、媒体查询、关键帧动画，无任何 UI 框架 |
| 行为层 | 原生 JavaScript（ES6） | 模块化 IIFE、事件委托、IntersectionObserver、requestAnimationFrame，无 jQuery / Vue / React |
| 数据层 | 本地 Mock 接口 | 6 个 JSON 文件模拟后端接口，统一使用 `fetch` 异步请求 |
| 持久化 | localStorage | 主题、收藏、安装状态、登录态、点赞、评价、评论、后台数据 |
| 图形资源 | 本地 SVG + JPG | 矢量图标雪碧图、12 张游戏封面、4 张 AI 生成的游戏宣传图、3 张 Banner、5 个头像、3 张截图、空状态插画 |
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
│   └── admin.js            # 后台管理：统计、图表、增删改查
├── data/
│   ├── home.json           # 首页编辑推荐与广告卡数据
│   ├── feed.json           # 首页 Banner 与推荐数据
│   ├── games.json          # 14 款游戏资料（主数据）
│   ├── rank.json           # 热玩榜 / 新游榜 / 预约榜
│   ├── posts.json          # 社区帖子与评论
│   └── reviews.json        # 游戏玩家评价
├── images/
│   ├── logo.svg            # 站点 Logo
│   ├── icons.svg           # SVG 图标雪碧图
│   ├── empty.svg           # 空状态插画
│   ├── banners/            # 3 张首页 Banner
│   ├── covers/             # 12 张游戏封面
│   ├── keys/               # 12 张游戏主题原画（16:9，首页卡片与详情页）
│   ├── generated/          # 4 张 AI 生成的无文字游戏宣传图
│   ├── avatars/            # 5 个用户头像
│   └── shots/              # 3 张游戏截图
└── README.md
```

## 四、页面清单与层级

| 页面 | 文件 | 层级 | 主要功能 |
| ---- | ---- | ---- | -------- |
| 网站首页 | `index.html` | 一级 | 搜索栏、Ai 入口、频道标签、编辑推荐大卡、双图广告卡、五项底部导航 |
| 游戏库 | `library.html` | 二级 | 关键词搜索、分类筛选、多条件排序、空状态 |
| 排行榜 | `rank.html` | 二级 | 热玩榜 / 新游榜 / 预约榜切换、前三展示、数字滚动 |
| 游戏详情 | `detail.html?id=` | 三级 | 封面模糊头图、截图、简介展开、收藏、评分评价 |
| 社区 | `community.html` | 二级 | 帖子流、分类筛选、点赞 |
| 帖子详情 | `post.html?id=` | 三级 | 图文正文、点赞、评论发布 |
| 我的 | `profile.html` | 个人设置 | 个人卡片、数据统计、收藏管理、主题开关 |
| 个人设置 | `settings.html` | 个人设置 | 头像 / 昵称 / 签名编辑、深色模式、数据清理 |
| 后台管理 | `admin.html` | 后台 | 统计卡片、分类占比图、游戏增删改查 |
| 登录 | `login.html` | 功能页 | 表单校验、密码显隐、本地登录态 |

## 五、Mock 数据接口

所有数据均来自本地 `data/` 目录，使用 `fetch()` 访问，共 6 个接口：

| 接口 | 使用页面 | 主要字段 |
| ---- | -------- | -------- |
| `data/home.json` | 首页 | `featured`、`story`（两张推荐卡的文案与图片） |
| `data/feed.json` | 首页 | `recommend`（推荐游戏与推荐理由） |
| `data/games.json` | 首页、游戏库、排行榜、详情、我的、后台 | `id、name、category、tags、rating、download、size、version、developer、cover、shots、intro` |
| `data/rank.json` | 排行榜 | `hot / new / reserve` 三类榜单 |
| `data/posts.json` | 社区、帖子详情 | `author、avatar、title、content、images、tags、likes、comments` |
| `data/reviews.json` | 游戏详情 | 按游戏 `id` 组织的玩家评价数组 |

> 说明：由于浏览器对 `file://` 协议下的 `fetch` 存在跨域限制，**必须通过本地 HTTP 服务访问本项目**，详见「六、运行方式」。

## 六、运行方式

1. 使用 VS Code 打开项目根目录，安装 **Live Server** 插件，右键 `index.html` → `Open with Live Server`；
2. 或在项目根目录执行以下任一命令启动静态服务：

   ```bash
   # Node.js（推荐，无需额外依赖）
   npx serve .

   # Python 3
   python -m http.server 8080

   # PHP
   php -S localhost:8080
   ```

3. 浏览器访问 `http://localhost:8080/index.html`；
4. 演示账号：手机号 `13800138000`，密码 `123456`（任意符合格式的账号均可登录，数据只保存在本地）。

> 直接双击 HTML 文件打开时，页面样式与结构正常，但 `fetch` 数据接口会因跨域被拦截，请务必使用本地服务器。

## 七、JavaScript 效果清单

全站共实现 11 个有意义的前端交互效果（要求 ≥ 6 个）：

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
11. **返回顶部按钮**：滚动超过阈值后淡入，平滑回到顶部。

## 八、命名规范

- 所有布局选择器统一使用姓名拼音首字母前缀 **`yhr_`**（叶浩然），例如：
  - `.yhr_app`、`.yhr_topbar`、`.yhr_home-topbar`、`.yhr_feature-card`、`.yhr_story-card`、`.yhr_detail-hero`、`.yhr_admin-row` 等；
  - 状态类使用 `is-` 前缀，如 `.is-active`、`.is-liked`、`.is-open`；
- 目录与文件名全部使用小写英文，无中文目录 / 中文文件名；
- 首页固定为 `index.html`，图片全部集中于 `images/` 并按用途分子目录；
- 每个页面 `<title>` 与文件头注释均包含姓名与完整学号。

## 九、资源与合规说明

- 全部图片资源为项目内手工绘制的 **SVG 矢量图**，无网络图片、无带文字截图、无第三方图片素材；
- 未使用 Bootstrap、Tailwind、jQuery、Vue、React、Flash 等第三方库；
- 未使用表格布局，页面布局基于 Flex / Grid；
- 字体使用系统字体栈，不引入网络字体；
- 少量图标勾选效果使用 CSS 内嵌 base64 SVG，属于课程允许的技术手段。

## 十、Git 提交规范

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

## 十一、说明

- 后台管理的修改保存在浏览器 `localStorage`，可通过「恢复初始数据」按钮还原 `data/games.json` 中的初始数据；
- 「个人设置 → 清理数据」可清除本机的收藏、评价、评论等本地记录；
- 推荐使用最新版 Chrome / Edge 浏览器访问。