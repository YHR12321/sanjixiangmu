-- ============================================================
-- 高级网页设计 I 三级项目 · TapTap 游戏社区
-- 姓名：叶浩然    学号：24002120407
-- 时间：2026-12-11
-- 数据库：SQLite 3（路径 A：真实后端 + 真实数据库）
-- 说明：本文件由 backend/db/yhr_export_sql.js 从数据库导出，
--       包含全部建表语句与测试数据，可直接在 SQLite 中执行。
-- ============================================================

PRAGMA foreign_keys = ON;

-- ----------------------------
-- 建表语句（表名统一 yhr_ 前缀）
-- ----------------------------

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

-- ----------------------------
-- yhr_games 测试数据（17 条）
-- ----------------------------
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('genshin', '原神', 'Genshin Impact', '角色扮演', '["开放世界","二次元","冒险"]', 9.1, '234.6万', '1.2亿', 120000000, '386MB', '5.2.0', '米哈游', '2026-11-20', 'images/covers/cover-genshin.svg', '["images/shots/shot-1.svg","images/shots/shot-2.svg","images/shots/shot-3.svg"]', 0, 1, 0, '跨越七国的开放世界冒险，寻找失散的血亲。', '《原神》是由米哈游自研的一款开放世界冒险游戏。你将扮演一位名为「旅行者」的神秘角色，在自由的旅行中邂逅性格各异、能力独特的同伴们，和他们一起击败强敌，找回失散的亲人，同时逐步发掘「原神」的真相。', '2026-12-11');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('starrail', '崩坏：星穹铁道', 'Honkai: Star Rail', '角色扮演', '["回合制","太空歌剧","二次元"]', 9.2, '198.2万', '1.1亿', 110000000, '412MB', '3.6.0', '米哈游', '2026-11-18', 'images/covers/cover-starrail.svg', '["images/shots/shot-2.svg","images/shots/shot-1.svg","images/shots/shot-3.svg"]', 0, 1, 0, '登上星穹列车，穿越银河，追寻「开拓」的意志。', '《崩坏：星穹铁道》是米哈游推出的冒险策略游戏。你将扮演银河中的一名旅客，与性格各异的同伴一同乘坐星穹列车，穿越银河，沿着「开拓」的足迹前往无数世界，化解由「星核」引发的危机。', '2026-12-10');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('hok', '王者荣耀', 'Honor of Kings', 'MOBA', '["竞技","团队","5v5"]', 8.6, '486.1万', '3.6亿', 360000000, '1.9GB', '10.8.1', '腾讯天美工作室群', '2026-11-25', 'images/covers/cover-hok.svg', '["images/shots/shot-3.svg","images/shots/shot-1.svg","images/shots/shot-2.svg"]', 0, 1, 0, '5v5 公平竞技，与好友并肩推掉敌方水晶。', '《王者荣耀》是腾讯天美工作室群推出的 MOBA 手游。百位英雄任你选择，三路兵线、野区资源、团战配合缺一不可。携手好友开黑，在王者峡谷中争夺属于你的荣耀。', '2026-12-09');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('pubg', '和平精英', 'Game for Peace', '射击', '["生存竞技","组队","战术"]', 8.2, '312.5万', '2.8亿', 280000000, '1.6GB', '1.32.0', '腾讯光子工作室群', '2026-11-12', 'images/covers/cover-pubg.svg', '["images/shots/shot-1.svg","images/shots/shot-3.svg","images/shots/shot-2.svg"]', 0, 1, 0, '百人空降海岛，最后存活的队伍赢得冠军。', '《和平精英》是腾讯光子工作室群研发的战术竞技手游。百名玩家空降海岛，搜集物资、淘汰对手，在不断缩小的信号区中生存到最后，与队友共享胜利的喜悦。', '2026-12-08');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('arknights', '明日方舟', 'Arknights', '策略', '["塔防","末世","剧情"]', 8.9, '126.4万', '6200万', 62000000, '1.2GB', '5.8.0', '鹰角网络', '2026-10-30', 'images/covers/cover-arknights.svg', '["images/shots/shot-2.svg","images/shots/shot-3.svg","images/shots/shot-1.svg"]', 0, 1, 0, '末世废土之上，带领干员守住最后的防线。', '《明日方舟》是一款策略向塔防手游。在名为「泰拉」的末日世界中，你将以「博士」的身份加入罗德岛，指挥干员们在高台与地面布防，抵御灾害与强敌，守护这片土地的希望。', '2026-12-07');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('sky', '光·遇', 'Sky: Children of the Light', '冒险', '["治愈","社交","探索"]', 8.8, '96.7万', '3800万', 38000000, '1.4GB', '0.27.1', 'thatgamecompany', '2026-09-16', 'images/covers/cover-sky.svg', '["images/shots/shot-3.svg","images/shots/shot-2.svg","images/shots/shot-1.svg"]', 0, 1, 0, '在云海之间翱翔，与陌生人默契同行。', '《光·遇》是 thatgamecompany 制作的一款唯美社交冒险游戏。你将化身「光之后裔」，在云端的国度中自由飞行、点亮蜡烛、收集祝福，与世界各地陌生的旅人牵手同行。', '2026-12-06');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('wuthering', '鸣潮', 'Wuthering Waves', '角色扮演', '["开放世界","动作","末世"]', 7.9, '87.3万', '4100万', 41000000, '1.8GB', '2.4.0', '库洛游戏', '2026-11-28', 'images/covers/cover-wuthering.svg', '["images/shots/shot-1.svg","images/shots/shot-2.svg","images/shots/shot-3.svg"]', 0, 1, 1, '在残象侵袭的世界里，以疾风之势斩断命运。', '《鸣潮》是一款开放世界动作游戏。灾厄之后的「泰缇斯」世界满目疮痍，你将作为「漂泊者」苏醒，在高速战斗与自由探索中收集声骸、解锁共鸣，追寻失落文明的秘密。', '2026-12-05');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('zzz', '绝区零', 'Zenless Zone Zero', '动作', '["都市","连招","二次元"]', 8.4, '104.8万', '2900万', 29000000, '1.5GB', '1.6.0', '米哈游', '2026-11-05', 'images/covers/cover-zzz.svg', '["images/shots/shot-2.svg","images/shots/shot-1.svg","images/shots/shot-3.svg"]', 0, 1, 1, '新艾利都的街头，绳匠与代理人的双面人生。', '《绝区零》是一款都市幻想动作游戏。在被「空洞」侵蚀的新艾利都，你将以「绳匠」身份带领代理人深入险境，用流畅的连招与极限闪避，在混乱与霓虹中打出属于自己的节奏。', '2026-12-04');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('egg', '蛋仔派对', 'Eggy Party', '休闲', '["派对","闯关","社交"]', 8, '268.9万', '2.1亿', 210000000, '1.1GB', '1.0.22', '网易游戏', '2026-11-22', 'images/covers/cover-egg.svg', '["images/shots/shot-3.svg","images/shots/shot-1.svg","images/shots/shot-2.svg"]', 0, 1, 0, '圆滚滚的蛋仔，翻滚闯关，和朋友一起胡闹。', '《蛋仔派对》是一款休闲派对游戏。操控圆滚滚的蛋仔，在各种脑洞大开的关卡中翻滚、碰撞、冲刺，和好友组队闯关，或者自己动手做一张地图让所有人来挑战。', '2026-12-03');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('identity', '第五人格', 'Identity V', '策略', '["非对称竞技","悬疑","哥特"]', 8.3, '176.2万', '1.4亿', 140000000, '1.3GB', '1.0.88', '网易游戏', '2026-10-18', 'images/covers/cover-identity.svg', '["images/shots/shot-2.svg","images/shots/shot-3.svg","images/shots/shot-1.svg"]', 0, 0, 0, '庄园的迷雾里，追与逃的非对称对抗。', '《第五人格》是网易推出的非对称竞技手游。哥特式画风下，监管者与求生者在欧利蒂丝庄园中展开追逐。破译密码机、救治队友、跳窗翻板，在紧张的追逐中寻找逃生之门。', '2026-12-11');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('reverse', '重返未来：1999', 'Reverse: 1999', '卡牌', '["复古","剧情","策略"]', 9, '68.4万', '1600万', 16000000, '1.7GB', '3.2.1', '深蓝互动', '2026-11-08', 'images/covers/cover-reverse.svg', '["images/shots/shot-3.svg","images/shots/shot-2.svg","images/shots/shot-1.svg"]', 0, 0, 0, '时间逆行至 1999，加入一场跨越世纪的冒险。', '《重返未来：1999》是一款复古英伦风卡牌游戏。1999 年的最后一天，世界被一场「暴雨」冲刷。你作为唯一的「司辰」，与神秘学家伙伴们一起穿越时代，寻找被抹去的真相。', '2026-12-10');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('honkai3', '崩坏3', 'Honkai Impact 3rd', '动作', '["二次元","动作","剧情"]', 8.1, '142.8万', '7400万', 74000000, '1.6GB', '8.1.0', '米哈游', '2026-09-28', 'images/covers/cover-honkai3.svg', '["images/shots/shot-1.svg","images/shots/shot-2.svg","images/shots/shot-3.svg"]', 0, 0, 0, '为世界上所有的美好而战，女武神出击。', '《崩坏3》是米哈游推出的 3D 动作角色扮演游戏。你将指挥女武神们对抗神秘的「崩坏」灾害，体验爽快连招与华丽演出，见证少女们在末日中的成长与抉择。', '2026-12-09');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('backpack', '背包英雄', 'Backpack Hero', '策略', '["Steam移植","策略","Roguelike"]', 9.3, '3.6万', '86万', 860000, '620MB', '1.4.2', 'Dopa Studio', '2026-11-28', 'images/generated/backpack-icon.jpg', '["images/generated/backpack-hero.jpg","images/generated/shop-equipment.jpg"]', 0, 1, 1, '背包整理，越整越强。Steam正版移植，首创 Roguelike + 背包玩法。', '《背包英雄》是一款围绕背包整理展开的 Roguelike 地牢探险游戏。每一件装备都会占据背包格子，合理摆放才能让战力最大化。整理、取舍、再出发，越整越强。', '2026-12-08');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('sword', '杖剑传说', 'Sword & Staff', '角色扮演', '["角色扮演","冒险","像素"]', 8.6, '18.2万', '420万', 4200000, '1.2GB', '2.3.0', '雷霆游戏', '2026-12-01', 'images/generated/shop-scene.jpg', '["images/generated/shop-scene.jpg","images/generated/shop-equipment.jpg"]', 0, 1, 1, '忙里偷闲，来玩杖剑！轻松冒险，装备越换越强。', '《杖剑传说》是一款轻松上手的像素风冒险 RPG。你将在新国度艾瑞斯中探索、战斗、收集装备，与伙伴一起挑战更强的敌人。忙里偷闲，来玩杖剑！', '2026-12-07');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('starfleet', '星轨远征', 'Starfleet Expedition', '策略', '["科幻","星际","舰队"]', 9, '12.6万', '310万', 3100000, '1.4GB', '1.8.0', '深空工作室', '2026-11-30', 'images/generated/starfleet-icon.jpg', '["images/generated/starfleet-hero.jpg"]', 0, 1, 1, '组建你的星际舰队，在环形行星的引力带中争夺航路。', '《星轨远征》是一款科幻星际策略游戏。你将担任舰队指挥官，在环形行星的引力带中开辟航路，招募舰长、改装战舰、调度补给，与来自各星区的势力周旋。每一次跃迁都可能遇见新的盟友，也可能是伏击。', '2026-12-06');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('fog', '雾隐侦探社', 'Fog Detective Agency', '悬疑', '["推理","剧情","解谜"]', 8.9, '9.8万', '260万', 2600000, '980MB', '2.1.3', '雨夜工作室', '2026-11-26', 'images/generated/fog-icon.jpg', '["images/generated/fog-hero.jpg"]', 0, 1, 1, '雨夜、旧巷、一盏昏黄的灯，每个证词都藏着第二层意思。', '《雾隐侦探社》是一款剧情向悬疑推理游戏。你接手一间开在旧巷深处的侦探社，从一封没有署名的委托开始，走访证人、比对证物、复盘时间线。雨一直在下，而真相往往藏在被忽略的细节里。', '2026-12-05');
INSERT INTO yhr_games (id, name, en, category, tags, rating, rating_count, download, download_num, size, version, developer, updated_at, cover, shots, reserve, hot, is_new, summary, intro, created_at) VALUES ('skyfarm', '云上农场', 'Sky Farm', '模拟经营', '["治愈","建造","休闲"]', 8.7, '15.4万', '480万', 4800000, '760MB', '1.5.6', '暖云游戏', '2026-11-24', 'images/generated/skyfarm-icon.jpg', '["images/generated/skyfarm-hero.jpg"]', 0, 0, 1, '在漂浮的云岛上种田、建屋、养一群会飞的羊。', '《云上农场》是一款治愈系模拟经营游戏。你拥有一座漂浮在云海之上的小岛，可以开垦梯田、修建风车与木屋、搭乘热气球往返于群岛之间。没有催促，也没有失败，慢慢把荒岛经营成理想中的家。', '2026-12-04');

-- ----------------------------
-- yhr_site_content 测试数据（3 条）
-- ----------------------------
INSERT INTO yhr_site_content (key, value) VALUES ('featured', '{"gameId":"backpack","art":"images/generated/backpack-hero.jpg","icon":"images/generated/backpack-icon.jpg","badge":"编辑推荐","headline":"背包整理，越整越强","subline":"Steam正版移植，首创Roguelike+背包玩法","name":"背包英雄","meta":"Steam移植 · 策略 · Roguelike","score":"9.3"}');
INSERT INTO yhr_site_content (key, value) VALUES ('story', '{"gameId":"sword","left":"images/generated/shop-scene.jpg","right":"images/generated/shop-equipment.jpg","name":"杖剑传说","tagline":"忙里偷闲，来玩杖剑！","badges":["昨天新版本上线","近30天85%玩家给出了好评"],"bubble":"听说新版本上线，更强的装备来了！","caption":"挑战新国度：艾瑞斯\n需要换件更强力的装备。","score":"8.6"}');
INSERT INTO yhr_site_content (key, value) VALUES ('more', '[{"gameId":"starfleet","art":"images/generated/starfleet-hero.jpg","name":"星轨远征","meta":"策略 · 科幻 · 星际舰队","tagline":"组建舰队，在环形行星的引力带中争夺航路。","badge":"新游首发","score":"9.0","download":"310万"},{"gameId":"fog","art":"images/generated/fog-hero.jpg","name":"雾隐侦探社","meta":"悬疑 · 推理 · 剧情","tagline":"雨夜旧巷，每个证词都藏着第二层意思。","badge":"编辑推荐","score":"8.9","download":"260万"},{"gameId":"skyfarm","art":"images/generated/skyfarm-hero.jpg","name":"云上农场","meta":"模拟经营 · 治愈 · 建造","tagline":"在漂浮的云岛上种田、建屋，养一群会飞的羊。","badge":"口碑新作","score":"8.7","download":"480万"}]');

-- ----------------------------
-- yhr_rank_items 测试数据（26 条）
-- ----------------------------
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'genshin', '', 1);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'starrail', '', 2);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'hok', '', 3);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'starfleet', '', 4);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'pubg', '', 5);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'egg', '', 6);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'fog', '', 7);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'arknights', '', 8);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'identity', '', 9);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'skyfarm', '', 10);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'zzz', '', 11);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('hot', 'sky', '', 12);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('new', 'starfleet', '', 1);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('new', 'fog', '', 2);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('new', 'skyfarm', '', 3);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('new', 'wuthering', '', 4);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('new', 'zzz', '', 5);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('new', 'reverse', '', 6);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('new', 'starrail', '', 7);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('new', 'sky', '', 8);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('new', 'egg', '', 9);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('reserve', 'starfleet', '86.4万', 1);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('reserve', 'starrail', '52.1万', 2);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('reserve', 'wuthering', '31.7万', 3);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('reserve', 'fog', '28.9万', 4);
INSERT INTO yhr_rank_items (list_name, game_id, count, position) VALUES ('reserve', 'skyfarm', '12.3万', 5);

-- ----------------------------
-- yhr_posts 测试数据（6 条）
-- ----------------------------
INSERT INTO yhr_posts (id, author, avatar, title, tags, time, views, likes, content, images, created_at) VALUES ('p1', '璃月小导游', 'images/avatars/avatar-a.svg', '5.2 深渊满星配队思路，零氪也能打', '["原神","攻略"]', '2 小时前', 12840, 326, '["这期深渊上半是持续站场环境，下半对单点爆发要求更高。整体思路是上半稳住节奏，下半集中资源打关键窗口。","上半推荐双水加护盾的组合，容错率很高；下半把主力输出放在第二波，利用元素反应补足伤害。圣遗物词条不用极限，主词条对就能过。","最后提醒一下，12 层时间限制比较紧，进图前记得把队伍能量提前充满，进场先手一套能省下不少时间。"]', '["images/shots/shot-1.svg","images/shots/shot-3.svg"]', '2026-12-11');
INSERT INTO yhr_posts (id, author, avatar, title, tags, time, views, likes, content, images, created_at) VALUES ('p2', '银河列车员', 'images/avatars/avatar-b.svg', '3.6 剧情看完，聊聊「记忆」这条暗线', '["星穹铁道","剧情"]', '5 小时前', 9640, 512, '["这次版本的叙事明显收束了前几个版本的伏笔，尤其是关于「记忆」与「遗忘」的对照，很多台词前后呼应。","我最喜欢的是中段那场没有战斗的对话戏，角色的沉默比台词本身更有信息量。演出调度也比上个版本克制了很多。","当然也有遗憾，部分支线的节奏偏慢，如果不是剧情党可能会觉得拖。欢迎在评论区一起讨论。"]', '["images/shots/shot-2.svg"]', '2026-12-10');
INSERT INTO yhr_posts (id, author, avatar, title, tags, time, views, likes, content, images, created_at) VALUES ('p3', '晚风与海', 'images/avatars/avatar-c.svg', '鸣潮 2.4 回坑体验：战斗是真的爽', '["鸣潮","测评"]', '昨天', 21530, 874, '["半年没上线，这次 2.4 回来打了一周。最直观的感受是战斗手感依然在线，闪避反击的反馈很干脆。","新地图的探索密度比之前高，声骸收集终于不那么枯燥了。不过养成线还是老问题，新手追进度会比较累。","综合来看，喜欢动作游戏的值得试试，纯剧情党可以先云一下再决定。"]', '["images/shots/shot-3.svg","images/shots/shot-2.svg"]', '2026-12-09');
INSERT INTO yhr_posts (id, author, avatar, title, tags, time, views, likes, content, images, created_at) VALUES ('p4', '云上的旅人', 'images/avatars/avatar-d.svg', '在光遇里，被一个陌生人牵着手走完了整张图', '["光·遇","日常"]', '2 天前', 7680, 1206, '["刚入坑的时候什么都不懂，在雨林里迷路，被一个没有头像的小人牵着走了一整张图。","她一句话也没说，只是在我停下的地方等我，在我摔倒的地方点亮蜡烛。最后在终点，她向我鞠了一躬就下线了。","这大概就是这款游戏最特别的地方吧，陌生人之间的善意不需要语言。"]', '[]', '2026-12-08');
INSERT INTO yhr_posts (id, author, avatar, title, tags, time, views, likes, content, images, created_at) VALUES ('p5', '蛋仔工坊', 'images/avatars/avatar-b.svg', '自制了一张「天台跑酷」地图，欢迎来挑战', '["蛋仔派对","地图"]', '3 天前', 15320, 642, '["花了两周时间做的地图，主题是城市天台跑酷，一共 5 个关卡，最后一关有隐藏路线。","难度中等偏上，建议和好友一起玩，能互相拉一把。地图编号已经放在评论区置顶，玩过的朋友欢迎反馈。","如果卡关严重，我后面会做一期通关视频，先看看大家的完成率再决定。"]', '["images/shots/shot-3.svg"]', '2026-12-07');
INSERT INTO yhr_posts (id, author, avatar, title, tags, time, views, likes, content, images, created_at) VALUES ('p6', '罗德岛新博士', 'images/avatars/avatar-a.svg', '新手开局到底先练谁？求一份不踩坑的清单', '["明日方舟","求助"]', '4 天前', 4980, 96, '["刚入坑一周，资源比较紧张，想问问各位老博士，前期优先培养哪些干员比较划算？","目前主要卡在第三章，感觉输出不够，近卫和术师之间不知道怎么取舍。希望能有一份按照优先级排列的清单。","另外想问问，合成玉应该攒着还是先抽新手池？"]', '[]', '2026-12-06');

-- ----------------------------
-- yhr_comments 测试数据（13 条）
-- ----------------------------
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p1', NULL, '提瓦特旅行者', 'images/avatars/avatar-b.svg', '按这个思路一遍满星，感谢！', '1 小时前', 24, '2026-12-11');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p1', NULL, '七七想睡觉', 'images/avatars/avatar-c.svg', '下半没有主 C 的话有替代方案吗？', '48 分钟前', 6, '2026-12-11');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p1', NULL, '璃月小导游', 'images/avatars/avatar-a.svg', '回复 @七七想睡觉：可以用四星队伍，注意破盾顺序就行。', '30 分钟前', 11, '2026-12-11');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p2', NULL, '无名客', 'images/avatars/avatar-d.svg', '那段对话戏真的封神。', '3 小时前', 42, '2026-12-10');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p2', NULL, '开拓者号', 'images/avatars/avatar-c.svg', '支线确实有点长，但信息量够。', '2 小时前', 13, '2026-12-10');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p3', NULL, '漂泊者', 'images/avatars/avatar-a.svg', '同感，打击感是最大的优势。', '20 小时前', 33, '2026-12-09');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p3', NULL, '海风', 'images/avatars/avatar-d.svg', '养成确实劝退，但打起来真香。', '18 小时前', 9, '2026-12-09');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p4', NULL, '晨岛的风', 'images/avatars/avatar-b.svg', '看哭了，光遇真的是这样的游戏。', '1 天前', 88, '2026-12-08');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p4', NULL, '一只小光', 'images/avatars/avatar-c.svg', '我也遇到过，那种温暖会记很久。', '1 天前', 45, '2026-12-08');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p5', NULL, '滚来滚去', 'images/avatars/avatar-a.svg', '第二关跳台设计太妙了！', '2 天前', 26, '2026-12-07');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p5', NULL, '小蛋壳', 'images/avatars/avatar-d.svg', '求通关视频，卡在第四关。', '2 天前', 8, '2026-12-07');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p6', NULL, '干员调度员', 'images/avatars/avatar-c.svg', '优先练能站住的先锋和群奶，输出后面再补。', '3 天前', 31, '2026-12-06');
INSERT INTO yhr_comments (post_id, user_id, user, avatar, text, time, likes, created_at) VALUES ('p6', NULL, '老陈的盾', 'images/avatars/avatar-b.svg', '合成玉先攒，等限定池，别急。', '3 天前', 18, '2026-12-06');

-- ----------------------------
-- yhr_reviews 测试数据（51 条）
-- ----------------------------
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('genshin', NULL, '提瓦特旅行者', 'images/avatars/avatar-b.svg', 5, '开放世界的探索感依然顶级，新地图的地形设计很有想象力。', '2026-11-21', 128, '2026-12-11');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('genshin', NULL, '七七想睡觉', 'images/avatars/avatar-c.svg', 4, '剧情演出越来越好了，就是养成节奏偏慢，适合慢慢玩。', '2026-11-19', 76, '2026-12-10');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('genshin', NULL, '风起地', 'images/avatars/avatar-a.svg', 5, '音乐和美术是加分项，每次进新地图都像旅行。', '2026-11-15', 54, '2026-12-09');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('starrail', NULL, '无名客', 'images/avatars/avatar-d.svg', 5, '回合制做得很有策略深度，剧情演出在手游里属于第一梯队。', '2026-11-22', 210, '2026-12-10');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('starrail', NULL, '开拓者号', 'images/avatars/avatar-c.svg', 4, '角色塑造很用心，就是版本活动有点肝。', '2026-11-20', 63, '2026-12-09');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('starrail', NULL, '银鬃铁卫', 'images/avatars/avatar-b.svg', 5, '战斗演出太帅了，自动战斗也很省心。', '2026-11-16', 88, '2026-12-08');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('hok', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-09');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('hok', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-08');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('hok', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-07');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('pubg', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-08');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('pubg', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-07');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('pubg', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-06');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('arknights', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-07');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('arknights', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-06');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('arknights', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-05');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('sky', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-06');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('sky', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-05');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('sky', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-04');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('wuthering', NULL, '漂泊者', 'images/avatars/avatar-a.svg', 4, '战斗手感一流，闪避反击的反馈非常爽快。', '2026-11-28', 145, '2026-12-05');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('wuthering', NULL, '海风', 'images/avatars/avatar-d.svg', 3, '地图探索不错，但养成线对新手不太友好。', '2026-11-26', 52, '2026-12-04');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('wuthering', NULL, '声骸收藏家', 'images/avatars/avatar-c.svg', 5, '音乐和场景氛围拉满，跑图的时候很享受。', '2026-11-24', 71, '2026-12-03');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('zzz', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-04');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('zzz', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-03');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('zzz', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-02');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('egg', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-03');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('egg', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-02');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('egg', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-01');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('identity', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-02');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('identity', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-01');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('identity', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-11-30');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('reverse', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-01');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('reverse', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-11-30');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('reverse', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-11');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('honkai3', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-11-30');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('honkai3', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-11');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('honkai3', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-10');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('backpack', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-11');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('backpack', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-10');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('backpack', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-09');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('sword', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-10');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('sword', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-09');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('sword', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-08');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('starfleet', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-09');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('starfleet', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-08');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('starfleet', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-07');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('fog', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-08');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('fog', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-07');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('fog', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-06');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('skyfarm', NULL, 'TapTap玩家', 'images/avatars/avatar-b.svg', 4, '整体体验不错，玩法有特色，值得一试。', '2026-11-20', 36, '2026-12-07');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('skyfarm', NULL, '路过的旅人', 'images/avatars/avatar-c.svg', 5, '美术风格很戳我，玩起来很上头。', '2026-11-18', 42, '2026-12-06');
INSERT INTO yhr_reviews (game_id, user_id, user, avatar, score, text, time, likes, created_at) VALUES ('skyfarm', NULL, '深夜游戏厅', 'images/avatars/avatar-d.svg', 3, '内容量还可以，希望后续多更新一些玩法。', '2026-11-12', 18, '2026-12-05');

-- ----------------------------
-- yhr_users 测试数据（2 条）
-- ----------------------------
INSERT INTO yhr_users (phone, password_hash, nickname, avatar, signature, platform, role, created_at, updated_at) VALUES ('13800138000', '401d967dfe8ba01105f73c95fea03ddb$15c4d09ce8796f206e87e0bf745607770d8f32d0d5b99286576b1553fd1d6cef2a593a3e99631d39b2923380e67c18288062d598ea05759a32a33aa5870aa0ad', '叶浩然', 'images/avatars/avatar-yhr.svg', '愿每一次探索都有好游戏相伴。', 'Android', 'admin', '2026-12-11T06:00:50.891Z', '2026-12-11T06:31:26.656Z');
INSERT INTO yhr_users (phone, password_hash, nickname, avatar, signature, platform, role, created_at, updated_at) VALUES ('13900139000', 'c5153f5e3e4e122c24c0b0bf4a78a790$d56ce729f63829ba748aad7eee4edf7604e2c0bdbfa7ea16c836172177079d108507b9addc82b4cea18a089402dd8be3e3a9bae3817052552b1b13b81ab2a6a9', '璃月小导游', 'images/avatars/avatar-a.svg', '逛逛游戏库，记录每一次心动。', 'Android', 'user', '2026-12-11T06:30:27.945Z', '2026-12-11T06:30:45.414Z');
