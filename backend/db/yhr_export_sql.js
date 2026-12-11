/*
 * 姓名：叶浩然    学号：24002120407
 * 时间：2026-12-11
 * 文件：backend/db/yhr_export_sql.js
 * 说明：从 SQLite 数据库导出建表 SQL 与测试数据，生成项目根目录交付文件
 */

const yhr_fs = require('fs');
const yhr_path = require('path');
const yhr_db = require('./yhr_db');

yhr_db.yhr_initialize();

const yhr_outPath = yhr_path.join(__dirname, '..', '..', '24002120407-叶浩然.sql');

function yhr_sqlValue(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return String(value);
  return "'" + String(value).replace(/'/g, "''") + "'";
}

function yhr_dumpTable(yhr_table, yhr_columns, yhr_where) {
  const yhr_rows = yhr_db.yhr_db
    .prepare('SELECT ' + yhr_columns.join(', ') + ' FROM ' + yhr_table + ' ' + (yhr_where || '') + ' ORDER BY rowid ASC')
    .all();

  if (!yhr_rows.length) return '';

  const yhr_lines = yhr_rows.map((yhr_row) => {
    const yhr_values = yhr_columns.map((yhr_column) => yhr_sqlValue(yhr_row[yhr_column]));
    return 'INSERT INTO ' + yhr_table + ' (' + yhr_columns.join(', ') + ') VALUES (' + yhr_values.join(', ') + ');';
  });

  return '\n-- ----------------------------\n-- ' + yhr_table + ' 测试数据（' + yhr_rows.length + ' 条）\n-- ----------------------------\n' +
    yhr_lines.join('\n') + '\n';
}

let yhr_sql = `-- ============================================================
-- 高级网页设计 I 三级项目 · TapTap 游戏社区
-- 姓名：叶浩然    学号：24002120407
-- 时间：2026-12-11
-- 数据库：SQLite 3（路径 A：真实后端 + 真实数据库）
-- 说明：本文件由 backend/db/yhr_export_sql.js 从数据库导出，
--       包含全部建表语句与测试数据，可直接在 SQLite 中执行。
-- ============================================================

PRAGMA foreign_keys = ON;
`;

yhr_sql += '\n-- ----------------------------\n-- 建表语句（表名统一 yhr_ 前缀）\n-- ----------------------------\n';
yhr_sql += yhr_db.yhr_schema;

yhr_sql += yhr_dumpTable('yhr_games', [
  'id', 'name', 'en', 'category', 'tags', 'rating', 'rating_count', 'download', 'download_num',
  'size', 'version', 'developer', 'updated_at', 'cover', 'shots', 'reserve', 'hot', 'is_new',
  'summary', 'intro', 'created_at'
]);

yhr_sql += yhr_dumpTable('yhr_site_content', ['key', 'value']);
yhr_sql += yhr_dumpTable('yhr_rank_items', ['list_name', 'game_id', 'count', 'position']);
yhr_sql += yhr_dumpTable('yhr_posts', [
  'id', 'author', 'avatar', 'title', 'tags', 'time', 'views', 'likes', 'content', 'images', 'created_at'
]);
yhr_sql += yhr_dumpTable('yhr_comments', [
  'post_id', 'user_id', 'user', 'avatar', 'text', 'time', 'likes', 'created_at'
]);
yhr_sql += yhr_dumpTable('yhr_reviews', [
  'game_id', 'user_id', 'user', 'avatar', 'score', 'text', 'time', 'likes', 'created_at'
]);
yhr_sql += yhr_dumpTable('yhr_users', [
  'phone', 'password_hash', 'nickname', 'avatar', 'signature', 'platform', 'role', 'created_at', 'updated_at'
]);

yhr_fs.writeFileSync(yhr_outPath, yhr_sql, 'utf8');
console.log('SQL 已导出：' + yhr_outPath);
console.log('文件大小：' + Math.round(yhr_fs.statSync(yhr_outPath).size / 1024) + ' KB');