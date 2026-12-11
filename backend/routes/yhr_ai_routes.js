/*
 * 姓名：叶浩然  学号：24002120407
 * 时间：2026-12-11
 * TapTap AI 助手 · API 路由
 */
const yhr_path = require('path');
const yhr_fs = require('fs');
const yhr_multer = require('multer');
const yhr_express = require('express');
const yhr_controller = require('../controllers/yhr_ai_controller');

const yhr_router = yhr_express.Router();
const yhr_uploadDir = yhr_path.join(__dirname, '..', 'uploads');

yhr_fs.mkdirSync(yhr_uploadDir, { recursive: true });

const yhr_allowed = ['.txt', '.md', '.pdf', '.doc', '.docx', '.ppt', '.pptx'];

const yhr_storage = yhr_multer.diskStorage({
  destination: (yhr_req, yhr_file, yhr_cb) => yhr_cb(null, yhr_uploadDir),
  filename: (yhr_req, yhr_file, yhr_cb) => {
    const yhr_ext = yhr_path.extname(yhr_file.originalname).toLowerCase();
    yhr_cb(null, 'kb-' + Date.now() + '-' + Math.round(Math.random() * 1e6) + yhr_ext);
  }
});

const yhr_upload = yhr_multer({
  storage: yhr_storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (yhr_req, yhr_file, yhr_cb) => {
    const yhr_ext = yhr_path.extname(yhr_file.originalname).toLowerCase();
    if (yhr_allowed.indexOf(yhr_ext) === -1) {
      return yhr_cb(new Error('仅支持 TXT / MD / PDF / DOC / DOCX / PPT / PPTX 文件'));
    }
    yhr_cb(null, true);
  }
});

yhr_router.get('/health', yhr_controller.yhr_health);
yhr_router.post('/chat', yhr_controller.yhr_chat);
yhr_router.get('/kb/files', yhr_controller.yhr_getKbFiles);
yhr_router.post('/kb/upload', yhr_upload.single('file'), yhr_controller.yhr_uploadKb);
yhr_router.delete('/kb/files/:id', yhr_controller.yhr_removeKbFile);

module.exports = yhr_router;