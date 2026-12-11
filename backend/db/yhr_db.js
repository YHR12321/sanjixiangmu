/*
 * 姓名：叶浩然    学号：24002120407
 * 时间：2026-12-11
 * 文件：backend/db/yhr_db.js
 * 说明：三级项目路径 A 数据库层，使用 Node.js 内置 node:sqlite 提供真实数据库
 */

const yhr_fs = require('fs');
const yhr_path = require('path');
const yhr_crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const yhr_root = yhr_path.join(__dirname, '..', '..');
const yhr_seedDir = yhr_path.join(yhr_root, 'data');
const yhr_dbPath = yhr_path.join(__dirname, '..', 'data', 'yhr_taptap.db');

yhr_fs.mkdirSync(yhr_path.dirname(yhr_dbPath), { recursive: true });

const yhr_db = new DatabaseSync(yhr_dbPath);
yhr_db.exec('PRAGMA journal_mode = WAL;');
yhr_db.exec('PRAGMA foreign_keys = ON;');

/* ---------------- 建表 SQL（表名统一 yhr_ 前缀） ---------------- */
const yhr_schema = `
CREATE TABLE IF NOT EXISTS yhr_games (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  en TEXT DEFAULT '',
  category TEXT DEFAULT '',
  tags TEXT DEFAULT '[]',
  rating REAL DEFAULT 0,
  rating_count TEXT DEFAULT '0',
  download TEXT DEFAULT '',
  download_num INTEGER DEFAULT 0,
  size TEXT DEFAULT '',
  version TEXT DEFAULT '',
  developer TEXT DEFAULT '',
  updated_at TEXT DEFAULT '',
  cover TEXT DEFAULT '',
  shots TEXT DEFAULT '[]',
  reserve INTEGER DEFAULT 0,
  hot INTEGER DEFAULT 0,
  is_new INTEGER DEFAULT 0,
  summary TEXT DEFAULT '',
  intro TEXT DEFAULT '',
  created_at TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS yhr_site_content (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS yhr_rank_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  list_name TEXT NOT NULL,
  game_id TEXT NOT NULL,
  count TEXT DEFAULT '',
  position INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS yhr_posts (
  id TEXT PRIMARY KEY,
  author TEXT NOT NULL,
  avatar TEXT DEFAULT '',
  title TEXT NOT NULL,
  tags TEXT DEFAULT '[]',
  time TEXT DEFAULT '',
  views INTEGER DEFAULT 0,
  likes INTEGER DEFAULT 0,
  content TEXT DEFAULT '[]',
  images TEXT DEFAULT '[]',
  created_at TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS yhr_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id TEXT NOT NULL,
  user_id INTEGER,
  user TEXT NOT NULL,
  avatar TEXT DEFAULT '',
  text TEXT NOT NULL,
  time TEXT DEFAULT '',
  likes INTEGER DEFAULT 0,
  created_at TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS yhr_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game_id TEXT NOT NULL,
  user_id INTEGER,
  user TEXT NOT NULL,
  avatar TEXT DEFAULT '',
  score REAL DEFAULT 5,
  text TEXT NOT NULL,
  time TEXT DEFAULT '',
  likes INTEGER DEFAULT 0,
  created_at TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS yhr_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nickname TEXT DEFAULT '',
  avatar TEXT DEFAULT '',
  signature TEXT DEFAULT '',
  platform TEXT DEFAULT 'Android',
  role TEXT DEFAULT 'user',
  token TEXT DEFAULT '',
  token_expire TEXT DEFAULT '',
  created_at TEXT DEFAULT '',
  updated_at TEXT DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_yhr_comments_post ON yhr_comments (post_id);
CREATE INDEX IF NOT EXISTS idx_yhr_reviews_game ON yhr_reviews (game_id);
CREATE INDEX IF NOT EXISTS idx_yhr_posts_title ON yhr_posts (title);
CREATE INDEX IF NOT EXISTS idx_yhr_games_name ON yhr_games (name);
`;

/* ---------------- 工具函数 ---------------- */
function yhr_today() {
  return new Date().toISOString().slice(0, 10);
}

function yhr_nowIso() {
  return new Date().toISOString();
}

function yhr_dateBefore(days) {
  const yhr_date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return yhr_date.toISOString().slice(0, 10);
}

function yhr_parseCount(text) {
  if (typeof text === 'number') return Math.round(text);
  if (!text) return 0;
  const yhr_str = String(text).trim();
  if (yhr_str.indexOf('亿') > -1) return Math.round(parseFloat(yhr_str) * 100000000);
  if (yhr_str.indexOf('万') > -1) return Math.round(parseFloat(yhr_str) * 10000);
  return Math.round(parseFloat(yhr_str) || 0);
}

function yhr_readSeed(name, fallback) {
  try {
    return JSON.parse(yhr_fs.readFileSync(yhr_path.join(yhr_seedDir, name), 'utf8'));
  } catch (yhr_error) {
    console.error('[种子数据] 读取失败：' + name + '，' + yhr_error.message);
    return fallback;
  }
}

function yhr_hashPassword(password) {
  const yhr_salt = yhr_crypto.randomBytes(16).toString('hex');
  const yhr_hash = yhr_crypto.scryptSync(String(password), yhr_salt, 64).toString('hex');
  return yhr_salt + '$' + yhr_hash;
}

function yhr_verifyPassword(password, stored) {
  const yhr_parts = String(stored || '').split('$');
  if (yhr_parts.length !== 2) return false;
  const yhr_hash = yhr_crypto.scryptSync(String(password), yhr_parts[0], 64).toString('hex');
  const yhr_a = Buffer.from(yhr_hash, 'hex');
  const yhr_b = Buffer.from(yhr_parts[1], 'hex');
  if (yhr_a.length !== yhr_b.length) return false;
  return yhr_crypto.timingSafeEqual(yhr_a, yhr_b);
}

function yhr_createToken() {
  return yhr_crypto.randomBytes(24).toString('hex');
}

/* ---------------- 行映射 ---------------- */
function yhr_mapGame(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    en: row.en,
    category: row.category,
    tags: JSON.parse(row.tags || '[]'),
    rating: row.rating,
    ratingCount: row.rating_count,
    download: row.download,
    downloadNum: row.download_num,
    size: row.size,
    version: row.version,
    developer: row.developer,
    updatedAt: row.updated_at,
    cover: row.cover,
    shots: JSON.parse(row.shots || '[]'),
    reserve: row.reserve,
    hot: Boolean(row.hot),
    isNew: Boolean(row.is_new),
    summary: row.summary,
    intro: row.intro,
    createdAt: row.created_at
  };
}

function yhr_mapPost(row) {
  if (!row) return null;
  return {
    id: row.id,
    author: row.author,
    avatar: row.avatar,
    title: row.title,
    tags: JSON.parse(row.tags || '[]'),
    time: row.time,
    views: row.views,
    likes: row.likes,
    content: JSON.parse(row.content || '[]'),
    images: JSON.parse(row.images || '[]'),
    comments: row.comment_count !== undefined ? [] : undefined,
    commentCount: row.comment_count !== undefined ? row.comment_count : undefined,
    createdAt: row.created_at
  };
}

function yhr_mapComment(row) {
  return {
    id: row.id,
    postId: row.post_id,
    user: row.user,
    avatar: row.avatar,
    text: row.text,
    time: row.time,
    likes: row.likes
  };
}

function yhr_mapReview(row) {
  return {
    id: row.id,
    gameId: row.game_id,
    user: row.user,
    avatar: row.avatar,
    score: row.score,
    text: row.text,
    time: row.time,
    likes: row.likes
  };
}

function yhr_mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    phone: row.phone,
    nickname: row.nickname,
    avatar: row.avatar,
    signature: row.signature,
    platform: row.platform,
    role: row.role || 'user',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

/* ---------------- 初始数据导入 ---------------- */
function yhr_seedContent() {
  const yhr_home = yhr_readSeed('home.json', {});
  const yhr_games = yhr_readSeed('games.json', { games: [] });
  const yhr_rank = yhr_readSeed('rank.json', {});
  const yhr_posts = yhr_readSeed('posts.json', { posts: [] });
  const yhr_reviews = yhr_readSeed('reviews.json', {});

  const yhr_insertGame = yhr_db.prepare(`
    INSERT INTO yhr_games (
      id, name, en, category, tags, rating, rating_count, download, download_num,
      size, version, developer, updated_at, cover, shots, reserve, hot, is_new,
      summary, intro, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  yhr_games.games.forEach((yhr_game, yhr_index) => {
    yhr_insertGame.run(
      yhr_game.id,
      yhr_game.name,
      yhr_game.en || yhr_game.name,
      yhr_game.category || '',
      JSON.stringify(yhr_game.tags || []),
      Number(yhr_game.rating) || 0,
      yhr_game.ratingCount || '0',
      yhr_game.download || '',
      yhr_parseCount(yhr_game.download),
      yhr_game.size || '',
      yhr_game.version || '1.0.0',
      yhr_game.developer || '',
      yhr_game.updatedAt || yhr_today(),
      yhr_game.cover || '',
      JSON.stringify(yhr_game.shots || []),
      Number(yhr_game.reserve) || 0,
      yhr_game.hot ? 1 : 0,
      yhr_game.isNew ? 1 : 0,
      yhr_game.summary || '',
      yhr_game.intro || '',
      yhr_dateBefore(yhr_index % 9)
    );
  });

  const yhr_insertContent = yhr_db.prepare(
    'INSERT INTO yhr_site_content (key, value) VALUES (?, ?)'
  );
  yhr_insertContent.run('featured', JSON.stringify(yhr_home.featured || {}));
  yhr_insertContent.run('story', JSON.stringify(yhr_home.story || {}));
  yhr_insertContent.run('more', JSON.stringify(yhr_home.more || []));

  const yhr_insertRank = yhr_db.prepare(
    'INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES (?, ?, ?, ?)'
  );
  ['hot', 'new'].forEach((yhr_list) => {
    (yhr_rank[yhr_list] || []).forEach((yhr_id, yhr_index) => {
      yhr_insertRank.run(yhr_list, typeof yhr_id === 'string' ? yhr_id : yhr_id.gameId, '', yhr_index + 1);
    });
  });
  (yhr_rank.reserve || []).forEach((yhr_item, yhr_index) => {
    yhr_insertRank.run('reserve', yhr_item.gameId, yhr_item.count || '', yhr_index + 1);
  });

  const yhr_insertPost = yhr_db.prepare(`
    INSERT INTO yhr_posts (id, author, avatar, title, tags, time, views, likes, content, images, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const yhr_insertComment = yhr_db.prepare(`
    INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at)
    VALUES (?, NULL, ?, ?, ?, ?, ?, ?)
  `);

  yhr_posts.posts.forEach((yhr_post, yhr_index) => {
    yhr_insertPost.run(
      yhr_post.id,
      yhr_post.author,
      yhr_post.avatar || '',
      yhr_post.title,
      JSON.stringify(yhr_post.tags || []),
      yhr_post.time || '',
      Number(yhr_post.views) || 0,
      Number(yhr_post.likes) || 0,
      JSON.stringify(yhr_post.content || []),
      JSON.stringify(yhr_post.images || []),
      yhr_dateBefore(yhr_index)
    );
    (yhr_post.comments || []).forEach((yhr_comment) => {
      yhr_insertComment.run(
        yhr_post.id,
        yhr_comment.user,
        yhr_comment.avatar || '',
        yhr_comment.text,
        yhr_comment.time || '',
        Number(yhr_comment.likes) || 0,
        yhr_dateBefore(yhr_index)
      );
    });
  });

  const yhr_insertReview = yhr_db.prepare(`
    INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at)
    VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?)
  `);
  yhr_games.games.forEach((yhr_game, yhr_index) => {
    const yhr_list = yhr_reviews[yhr_game.id] || yhr_reviews.default || [];
    yhr_list.forEach((yhr_review, yhr_reviewIndex) => {
      yhr_insertReview.run(
        yhr_game.id,
        yhr_review.user,
        yhr_review.avatar || '',
        Number(yhr_review.score) || 5,
        yhr_review.text,
        yhr_review.time || yhr_today(),
        Number(yhr_review.likes) || 0,
        yhr_dateBefore((yhr_index + yhr_reviewIndex) % 12)
      );
    });
  });
}

function yhr_seedDemoUser() {
  const yhr_admin = yhr_db.prepare('SELECT id FROM yhr_users WHERE phone = ?').get('13800138000');
  if (!yhr_admin) {
    yhr_db.prepare(`
      INSERT INTO yhr_users (
        phone, password_hash, nickname, avatar, signature, platform, role, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      '13800138000',
      yhr_hashPassword('123456'),
      '叶浩然',
      'images/avatars/avatar-yhr.svg',
      '愿每一次探索都有好游戏相伴。',
      'Android',
      'admin',
      yhr_nowIso(),
      yhr_nowIso()
    );
  }

  const yhr_user = yhr_db.prepare('SELECT id FROM yhr_users WHERE phone = ?').get('13900139000');
  if (!yhr_user) {
    yhr_db.prepare(`
      INSERT INTO yhr_users (
        phone, password_hash, nickname, avatar, signature, platform, role, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      '13900139000',
      yhr_hashPassword('123456'),
      '璃月小导游',
      'images/avatars/avatar-a.svg',
      '逛逛游戏库，记录每一次心动。',
      'Android',
      'user',
      yhr_nowIso(),
      yhr_nowIso()
    );
  }
}

function yhr_initialize() {
  yhr_db.exec(yhr_schema);

  /* 兼容旧数据库：补 role 字段并把演示账号设为管理员 */
  const yhr_columns = yhr_db.prepare('PRAGMA table_info(yhr_users)').all();
  if (!yhr_columns.some((yhr_column) => yhr_column.name === 'role')) {
    yhr_db.exec("ALTER TABLE yhr_users ADD COLUMN role TEXT DEFAULT 'user'");
  }

  const yhr_total = yhr_db.prepare('SELECT COUNT(*) AS total FROM yhr_games').get().total;
  if (!yhr_total) {
    yhr_db.exec('BEGIN');
    try {
      yhr_seedContent();
      yhr_db.exec('COMMIT');
    } catch (yhr_error) {
      yhr_db.exec('ROLLBACK');
      throw yhr_error;
    }
  }
  yhr_seedDemoUser();
  yhr_db.prepare("UPDATE yhr_users SET role = 'admin' WHERE phone = ?").run('13800138000');
  yhr_db.prepare("UPDATE yhr_users SET role = 'user' WHERE phone <> ? AND (role IS NULL OR role = '')").run('13800138000');
}

/* ---------------- 游戏查询与管理 ---------------- */
function yhr_queryGames(options) {
  const yhr_opt = options || {};
  const yhr_page = Math.max(1, Number(yhr_opt.page) || 1);
  const yhr_size = Math.min(50, Math.max(1, Number(yhr_opt.size) || 50));
  const yhr_keyword = String(yhr_opt.keyword || '').trim();
  const yhr_params = [];
  let yhr_where = '';

  if (yhr_keyword) {
    yhr_where = 'WHERE name LIKE ? OR developer LIKE ? OR category LIKE ? OR tags LIKE ?';
    const yhr_like = '%' + yhr_keyword + '%';
    yhr_params.push(yhr_like, yhr_like, yhr_like, yhr_like);
  }

  const yhr_total = yhr_db
    .prepare('SELECT COUNT(*) AS total FROM yhr_games ' + yhr_where)
    .get(...yhr_params).total;

  let yhr_order = 'ORDER BY rowid ASC';
  if (yhr_opt.sort === 'rating') yhr_order = 'ORDER BY rating DESC';
  if (yhr_opt.sort === 'download') yhr_order = 'ORDER BY download_num DESC';
  if (yhr_opt.sort === 'update') yhr_order = 'ORDER BY updated_at DESC';

  const yhr_rows = yhr_db
    .prepare(
      'SELECT * FROM yhr_games ' + yhr_where + ' ' + yhr_order + ' LIMIT ? OFFSET ?'
    )
    .all(...yhr_params, yhr_size, (yhr_page - 1) * yhr_size);

  return {
    total: yhr_total,
    page: yhr_page,
    size: yhr_size,
    list: yhr_rows.map(yhr_mapGame)
  };
}

function yhr_listAllGames() {
  return yhr_db.prepare('SELECT * FROM yhr_games ORDER BY rowid ASC').all().map(yhr_mapGame);
}

function yhr_getGame(id) {
  return yhr_mapGame(yhr_db.prepare('SELECT * FROM yhr_games WHERE id = ?').get(id));
}

function yhr_createGame(payload) {
  const yhr_body = payload || {};
  const yhr_name = String(yhr_body.name || '').trim();
  if (yhr_name.length < 2) {
    throw new Error('游戏名称至少需要 2 个字符');
  }
  const yhr_rating = Number(yhr_body.rating);
  if (Number.isNaN(yhr_rating) || yhr_rating < 0 || yhr_rating > 10) {
    throw new Error('评分必须是 0 到 10 之间的数字');
  }

  const yhr_tags = Array.isArray(yhr_body.tags) ? yhr_body.tags : [];
  const yhr_intro = String(yhr_body.intro || '').trim();
  const yhr_id = String(yhr_body.id || 'game' + Date.now());
  const yhr_created = yhr_today();

  yhr_db.prepare(`
    INSERT INTO yhr_games (
      id, name, en, category, tags, rating, rating_count, download, download_num,
      size, version, developer, updated_at, cover, shots, reserve, hot, is_new,
      summary, intro, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    yhr_id,
    yhr_name,
    String(yhr_body.en || yhr_name),
    String(yhr_body.category || '角色扮演'),
    JSON.stringify(yhr_tags.length ? yhr_tags : [String(yhr_body.category || '角色扮演')]),
    yhr_rating,
    String(yhr_body.ratingCount || '0'),
    String(yhr_body.download || ''),
    yhr_parseCount(yhr_body.download),
    String(yhr_body.size || '未知'),
    String(yhr_body.version || '1.0.0'),
    String(yhr_body.developer || '未知厂商'),
    String(yhr_body.updatedAt || yhr_created),
    String(yhr_body.cover || 'images/covers/cover-genshin.svg'),
    JSON.stringify(
      Array.isArray(yhr_body.shots) && yhr_body.shots.length
        ? yhr_body.shots
        : ['images/shots/shot-1.svg', 'images/shots/shot-2.svg', 'images/shots/shot-3.svg']
    ),
    Number(yhr_body.reserve) || 0,
    yhr_body.hot ? 1 : 0,
    yhr_body.isNew === undefined ? 1 : (yhr_body.isNew ? 1 : 0),
    String(yhr_body.summary || (yhr_intro ? yhr_intro.slice(0, 28) : yhr_name + '，新上架的游戏。')),
    yhr_intro || yhr_name + '，由 ' + String(yhr_body.developer || '未知厂商') + ' 发行的游戏。',
    yhr_created
  );

  return yhr_getGame(yhr_id);
}

function yhr_updateGame(id, payload) {
  const yhr_current = yhr_db.prepare('SELECT * FROM yhr_games WHERE id = ?').get(id);
  if (!yhr_current) return null;

  const yhr_body = payload || {};
  const yhr_name = yhr_body.name === undefined ? yhr_current.name : String(yhr_body.name).trim();
  if (yhr_name.length < 2) throw new Error('游戏名称至少需要 2 个字符');

  const yhr_rating = yhr_body.rating === undefined ? yhr_current.rating : Number(yhr_body.rating);
  if (Number.isNaN(yhr_rating) || yhr_rating < 0 || yhr_rating > 10) {
    throw new Error('评分必须是 0 到 10 之间的数字');
  }

  const yhr_download = yhr_body.download === undefined ? yhr_current.download : String(yhr_body.download);
  const yhr_tags = Array.isArray(yhr_body.tags)
    ? JSON.stringify(yhr_body.tags)
    : yhr_current.tags;

  yhr_db.prepare(`
    UPDATE yhr_games SET
      name = ?, en = ?, category = ?, tags = ?, rating = ?, rating_count = ?,
      download = ?, download_num = ?, size = ?, version = ?, developer = ?,
      updated_at = ?, cover = ?, shots = ?, summary = ?, intro = ?, is_new = ?
    WHERE id = ?
  `).run(
    yhr_name,
    yhr_body.en === undefined ? yhr_current.en : String(yhr_body.en),
    yhr_body.category === undefined ? yhr_current.category : String(yhr_body.category),
    yhr_tags,
    yhr_rating,
    yhr_body.ratingCount === undefined ? yhr_current.rating_count : String(yhr_body.ratingCount),
    yhr_download,
    yhr_parseCount(yhr_download),
    yhr_body.size === undefined ? yhr_current.size : String(yhr_body.size),
    yhr_body.version === undefined ? yhr_current.version : String(yhr_body.version),
    yhr_body.developer === undefined ? yhr_current.developer : String(yhr_body.developer),
    yhr_body.updatedAt === undefined ? yhr_today() : String(yhr_body.updatedAt),
    yhr_body.cover === undefined ? yhr_current.cover : String(yhr_body.cover),
    Array.isArray(yhr_body.shots) ? JSON.stringify(yhr_body.shots) : yhr_current.shots,
    yhr_body.summary === undefined ? yhr_current.summary : String(yhr_body.summary),
    yhr_body.intro === undefined ? yhr_current.intro : String(yhr_body.intro),
    yhr_body.isNew === undefined ? yhr_current.is_new : (yhr_body.isNew ? 1 : 0),
    id
  );

  return yhr_getGame(id);
}

function yhr_deleteGame(id) {
  const yhr_result = yhr_db.prepare('DELETE FROM yhr_games WHERE id = ?').run(id);
  return yhr_result.changes > 0;
}

/* ---------------- 首页与榜单 ---------------- */
function yhr_getHome() {
  const yhr_rows = yhr_db.prepare('SELECT key, value FROM yhr_site_content').all();
  const yhr_map = {};
  yhr_rows.forEach((yhr_row) => {
    yhr_map[yhr_row.key] = JSON.parse(yhr_row.value);
  });
  return {
    featured: yhr_map.featured || {},
    story: yhr_map.story || {},
    more: yhr_map.more || []
  };
}

function yhr_getRank() {
  const yhr_rows = yhr_db
    .prepare('SELECT * FROM yhr_rank_items ORDER BY list_name ASC, position ASC')
    .all();
  const yhr_result = { hot: [], new: [], reserve: [] };
  yhr_rows.forEach((yhr_row) => {
    if (yhr_row.list_name === 'reserve') {
      yhr_result.reserve.push({ gameId: yhr_row.game_id, count: yhr_row.count });
    } else if (yhr_result[yhr_row.list_name]) {
      yhr_result[yhr_row.list_name].push(yhr_row.game_id);
    }
  });
  return yhr_result;
}

/* ---------------- 社区帖子 ---------------- */
function yhr_queryPosts(options) {
  const yhr_opt = options || {};
  const yhr_page = Math.max(1, Number(yhr_opt.page) || 1);
  const yhr_size = Math.min(50, Math.max(1, Number(yhr_opt.size) || 50));
  const yhr_keyword = String(yhr_opt.keyword || '').trim();
  const yhr_params = [];
  let yhr_where = '';

  if (yhr_keyword) {
    yhr_where = 'WHERE title LIKE ? OR author LIKE ? OR tags LIKE ?';
    const yhr_like = '%' + yhr_keyword + '%';
    yhr_params.push(yhr_like, yhr_like, yhr_like);
  }

  const yhr_total = yhr_db
    .prepare('SELECT COUNT(*) AS total FROM yhr_posts ' + yhr_where)
    .get(...yhr_params).total;

  const yhr_rows = yhr_db.prepare(`
    SELECT p.*, (SELECT COUNT(*) FROM yhr_comments c WHERE c.post_id = p.id) AS comment_count
    FROM yhr_posts p
    ${yhr_where}
    ORDER BY p.created_at DESC, p.rowid DESC
    LIMIT ? OFFSET ?
  `).all(...yhr_params, yhr_size, (yhr_page - 1) * yhr_size);

  return {
    total: yhr_total,
    page: yhr_page,
    size: yhr_size,
    list: yhr_rows.map(yhr_mapPost)
  };
}

function yhr_getPost(id) {
  const yhr_row = yhr_db.prepare('SELECT * FROM yhr_posts WHERE id = ?').get(id);
  if (!yhr_row) return null;
  const yhr_post = yhr_mapPost(yhr_row);
  const yhr_comments = yhr_db
    .prepare('SELECT * FROM yhr_comments WHERE post_id = ? ORDER BY id ASC')
    .all(id)
    .map(yhr_mapComment);
  yhr_post.comments = yhr_comments;
  yhr_post.commentCount = yhr_comments.length;
  return yhr_post;
}

function yhr_createPost(payload) {
  const yhr_body = payload || {};
  const yhr_title = String(yhr_body.title || '').trim();
  if (yhr_title.length < 4) throw new Error('帖子标题至少需要 4 个字符');
  const yhr_content = Array.isArray(yhr_body.content) ? yhr_body.content : [];
  if (!yhr_content.length) throw new Error('帖子正文不能为空');

  const yhr_id = String(yhr_body.id || 'p' + Date.now());
  const yhr_tags = Array.isArray(yhr_body.tags) && yhr_body.tags.length
    ? yhr_body.tags
    : ['社区'];

  yhr_db.prepare(`
    INSERT INTO yhr_posts (id, author, avatar, title, tags, time, views, likes, content, images, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    yhr_id,
    String(yhr_body.author || 'TapTap 玩家'),
    String(yhr_body.avatar || 'images/avatars/avatar-yhr.svg'),
    yhr_title,
    JSON.stringify(yhr_tags),
    String(yhr_body.time || '刚刚'),
    Number(yhr_body.views) || 0,
    Number(yhr_body.likes) || 0,
    JSON.stringify(yhr_content),
    JSON.stringify(Array.isArray(yhr_body.images) ? yhr_body.images : []),
    yhr_today()
  );

  return yhr_getPost(yhr_id);
}

function yhr_updatePost(id, payload) {
  const yhr_row = yhr_db.prepare('SELECT * FROM yhr_posts WHERE id = ?').get(id);
  if (!yhr_row) return null;
  const yhr_body = payload || {};
  const yhr_title = yhr_body.title === undefined ? yhr_row.title : String(yhr_body.title).trim();
  if (yhr_title.length < 4) throw new Error('帖子标题至少需要 4 个字符');

  const yhr_content = Array.isArray(yhr_body.content)
    ? JSON.stringify(yhr_body.content)
    : yhr_row.content;
  if (JSON.parse(yhr_content).length === 0) throw new Error('帖子正文不能为空');

  yhr_db.prepare(`
    UPDATE yhr_posts SET
      author = ?, avatar = ?, title = ?, tags = ?, time = ?, views = ?, likes = ?, content = ?, images = ?
    WHERE id = ?
  `).run(
    yhr_body.author === undefined ? yhr_row.author : String(yhr_body.author),
    yhr_body.avatar === undefined ? yhr_row.avatar : String(yhr_body.avatar),
    yhr_title,
    Array.isArray(yhr_body.tags) ? JSON.stringify(yhr_body.tags) : yhr_row.tags,
    yhr_body.time === undefined ? yhr_row.time : String(yhr_body.time),
    yhr_body.views === undefined ? yhr_row.views : Number(yhr_body.views) || 0,
    yhr_body.likes === undefined ? yhr_row.likes : Number(yhr_body.likes) || 0,
    yhr_content,
    Array.isArray(yhr_body.images) ? JSON.stringify(yhr_body.images) : yhr_row.images,
    id
  );

  return yhr_getPost(id);
}

function yhr_deletePost(id) {
  const yhr_result = yhr_db.prepare('DELETE FROM yhr_posts WHERE id = ?').run(id);
  yhr_db.prepare('DELETE FROM yhr_comments WHERE post_id = ?').run(id);
  return yhr_result.changes > 0;
}

function yhr_addComment(postId, payload) {
  const yhr_post = yhr_db.prepare('SELECT id FROM yhr_posts WHERE id = ?').get(postId);
  if (!yhr_post) throw new Error('帖子不存在');
  const yhr_body = payload || {};
  const yhr_text = String(yhr_body.text || '').trim();
  if (yhr_text.length < 2) throw new Error('评论内容至少需要 2 个字');

  yhr_db.prepare(`
    INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    postId,
    yhr_body.userId ? Number(yhr_body.userId) : null,
    String(yhr_body.user || '游客玩家'),
    String(yhr_body.avatar || 'images/avatars/avatar-yhr.svg'),
    yhr_text,
    '刚刚',
    0,
    yhr_nowIso()
  );

  return yhr_db
    .prepare('SELECT * FROM yhr_comments WHERE post_id = ? ORDER BY id ASC')
    .all(postId)
    .map(yhr_mapComment);
}

function yhr_likePost(postId, liked) {
  const yhr_post = yhr_db.prepare('SELECT likes FROM yhr_posts WHERE id = ?').get(postId);
  if (!yhr_post) throw new Error('帖子不存在');
  const yhr_delta = liked ? 1 : -1;
  const yhr_likes = Math.max(0, Number(yhr_post.likes) + yhr_delta);
  yhr_db.prepare('UPDATE yhr_posts SET likes = ? WHERE id = ?').run(yhr_likes, postId);
  return yhr_likes;
}

/* ---------------- 玩家评价 ---------------- */
function yhr_listReviews(gameId) {
  return yhr_db
    .prepare('SELECT * FROM yhr_reviews WHERE game_id = ? ORDER BY id DESC')
    .all(gameId)
    .map(yhr_mapReview);
}

function yhr_addReview(gameId, payload) {
  const yhr_game = yhr_db.prepare('SELECT id FROM yhr_games WHERE id = ?').get(gameId);
  if (!yhr_game) throw new Error('游戏不存在');
  const yhr_body = payload || {};
  const yhr_text = String(yhr_body.text || '').trim();
  if (yhr_text.length < 3) throw new Error('评价内容至少需要 3 个字');
  let yhr_score = Number(yhr_body.score);
  if (Number.isNaN(yhr_score) || yhr_score < 1 || yhr_score > 5) {
    yhr_score = 5;
  }

  yhr_db.prepare(`
    INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
  `).run(
    gameId,
    yhr_body.userId ? Number(yhr_body.userId) : null,
    String(yhr_body.user || '游客玩家'),
    String(yhr_body.avatar || 'images/avatars/avatar-yhr.svg'),
    yhr_score,
    yhr_text,
    yhr_today(),
    yhr_nowIso()
  );

  return yhr_listReviews(gameId);
}

/* ---------------- 用户与登录 ---------------- */
function yhr_register(payload) {
  const yhr_body = payload || {};
  const yhr_phone = String(yhr_body.phone || '').trim();
  const yhr_password = String(yhr_body.password || '');
  const yhr_nickname = String(yhr_body.nickname || '').trim();

  if (!/^1\d{10}$/.test(yhr_phone)) throw new Error('手机号格式不正确');
  if (yhr_password.length < 6) throw new Error('密码至少需要 6 位');
  if (yhr_nickname.length < 2) throw new Error('昵称至少需要 2 个字符');

  const yhr_exists = yhr_db.prepare('SELECT id FROM yhr_users WHERE phone = ?').get(yhr_phone);
  if (yhr_exists) throw new Error('该手机号已注册，请直接登录');

  yhr_db.prepare(`
    INSERT INTO yhr_users (
      phone, password_hash, nickname, avatar, signature, platform, role, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'user', ?, ?)
  `).run(
    yhr_phone,
    yhr_hashPassword(yhr_password),
    yhr_nickname,
    'images/avatars/avatar-yhr.svg',
    '愿每一次探索都有好游戏相伴。',
    'Android',
    yhr_nowIso(),
    yhr_nowIso()
  );

  const yhr_row = yhr_db.prepare('SELECT * FROM yhr_users WHERE phone = ?').get(yhr_phone);
  return yhr_issueToken(yhr_row);
}

function yhr_issueToken(row) {
  const yhr_token = yhr_createToken();
  const yhr_expire = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  yhr_db.prepare('UPDATE yhr_users SET token = ?, token_expire = ?, updated_at = ? WHERE id = ?')
    .run(yhr_token, yhr_expire, yhr_nowIso(), row.id);
  return {
    token: yhr_token,
    user: yhr_mapUser(yhr_db.prepare('SELECT * FROM yhr_users WHERE id = ?').get(row.id))
  };
}

function yhr_login(payload) {
  const yhr_body = payload || {};
  const yhr_phone = String(yhr_body.phone || '').trim();
  const yhr_password = String(yhr_body.password || '');

  if (!/^1\d{10}$/.test(yhr_phone)) throw new Error('请输入正确的 11 位手机号');
  if (yhr_password.length < 6) throw new Error('密码至少需要 6 位');

  const yhr_row = yhr_db.prepare('SELECT * FROM yhr_users WHERE phone = ?').get(yhr_phone);
  if (!yhr_row) throw new Error('账号不存在，请先注册');
  if (!yhr_verifyPassword(yhr_password, yhr_row.password_hash)) {
    throw new Error('密码不正确');
  }
  return yhr_issueToken(yhr_row);
}

function yhr_getUserByToken(token) {
  if (!token) return null;
  const yhr_row = yhr_db.prepare('SELECT * FROM yhr_users WHERE token = ?').get(token);
  if (!yhr_row) return null;
  if (yhr_row.token_expire && yhr_row.token_expire < yhr_nowIso()) return null;
  return yhr_mapUser(yhr_row);
}

function yhr_updateUser(id, payload) {
  const yhr_row = yhr_db.prepare('SELECT * FROM yhr_users WHERE id = ?').get(Number(id));
  if (!yhr_row) return null;
  const yhr_body = payload || {};

  const yhr_phone = yhr_body.phone === undefined ? yhr_row.phone : String(yhr_body.phone).trim();
  if (!/^1\d{10}$/.test(yhr_phone)) throw new Error('手机号格式不正确');
  const yhr_duplicate = yhr_db
    .prepare('SELECT id FROM yhr_users WHERE phone = ? AND id <> ?')
    .get(yhr_phone, Number(id));
  if (yhr_duplicate) throw new Error('该手机号已被其他账号使用');

  yhr_db.prepare(`
    UPDATE yhr_users SET phone = ?, nickname = ?, avatar = ?, signature = ?, platform = ?, updated_at = ?
    WHERE id = ?
  `).run(
    yhr_phone,
    yhr_body.nickname === undefined ? yhr_row.nickname : String(yhr_body.nickname),
    yhr_body.avatar === undefined ? yhr_row.avatar : String(yhr_body.avatar),
    yhr_body.signature === undefined ? yhr_row.signature : String(yhr_body.signature),
    yhr_body.platform === undefined ? yhr_row.platform : String(yhr_body.platform),
    yhr_nowIso(),
    Number(id)
  );

  const yhr_password = String(yhr_body.password || '');
  if (yhr_password) {
    if (yhr_password.length < 6) throw new Error('密码至少需要 6 位');
    yhr_db.prepare('UPDATE yhr_users SET password_hash = ? WHERE id = ?')
      .run(yhr_hashPassword(yhr_password), Number(id));
  }

  return yhr_mapUser(yhr_db.prepare('SELECT * FROM yhr_users WHERE id = ?').get(Number(id)));
}

function yhr_createUserByAdmin(payload) {
  const yhr_body = payload || {};
  const yhr_phone = String(yhr_body.phone || '').trim();
  if (!/^1\d{10}$/.test(yhr_phone)) throw new Error('手机号格式不正确');
  const yhr_password = String(yhr_body.password || '123456');
  if (yhr_password.length < 6) throw new Error('密码至少需要 6 位');
  const yhr_exists = yhr_db.prepare('SELECT id FROM yhr_users WHERE phone = ?').get(yhr_phone);
  if (yhr_exists) throw new Error('该手机号已存在');

  yhr_db.prepare(`
    INSERT INTO yhr_users (
      phone, password_hash, nickname, avatar, signature, platform, role, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'user', ?, ?)
  `).run(
    yhr_phone,
    yhr_hashPassword(yhr_password),
    String(yhr_body.nickname || '玩家' + yhr_phone.slice(-4)),
    String(yhr_body.avatar || 'images/avatars/avatar-yhr.svg'),
    String(yhr_body.signature || '愿每一次探索都有好游戏相伴。'),
    String(yhr_body.platform || 'Android'),
    yhr_nowIso(),
    yhr_nowIso()
  );

  return yhr_mapUser(yhr_db.prepare('SELECT * FROM yhr_users WHERE phone = ?').get(yhr_phone));
}

function yhr_queryUsers(options) {
  const yhr_opt = options || {};
  const yhr_page = Math.max(1, Number(yhr_opt.page) || 1);
  const yhr_size = Math.min(50, Math.max(1, Number(yhr_opt.size) || 10));
  const yhr_keyword = String(yhr_opt.keyword || '').trim();
  const yhr_params = [];
  let yhr_where = '';

  if (yhr_keyword) {
    yhr_where = 'WHERE phone LIKE ? OR nickname LIKE ?';
    const yhr_like = '%' + yhr_keyword + '%';
    yhr_params.push(yhr_like, yhr_like);
  }

  const yhr_total = yhr_db
    .prepare('SELECT COUNT(*) AS total FROM yhr_users ' + yhr_where)
    .get(...yhr_params).total;

  const yhr_rows = yhr_db.prepare(`
    SELECT u.*,
      (SELECT COUNT(*) FROM yhr_reviews r WHERE r.user_id = u.id) AS review_count,
      (SELECT COUNT(*) FROM yhr_comments c WHERE c.user_id = u.id) AS comment_count
    FROM yhr_users u
    ${yhr_where}
    ORDER BY u.id ASC
    LIMIT ? OFFSET ?
  `).all(...yhr_params, yhr_size, (yhr_page - 1) * yhr_size);

  return {
    total: yhr_total,
    page: yhr_page,
    size: yhr_size,
    list: yhr_rows.map((yhr_row) => Object.assign(yhr_mapUser(yhr_row), {
      reviewCount: yhr_row.review_count,
      commentCount: yhr_row.comment_count
    }))
  };
}

function yhr_deleteUser(id) {
  const yhr_result = yhr_db.prepare('DELETE FROM yhr_users WHERE id = ?').run(Number(id));
  return yhr_result.changes > 0;
}

function yhr_getUserStats(id) {
  const yhr_userId = Number(id);
  const yhr_reviews = yhr_db
    .prepare('SELECT COUNT(*) AS total FROM yhr_reviews WHERE user_id = ?')
    .get(yhr_userId).total;
  const yhr_comments = yhr_db
    .prepare('SELECT COUNT(*) AS total FROM yhr_comments WHERE user_id = ?')
    .get(yhr_userId).total;
  return { reviews: yhr_reviews, comments: yhr_comments };
}

/* ---------------- 仪表盘统计 ---------------- */
function yhr_getAdminStats() {
  const yhr_games = yhr_db.prepare('SELECT * FROM yhr_games').all();
  const yhr_posts = yhr_db.prepare('SELECT * FROM yhr_posts').all();
  const yhr_users = yhr_db.prepare('SELECT * FROM yhr_users').all();

  let yhr_ratingSum = 0;
  let yhr_downloadSum = 0;
  const yhr_categoryMap = {};
  yhr_games.forEach((yhr_game) => {
    yhr_ratingSum += Number(yhr_game.rating) || 0;
    yhr_downloadSum += Number(yhr_game.download_num) || 0;
    yhr_categoryMap[yhr_game.category] = (yhr_categoryMap[yhr_game.category] || 0) + 1;
  });

  const yhr_categories = Object.keys(yhr_categoryMap)
    .map((yhr_name) => ({ name: yhr_name, count: yhr_categoryMap[yhr_name] }))
    .sort((yhr_a, yhr_b) => yhr_b.count - yhr_a.count);

  const yhr_recent = [];
  for (let yhr_i = 6; yhr_i >= 0; yhr_i -= 1) {
    const yhr_date = yhr_dateBefore(yhr_i);
    yhr_recent.push({
      date: yhr_date.slice(5),
      games: yhr_games.filter((yhr_game) => String(yhr_game.created_at).slice(0, 10) === yhr_date).length,
      posts: yhr_posts.filter((yhr_post) => String(yhr_post.created_at).slice(0, 10) === yhr_date).length,
      users: yhr_users.filter((yhr_user) => String(yhr_user.created_at).slice(0, 10) === yhr_date).length
    });
  }

  return {
    games: {
      total: yhr_games.length,
      avgRating: yhr_games.length ? (yhr_ratingSum / yhr_games.length) : 0,
      downloadTotal: yhr_downloadSum
    },
    posts: {
      total: yhr_posts.length,
      views: yhr_posts.reduce((yhr_sum, yhr_post) => yhr_sum + (Number(yhr_post.views) || 0), 0),
      likes: yhr_posts.reduce((yhr_sum, yhr_post) => yhr_sum + (Number(yhr_post.likes) || 0), 0)
    },
    users: { total: yhr_users.length },
    categories: yhr_categories,
    recent7: yhr_recent
  };
}

/* ---------------- 恢复初始数据 ---------------- */
function yhr_resetContent() {
  yhr_db.exec('BEGIN');
  try {
    yhr_db.exec('DELETE FROM yhr_games');
    yhr_db.exec('DELETE FROM yhr_site_content');
    yhr_db.exec('DELETE FROM yhr_rank_items');
    yhr_db.exec('DELETE FROM yhr_posts');
    yhr_db.exec('DELETE FROM yhr_comments');
    yhr_db.exec('DELETE FROM yhr_reviews');
    yhr_db.exec("DELETE FROM sqlite_sequence WHERE name IN ('yhr_rank_items','yhr_comments','yhr_reviews')");
    yhr_seedContent();
    yhr_db.exec('COMMIT');
  } catch (yhr_error) {
    yhr_db.exec('ROLLBACK');
    throw yhr_error;
  }
  return {
    games: yhr_db.prepare('SELECT COUNT(*) AS total FROM yhr_games').get().total,
    posts: yhr_db.prepare('SELECT COUNT(*) AS total FROM yhr_posts').get().total
  };
}

module.exports = {
  yhr_db,
  yhr_dbPath,
  yhr_schema,
  yhr_initialize,
  yhr_parseCount,
  yhr_today,
  yhr_listAllGames,
  yhr_queryGames,
  yhr_getGame,
  yhr_createGame,
  yhr_updateGame,
  yhr_deleteGame,
  yhr_getHome,
  yhr_getRank,
  yhr_queryPosts,
  yhr_getPost,
  yhr_createPost,
  yhr_updatePost,
  yhr_deletePost,
  yhr_addComment,
  yhr_likePost,
  yhr_listReviews,
  yhr_addReview,
  yhr_register,
  yhr_login,
  yhr_getUserByToken,
  yhr_updateUser,
  yhr_createUserByAdmin,
  yhr_queryUsers,
  yhr_deleteUser,
  yhr_getUserStats,
  yhr_getAdminStats,
  yhr_resetContent
};