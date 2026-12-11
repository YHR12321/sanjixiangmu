/*
 * 姓名：叶浩然    学号：24002120407
 * 时间：2026-12-11
 * 文件：backend/routes/yhr_api_routes.js
 * 说明：三级项目路径 A 业务接口，统一响应格式 { code, message, data }
 */

const yhr_express = require('express');
const yhr_db = require('../db/yhr_db');

const yhr_router = yhr_express.Router();

/* ---------------- 统一响应 ---------------- */
function yhr_ok(res, data, message) {
  return res.json({
    code: 0,
    message: message || 'ok',
    data: data === undefined ? {} : data
  });
}

function yhr_fail(res, code, message, status) {
  return res.status(status || 400).json({ code: code, message: message, data: null });
}

function yhr_wrap(handler) {
  return function (req, res) {
    try {
      handler(req, res);
    } catch (error) {
      return yhr_fail(res, 1, error.message || '服务器处理失败');
    }
  };
}

/* ---------------- 登录鉴权 ---------------- */
function yhr_requireAuth(req, res, next) {
  const yhr_header = String(req.headers.authorization || '');
  const yhr_token = yhr_header.replace(/^Bearer\s+/i, '').trim();
  const yhr_user = yhr_db.yhr_getUserByToken(yhr_token);
  if (!yhr_user) {
    return yhr_fail(res, 401, '未登录或登录已过期', 401);
  }
  req.yhr_user = yhr_user;
  next();
}

/* 管理员权限：普通用户即使持有 token 也禁止访问后台接口 */
function yhr_requireAdmin(req, res, next) {
  yhr_requireAuth(req, res, function () {
    if (req.yhr_user.role !== 'admin') {
      return yhr_fail(res, 403, '仅管理员可访问后台管理', 403);
    }
    next();
  });
}

/* ================= 游戏 ================= */
yhr_router.get('/games', yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_queryGames({
    keyword: req.query.keyword,
    page: req.query.page,
    size: req.query.size,
    sort: req.query.sort
  }));
}));

yhr_router.get('/games/search', yhr_wrap((req, res) => {
  const yhr_keyword = String(req.query.kw || '').trim();
  if (!yhr_keyword) {
    return yhr_ok(res, { total: 0, page: 1, size: 20, list: [] });
  }
  yhr_ok(res, yhr_db.yhr_queryGames({
    keyword: yhr_keyword,
    page: req.query.page,
    size: req.query.size || 50,
    sort: req.query.sort
  }));
}));

yhr_router.get('/games/:id', yhr_wrap((req, res) => {
  const yhr_game = yhr_db.yhr_getGame(req.params.id);
  if (!yhr_game) return yhr_fail(res, 404, '没有找到该游戏', 404);
  yhr_ok(res, { game: yhr_game });
}));

/* ================= 首页与榜单 ================= */
yhr_router.get('/home', yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_getHome());
}));

yhr_router.get('/rank', yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_getRank());
}));

/* ================= 社区帖子 ================= */
yhr_router.get('/posts', yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_queryPosts({
    keyword: req.query.keyword,
    page: req.query.page,
    size: req.query.size
  }));
}));

yhr_router.get('/posts/search', yhr_wrap((req, res) => {
  const yhr_keyword = String(req.query.kw || '').trim();
  if (!yhr_keyword) {
    return yhr_ok(res, { total: 0, page: 1, size: 20, list: [] });
  }
  yhr_ok(res, yhr_db.yhr_queryPosts({
    keyword: yhr_keyword,
    page: req.query.page,
    size: req.query.size || 20
  }));
}));

yhr_router.get('/posts/:id', yhr_wrap((req, res) => {
  const yhr_post = yhr_db.yhr_getPost(req.params.id);
  if (!yhr_post) return yhr_fail(res, 404, '没有找到这篇帖子', 404);
  yhr_ok(res, { post: yhr_post });
}));

yhr_router.post('/posts/:id/comments', yhr_wrap((req, res) => {
  const yhr_comments = yhr_db.yhr_addComment(req.params.id, req.body || {});
  yhr_ok(res, { comments: yhr_comments }, '评论发布成功');
}));

yhr_router.post('/posts/:id/like', yhr_wrap((req, res) => {
  const yhr_likes = yhr_db.yhr_likePost(req.params.id, Boolean((req.body || {}).liked));
  yhr_ok(res, { likes: yhr_likes });
}));

/* ================= 玩家评价 ================= */
yhr_router.get('/games/:id/reviews', yhr_wrap((req, res) => {
  yhr_ok(res, { reviews: yhr_db.yhr_listReviews(req.params.id) });
}));

yhr_router.post('/games/:id/reviews', yhr_wrap((req, res) => {
  const yhr_reviews = yhr_db.yhr_addReview(req.params.id, req.body || {});
  yhr_ok(res, { reviews: yhr_reviews }, '评价发布成功');
}));

/* ================= 注册 / 登录 / 用户 ================= */
yhr_router.post('/auth/register', yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_register(req.body || {}), '注册成功');
}));

yhr_router.post('/auth/login', yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_login(req.body || {}), '登录成功');
}));

yhr_router.get('/auth/me', yhr_requireAuth, (req, res) => {
  yhr_ok(res, { user: req.yhr_user });
});

yhr_router.get('/users/:id/stats', yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_getUserStats(req.params.id));
}));

yhr_router.put('/users/:id', yhr_requireAuth, yhr_wrap((req, res) => {
  if (Number(req.params.id) !== Number(req.yhr_user.id)) {
    return yhr_fail(res, 403, '只能修改自己的资料', 403);
  }
  const yhr_user = yhr_db.yhr_updateUser(req.params.id, req.body || {});
  if (!yhr_user) return yhr_fail(res, 404, '用户不存在', 404);
  yhr_ok(res, { user: yhr_user }, '资料已保存');
}));

/* ================= 后台管理（需登录） ================= */
yhr_router.get('/admin/users', yhr_requireAdmin, yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_queryUsers({
    keyword: req.query.keyword,
    page: req.query.page,
    size: req.query.size
  }));
}));

yhr_router.post('/admin/users', yhr_requireAdmin, yhr_wrap((req, res) => {
  const yhr_user = yhr_db.yhr_createUserByAdmin(req.body || {});
  yhr_ok(res, { user: yhr_user }, '用户已新增');
}));

yhr_router.get('/admin/stats', yhr_requireAdmin, yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_getAdminStats());
}));

yhr_router.post('/admin/games', yhr_requireAdmin, yhr_wrap((req, res) => {
  const yhr_game = yhr_db.yhr_createGame(req.body || {});
  yhr_ok(res, { game: yhr_game }, '游戏已新增');
}));

yhr_router.put('/admin/games/:id', yhr_requireAdmin, yhr_wrap((req, res) => {
  const yhr_game = yhr_db.yhr_updateGame(req.params.id, req.body || {});
  if (!yhr_game) return yhr_fail(res, 404, '游戏不存在', 404);
  yhr_ok(res, { game: yhr_game }, '游戏资料已更新');
}));

yhr_router.delete('/admin/games/:id', yhr_requireAdmin, yhr_wrap((req, res) => {
  const yhr_deleted = yhr_db.yhr_deleteGame(req.params.id);
  if (!yhr_deleted) return yhr_fail(res, 404, '游戏不存在', 404);
  yhr_ok(res, { id: req.params.id }, '游戏已删除');
}));

yhr_router.post('/admin/posts', yhr_requireAdmin, yhr_wrap((req, res) => {
  const yhr_post = yhr_db.yhr_createPost(req.body || {});
  yhr_ok(res, { post: yhr_post }, '帖子已新增');
}));

yhr_router.put('/admin/posts/:id', yhr_requireAdmin, yhr_wrap((req, res) => {
  const yhr_post = yhr_db.yhr_updatePost(req.params.id, req.body || {});
  if (!yhr_post) return yhr_fail(res, 404, '帖子不存在', 404);
  yhr_ok(res, { post: yhr_post }, '帖子已更新');
}));

yhr_router.delete('/admin/posts/:id', yhr_requireAdmin, yhr_wrap((req, res) => {
  const yhr_deleted = yhr_db.yhr_deletePost(req.params.id);
  if (!yhr_deleted) return yhr_fail(res, 404, '帖子不存在', 404);
  yhr_ok(res, { id: req.params.id }, '帖子已删除');
}));

yhr_router.put('/admin/users/:id', yhr_requireAdmin, yhr_wrap((req, res) => {
  const yhr_user = yhr_db.yhr_updateUser(req.params.id, req.body || {});
  if (!yhr_user) return yhr_fail(res, 404, '用户不存在', 404);
  yhr_ok(res, { user: yhr_user }, '用户资料已更新');
}));

yhr_router.delete('/admin/users/:id', yhr_requireAdmin, yhr_wrap((req, res) => {
  if (Number(req.params.id) === Number(req.yhr_user.id)) {
    return yhr_fail(res, 400, '不能删除当前登录账号');
  }
  const yhr_deleted = yhr_db.yhr_deleteUser(req.params.id);
  if (!yhr_deleted) return yhr_fail(res, 404, '用户不存在', 404);
  yhr_ok(res, { id: req.params.id }, '用户已删除');
}));

yhr_router.post('/admin/reset', yhr_requireAdmin, yhr_wrap((req, res) => {
  yhr_ok(res, yhr_db.yhr_resetContent(), '已恢复初始数据');
}));

module.exports = yhr_router;