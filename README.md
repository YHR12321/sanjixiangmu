# TapTap 模仿 · 移动端游戏社区网站（三级项目）

> 大连东软信息学院《高级网页设计 I》三级项目
>
> **作者：叶浩然　学号：24002120407**
>
> 选题：TapTap（与前期四级项目内容保持一致）
>
> 端与路径：**移动端**（不要求响应式，固定 480px 手机壳）＋ **后端路径 A：真实后端 + 真实数据库**

## 一、项目简介

本项目以 TapTap 移动客户端为原型，使用原生 HTML5 + CSS3 + JavaScript（ES6）实现手机 App 形态的网页应用，并使用 Node.js + Express + SQLite 提供真实后端与数据库。站点包含首页、游戏库、排行榜、游戏详情、社区、帖子详情、我的、个人设置、登录、注册、AI 游戏助手共 **11 个前台页面**，以及 **1 个后台管理页面**，覆盖「网站首页（一级）→ 栏目首页（二级）→ 内容页（三级）」的层级结构。

页面采用居中 480px 的 App 外壳与底部 Tab 导航，**移动端不做响应式适配**：页面宽度固定为 480px，桌面浏览器中呈现手机 App 的视觉效果。全站所有游戏、帖子、评论、评价、用户与榜单数据均来自 **SQLite 数据库**，首页、列表、详情、搜索、登录注册、后台管理全部通过 `/api` 接口读写，不再使用本地 JSON 作为业务数据源（`data/` 仅作为首次建库的初始种子）。

## 二、技术架构

| 层次 | 技术选型 | 说明 |
| ---- | -------- | ---- |
| 结构层 | 语义化 HTML5 | `header / main / footer / nav / section / article / figure` 等语义标签，每页包含页头、主体、页脚 |
| 样式层 | 原生 CSS3 | Flex + Grid、CSS 变量主题、关键帧动画，无 UI 框架；移动端固定 480px，不做窄屏适配 |
| 行为层 | 原生 JavaScript（ES6） | IIFE、事件委托、事件防抖、IntersectionObserver、requestAnimationFrame，无 jQuery / Vue / React |
| 后端 | Node.js + Express 5 | 静态页面、RESTful 业务接口、AI 助手接口，端口 8408 |
| 数据库 | SQLite（Node 内置 `node:sqlite`） | 数据库文件 `backend/data/yhr_taptap.db`，表名统一 `yhr_` 前缀，首次启动自动建表并导入种子数据 |
| 鉴权 | Token + scrypt 密码加密 | 登录/注册签发 7 天有效 token，密码使用 scrypt 加盐哈希；后台接口未登录返回 401 并跳转登录 |
| AI 后端 | Express + 大模型 API | 多轮对话、RAG 游戏知识库、来源标注，API Key 仅保存在后端 `.env` |
| 持久化 | SQLite + localStorage | 业务数据与用户资料存数据库；主题、收藏、点赞记录存浏览器本地 |
| 图形资源 | 本地 SVG + JPG | 本地图标雪碧图、封面、头像、截图与空状态插画，无 CDN、无网络字体 |

## 三、目录结构

```text
三四级项目/
├── index.html                       # 网站首页（一级页面）
├── library.html                     # 游戏库 / 搜索筛选（二级页面）
├── rank.html                        # 排行榜（二级页面）
├── detail.html                      # 游戏详情（三级页面）
├── community.html                   # 社区列表（二级页面）
├── post.html                        # 帖子详情（三级页面）
├── profile.html                     # 我的 / 个人中心
├── settings.html                    # 个人设置
├── login.html                       # 登录页
├── register.html                    # 注册页
├── ai.html                          # AI 游戏助手（LLM 应用）
├── admin.html                       # 后台管理（游戏 / 帖子 / 用户 + 仪表盘）
├── css/
│   ├── yehaoran.css                 # 全站统一外部样式入口（@import）
│   ├── base.css                     # 变量、重置、通用组件
│   ├── app.css                      # 应用外壳、顶部栏、底部导航、页脚
│   └── pages.css                    # 各页面与后台管理样式
├── js/
│   ├── theme-init.js                # 主题预加载
│   ├── common.js                    # 公共工具、统一接口请求、登录态
│   ├── index.js                     # 首页
│   ├── library.js                   # 游戏库：接口搜索、分类、排序
│   ├── rank.js                      # 排行榜
│   ├── detail.js                    # 游戏详情：评价发布
│   ├── community.js                 # 社区：点赞
│   ├── post.js                      # 帖子详情：点赞、评论
│   ├── profile.js                   # 我的：收藏、统计
│   ├── settings.js                  # 个人设置：资料保存
│   ├── login.js                     # 登录
│   ├── register.js                  # 注册
│   ├── ai.js                        # AI 助手
│   └── admin.js                     # 后台：鉴权、三实体 CRUD、仪表盘
├── data/                            # 首次建库的种子数据（业务数据以数据库为准）
├── backend/
│   ├── app.js                       # Express 入口：静态页面 + /api 接口
│   ├── db/
│   │   ├── yhr_db.js                # SQLite 建表、种子导入、数据访问
│   │   └── yhr_export_sql.js        # 导出建表 SQL 与测试数据
│   ├── routes/
│   │   ├── yhr_api_routes.js        # 业务接口（统一 code / message / data）
│   │   └── yhr_ai_routes.js         # AI 助手接口
│   ├── controllers/                 # AI 对话与知识库控制器
│   ├── models/                      # 大模型平台配置
│   ├── utils/                       # 文档解析、切片、检索、提示词
│   └── data/yhr_taptap.db           # SQLite 数据库（运行时生成，不提交）
├── images/                          # 本地图标、封面、头像、截图等
├── agents.md                        # 项目约束与命名规范
├── 24002120407-叶浩然-prompt.md      # 提示词记录（≥10 条）
├── 24002120407-叶浩然-interface.md   # 接口文档
├── 24002120407-叶浩然-database.md    # 数据库设计文档
├── 24002120407-叶浩然.sql            # 建表 SQL + 测试数据导出
└── README.md
```

## 四、页面清单

| 页面 | 文件 | 层级 | 主要功能 |
| ---- | ---- | ---- | -------- |
| 网站首页 | `index.html` | 一级 | 搜索入口、频道标签、编辑推荐大卡、广告卡、为你推荐、页脚 |
| 游戏库 | `library.html` | 二级 | 接口搜索（防抖）、分类筛选、评分/下载排序、双列卡片 |
| 排行榜 | `rank.html` | 二级 | 热玩榜 / 新游榜 / 预约榜切换、前三领奖台、数字滚动 |
| 游戏详情 | `detail.html?id=` | 三级 | 头图与资料、截图、简介展开、收藏/下载、评分与评价发布 |
| 社区 | `community.html` | 二级 | 帖子流、分类筛选、接口点赞 |
| 帖子详情 | `post.html?id=` | 三级 | 图文正文、点赞、评论发布 |
| 我的 | `profile.html` | 个人中心 | 登录态、数据统计、收藏管理、主题开关 |
| 个人设置 | `settings.html` | 个人中心 | 头像 / 昵称 / 手机号 / 签名保存到数据库 |
| 登录 | `login.html` | 功能页 | 后端登录、表单校验、token 保存、登录后跳转 |
| 注册 | `register.html` | 功能页 | 手机号注册、密码加密、注册后自动登录 |
| AI 助手 | `ai.html` | 功能页 | 多轮对话、RAG 来源、知识库上传、平台切换 |
| 后台管理 | `admin.html` | 后台 | 仪表盘、游戏/帖子/用户三实体 CRUD、搜索、分页、鉴权 |

## 五、数据库与接口

### 5.1 数据库

- 数据库：SQLite 3，文件位于 `backend/data/yhr_taptap.db`；
- 表：`yhr_games`、`yhr_posts`、`yhr_comments`、`yhr_reviews`、`yhr_users`、`yhr_rank_items`、`yhr_site_content`；
- 首次启动自动建表，并导入 17 款游戏、6 篇帖子、13 条评论、51 条评价、26 条榜单数据与演示账号；
- 详细字段、索引、测试数据与建表语句见 [数据库设计文档](24002120407-叶浩然-database.md) 与 [SQL 文件](24002120407-叶浩然.sql)。

### 5.2 业务接口

所有接口统一返回：

```json
{ "code": 0, "message": "ok", "data": {} }
```

| 分类 | 接口 | 说明 |
| ---- | ---- | ---- |
| 首页 / 榜单 | `GET /api/home`、`GET /api/rank` | 首页内容、三类榜单 |
| 游戏 | `GET /api/games`、`GET /api/games/search`、`GET /api/games/:id` | 列表、搜索、详情 |
| 评价 | `GET /api/games/:id/reviews`、`POST /api/games/:id/reviews` | 评价列表与发布 |
| 帖子 | `GET /api/posts`、`GET /api/posts/search`、`GET /api/posts/:id` | 列表、搜索、详情 |
| 互动 | `POST /api/posts/:id/like`、`POST /api/posts/:id/comments` | 点赞、评论 |
| 认证 | `POST /api/auth/register`、`POST /api/auth/login`、`GET /api/auth/me` | 注册、登录、当前用户 |
| 用户 | `GET /api/users/:id/stats`、`PUT /api/users/:id` | 统计、资料保存 |
| 后台 | `/api/admin/games|posts|users`、`GET /api/admin/stats`、`POST /api/admin/reset` | 三实体 CRUD、统计、恢复初始数据（需 token） |
| AI | `POST /api/chat`、`GET /api/kb/files`、`POST /api/kb/upload`、`DELETE /api/kb/files/:id`、`GET /api/health` | 大模型对话与知识库 |

完整参数、响应示例与错误码见 [接口文档](24002120407-叶浩然-interface.md)；业务接口共 29 个，另含 AI 助手 5 个接口。

## 六、运行方式

### 6.1 环境要求

- Node.js **24 及以上**（使用内置 `node:sqlite`，无需额外安装数据库或开启实验参数）；
- 现代浏览器（Chrome / Edge）。

### 6.2 启动步骤

```bash
# 1. 进入后端目录
cd backend

# 2. 安装依赖（首次）
npm install

# 3. 配置大模型 Key（参考 .env.example）
#    复制 .env.example 为 .env，并填写 API Key

# 4. 启动服务
npm start
```

浏览器访问：

- 前台首页：`http://localhost:8408/index.html`
- 后台管理：`http://localhost:8408/admin.html`（未登录会跳转登录页）
- AI 助手：`http://localhost:8408/ai.html`

> 必须通过后端服务访问，直接双击 HTML 或使用静态服务器时 `/api` 请求不可用。

### 6.3 演示账号

| 手机号 | 密码 | 角色 | 说明 |
| ------ | ---- | ---- | ---- |
| `13800138000` | `123456` | 管理员 | 登录后只能进入后台管理，访问前台页面会被送回后台 |
| `13900139000` | `123456` | 普通用户 | 只能浏览前台，点击后台管理不会跳转 |

也可以在注册页创建新账号，注册用户固定为普通用户角色；密码在服务端使用 scrypt 加盐哈希后存入 `yhr_users`。后台接口会校验角色，普通用户即使持有 token 也返回 403。

### 6.4 数据库维护

- 启动时自动建库、建表并导入种子数据；
- 后台「恢复初始数据」调用 `POST /api/admin/reset`，恢复游戏、帖子、评价与榜单（不删除用户）；
- 重新导出 SQL：`cd backend && npm run db:export`；
- 删除 `backend/data/yhr_taptap.db` 后重启，可完整重建数据库。

## 七、JavaScript 效果与动画

全站实现 14 个交互效果（要求 ≥ 6 个，至少覆盖 3 种）：

1. 骨架屏加载与 shimmer 动画；
2. 游戏库接口搜索（防抖 260ms）与空状态；
3. 多条件排序（评分 / 下载量 / 更新时间）；
4. 数字滚动（排行榜评分、个人中心统计）；
5. 收藏、安装、点赞本地持久化；
6. 浅色 / 深色主题切换与记忆；
7. 滚动显现动画（IntersectionObserver）；
8. 评分星级交互（悬停预览、点击打分、发布后即时渲染）；
9. 后台三实体 CRUD（弹窗、校验、确认删除）；
10. 登录 / 注册表单校验与密码显隐；
11. 返回顶部按钮；
12. AI 多轮对话与 typing 动画；
13. 知识库上传管理与 Toast 反馈；
14. 大模型平台切换与来源标注。

动画共 5 处：骨架屏呼吸、卡片滚动渐入、页面切换淡入、按钮与卡片过渡、AI 打字指示；覆盖 CSS `transition` 与 `animation` 两类。

## 八、命名与规范

- 所有类名、ID、JS 顶层变量与函数、数据表统一使用姓名拼音前缀 **`yhr_`**（叶浩然）；
- 状态类使用 `is-` 前缀，如 `.is-active`、`.is-liked`、`.is-open`；
- 目录与代码文件名全部使用小写英文；文件头注释包含姓名、学号、时间（2026-12-11）；
- 接口统一 `{ code, message, data }`，错误码见接口文档；
- 每个页面包含页头、主体、页脚；移动端固定 480px，不做响应式；
- 图片、图标、字体全部本地，无 CDN、无带文字截图冒充页面图片；
- 项目约束详见 [agents.md](agents.md)。

## 九、AI 游戏助手

1. **多轮对话**：前端保存最近 10 条消息，后端限制上下文长度；
2. **RAG 知识库**：启动时从数据库 `yhr_games` 读取 17 款游戏生成检索文档；支持上传 TXT / MD / PDF / DOC / DOCX / PPT / PPTX 并按 480 字切片；
3. **来源标注**：回答中的 `[编号]` 对应游戏或知识库文件，可点击跳转详情页；
4. **平台切换**：硅基流动 / 七牛云，API Key 仅保存在后端；
5. **安全**：`.env`、`node_modules`、上传文件与数据库文件均加入 `.gitignore`。

## 十、交付物与发布

| 交付物 | 状态 |
| ------ | ---- |
| 源码 | 本仓库 |
| 项目报告 | `高级网页设计I 三级项目报告2026-叶浩然-24002120407.docx`（初稿已生成，运行截图需补充） |
| 提示词记录 | `24002120407-叶浩然-prompt.md` |
| 接口文档 | `24002120407-叶浩然-interface.md` |
| 数据库文档 + SQL | `24002120407-叶浩然-database.md`、`24002120407-叶浩然.sql` |
| 演示视频 | 待录制（MP4，1–3 分钟） |
| 发布地址 | 待填写（Gitee / GitHub 公开仓库或部署地址） |

> 上传前请确认：仓库为 **Public**、首页可在线访问、Git 提交记录完整、压缩包不含 `node_modules` / `.env` / 数据库运行文件 / `.trae-html-share-packages`（源码约 6MB，满足 50MB 限制）。

## 十一、Git 提交规范

```text
feat:     新增功能
fix:      修复问题
style:    样式与交互细节调整
docs:     文档
chore:    工程配置、资源初始化
```

发布命令：

```bash
git remote add origin <仓库地址>
git push -u origin main
```