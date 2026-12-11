# agents.md · 项目开发约束

> 高级网页设计 I 三级项目 · TapTap 游戏社区
>
> 姓名：叶浩然　学号：24002120407　时间：2026-12-11

本文件用于约束本项目的目录结构、命名、接口、数据与文档规范，后续开发与 AI 协作均应遵守。

## 一、项目定位

- 选题：TapTap 移动客户端模仿，与前期四级项目内容保持一致；
- 端：移动端，**不要求响应式**，统一固定 480px 手机壳；
- 后端路径：**路径 A（真实后端 + 真实数据库）**，禁止退回本地 JSON / mock 作为业务数据源；
- 技术栈：原生 HTML5 + CSS3 + JavaScript（ES6）、Node.js + Express、SQLite（`node:sqlite`）、大模型 API。

## 二、目录约定

```text
├── *.html                 前台页面与后台管理页面
├── css/                   样式（yehaoran.css 统一入口 + base / app / pages）
├── js/                    页面脚本与公共脚本
├── data/                  首次建库的种子数据，不作为运行时数据源
├── backend/
│   ├── app.js             服务入口
│   ├── db/                数据库连接、建表、导出
│   ├── routes/            业务接口与 AI 接口
│   ├── controllers/       AI 控制器
│   ├── models/            大模型平台配置
│   └── utils/             文档解析、切片、检索
├── images/                本地图片与图标
└── 交付文档（接口、数据库、提示词、SQL、报告）
```

- 代码文件名与目录名使用小写英文；交付文档按「学号-姓名-类型」命名；
- 不新增中文代码文件名，不新增 `node_modules`、`.env`、数据库运行文件的提交。

## 三、命名规范

| 类型 | 规则 | 示例 |
| ---- | ---- | ---- |
| CSS 类名 / ID | `yhr_` 前缀 + 语义化小写 | `.yhr_library-card`、`#yhrAdminRows` |
| 状态类 | `is-` 前缀 | `.is-active`、`.is-liked`、`.is-open` |
| JS 变量 / 函数（顶层） | `yhr_` 前缀 + 小驼峰 | `yhr_state`、`yhr_loadGames` |
| JS 常量 | `yhr_` 前缀 + 大写下划线 | `yhr_COVERS` |
| 数据表 | `yhr_` 前缀 + 小写下划线 | `yhr_games`、`yhr_posts` |
| 接口路径 | 小写复数资源名 | `/api/games`、`/api/admin/users` |

- 禁止无意义命名（`a`、`div1`、`temp2`），禁止同一概念多种叫法；
- 文件头必须写明姓名、学号、时间。

## 四、接口规范

- 统一响应：`{ "code": 0, "message": "ok", "data": ... }`；
- 成功 `code = 0`；业务错误 `code = 1`；未登录 `code = 401`；
- 列表接口返回 `{ total, page, size, list }`；
- 分页参数：`page` 从 1 开始；`size` 列表接口默认 50，后台页面每页默认 8，最大 50；
- 搜索参数统一 `keyword`（管理端）或 `kw`（前台搜索接口）；
- 后台接口必须校验 `Authorization: Bearer <token>`，未登录返回 401；
- 前端统一通过 `YHR.api(url, options)` 请求，不直接写 `fetch` 业务代码。

## 五、数据库规范

- 数据库文件：`backend/data/yhr_taptap.db`；
- 表名统一 `yhr_` 前缀，字段使用小写下划线；
- 主键：业务实体使用 TEXT 业务 ID 或 INTEGER 自增；
- 所有写操作必须经过 `backend/db/yhr_db.js`，路由层不直接拼 SQL；
- 初始数据只来自 `data/*.json`，由 `yhr_initialize()` 首次导入；
- 密码使用 scrypt + 随机盐哈希，禁止明文存储；
- 密码、token 不得出现在接口响应中；
- 修改表结构后需重建数据库并运行 `npm run db:export` 更新 SQL 交付文件。

## 六、前端规范

- 每页结构包含页头、主体、页脚；页脚统一使用 `.yhr_footer`；
- 固定 480px 手机壳，不添加窄屏媒体查询；
- 不引入 Vue / React / jQuery / Bootstrap / Tailwind 等框架；
- 不使用 CDN、网络字体、带文字截图作为页面图片；
- 所有图片、图标使用 `images/` 下的本地资源；
- 交互效果优先使用原生事件委托、防抖、IntersectionObserver、requestAnimationFrame；
- 业务数据必须从 `/api` 获取，不得再读取 `data/*.json`。

## 七、安全规范

- API Key、密码、token 不得写入前端或提交到仓库；
- `.env`、`backend/uploads/`、`backend/data/yhr_kb.json`、`*.db` 已加入 `.gitignore`；
- Express 静态服务禁止访问 `/backend` 与 `/node_modules`；
- 后台页面与接口均需登录，未登录自动跳转登录页；
- 角色区分：普通用户 `role = user` 只能访问前台，管理员 `role = admin` 只能访问后台；后台接口必须校验管理员角色，普通用户返回 403。

## 八、文档与提交

- 必交文档：`agents.md`、`学号-姓名-prompt.md`、`学号-姓名-interface.md`、`学号-姓名-database.md`、`学号-姓名.sql`、项目报告；
- 提示词记录至少 10 条，包含时间、模型、提示词、产出与修改；
- 使用 Git 管理版本，提交信息采用 `feat / fix / style / docs / chore` 前缀；
- 发布仓库须为 Public，并在 README 中填写发布地址。

## 九、常用命令

```bash
cd backend
npm install        # 安装依赖
npm start          # 启动服务（自动建库）
npm run db:export  # 导出建表 SQL 与测试数据
node --check js/admin.js   # 单文件语法检查
```