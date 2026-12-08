/*
 * 姓名：叶浩然  学号：24002120407
 * TapTap AI 助手 · 服务入口
 * 说明：同一个 Express 服务同时提供静态页面与 /api 接口
 */
require('dotenv').config();

const yhr_path = require('path');
const yhr_express = require('express');
const yhr_cors = require('cors');
const yhr_aiRoutes = require('./routes/yhr_ai_routes');

const yhr_app = yhr_express();
const yhr_root = yhr_path.join(__dirname, '..');
const yhr_port = Number(process.env.PORT) || 8408;

yhr_app.use(yhr_cors());
yhr_app.use(yhr_express.json({ limit: '1mb' }));

/* 保护后端源码与环境变量，禁止通过静态服务访问 */
yhr_app.use((yhr_req, yhr_res, yhr_next) => {
  if (/^\/(backend|node_modules)(\/|$)/.test(yhr_req.path)) {
    return yhr_res.status(404).json({ code: 1, msg: 'Not Found', data: {} });
  }
  yhr_next();
});

yhr_app.use('/api', yhr_aiRoutes);

yhr_app.use(yhr_express.static(yhr_root, { dotfiles: 'deny' }));

yhr_app.use((yhr_error, yhr_req, yhr_res, yhr_next) => {
  console.error('[服务异常] ' + yhr_error.message);
  yhr_res.status(500).json({ code: 1, msg: yhr_error.message || '服务器内部错误', data: {} });
});

yhr_app.listen(yhr_port, () => {
  console.log('TapTap AI 助手服务已启动：http://localhost:' + yhr_port);
  console.log('健康检查：http://localhost:' + yhr_port + '/api/health');
  console.log('AI 页面：http://localhost:' + yhr_port + '/ai.html');
});