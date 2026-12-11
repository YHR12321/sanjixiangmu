/*
 * 姓名：叶浩然  学号：24002120407
 * 时间：2026-12-11
 * TapTap 游戏社区 · 服务入口
 * 说明：Express 同时提供静态页面、路径 A 数据库接口与 AI 助手接口
 */
require('dotenv').config();

const yhr_path = require('path');
const yhr_express = require('express');
const yhr_cors = require('cors');
const yhr_db = require('./db/yhr_db');
const yhr_apiRoutes = require('./routes/yhr_api_routes');
const yhr_aiRoutes = require('./routes/yhr_ai_routes');

const yhr_app = yhr_express();
const yhr_root = yhr_path.join(__dirname, '..');
const yhr_port = Number(process.env.PORT) || 8408;

/* 初始化 SQLite 数据库并导入初始数据 */
yhr_db.yhr_initialize();

yhr_app.use(yhr_cors());
yhr_app.use(yhr_express.json({ limit: '1mb' }));

/* 保护后端源码与环境变量，禁止通过静态服务访问 */
yhr_app.use((yhr_req, yhr_res, yhr_next) => {
  if (/^\/(backend|node_modules)(\/|$)/.test(yhr_req.path)) {
    return yhr_res.status(404).json({ code: 1, message: 'Not Found', data: null });
  }
  yhr_next();
});

/* 业务接口（路径 A：真实数据库）与 AI 助手接口 */
yhr_app.use('/api', yhr_apiRoutes);
yhr_app.use('/api', yhr_aiRoutes);

yhr_app.use(yhr_express.static(yhr_root, { dotfiles: 'deny' }));

yhr_app.use((yhr_error, yhr_req, yhr_res, yhr_next) => {
  console.error('[服务异常] ' + yhr_error.message);
  yhr_res.status(500).json({ code: 1, message: yhr_error.message || '服务器内部错误', data: null });
});

yhr_app.listen(yhr_port, () => {
  console.log('TapTap 游戏社区服务已启动：http://localhost:' + yhr_port);
  console.log('数据库文件：' + yhr_db.yhr_dbPath);
  console.log('健康检查：http://localhost:' + yhr_port + '/api/health');
  console.log('AI 页面：http://localhost:' + yhr_port + '/ai.html');
});