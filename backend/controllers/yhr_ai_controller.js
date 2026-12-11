/*
 * 姓名：叶浩然  学号：24002120407
 * 时间：2026-12-11
 * TapTap AI 助手 · 控制器
 * 说明：接口响应统一使用 { code, message, data }
 */
const yhr_fs = require('fs');
const { yhr_extractText, yhr_splitText } = require('../utils/yhr_text_extractor');
const {
  yhr_retrieve,
  yhr_buildContext,
  yhr_buildSources,
  yhr_systemPrompt,
  yhr_listKbFiles,
  yhr_addKbFile,
  yhr_deleteKbFile
} = require('../utils/yhr_knowledge');
const { yhr_createChatCompletion, yhr_getProvider } = require('../models/yhr_llm_model');

function yhr_decodeFileName(yhr_name) {
  try {
    const yhr_decoded = Buffer.from(yhr_name, 'latin1').toString('utf8');
    return yhr_decoded.includes('\uFFFD') ? yhr_name : yhr_decoded;
  } catch (yhr_error) {
    return yhr_name;
  }
}

/* ---------------- AI 对话（带游戏知识库检索） ---------------- */
const yhr_chat = async (yhr_req, yhr_res) => {
  const yhr_body = yhr_req.body || {};
  const yhr_messages = Array.isArray(yhr_body.messages) ? yhr_body.messages : [];
  const yhr_provider = yhr_body.provider || 'siliconflow';

  const yhr_history = yhr_messages
    .filter((yhr_item) => yhr_item && (yhr_item.role === 'user' || yhr_item.role === 'assistant'))
    .slice(-10)
    .map((yhr_item) => ({
      role: yhr_item.role,
      content: String(yhr_item.content || '').slice(0, 2000)
    }));

  const yhr_lastUser = yhr_history.filter((yhr_item) => yhr_item.role === 'user').pop();

  if (!yhr_lastUser || !yhr_lastUser.content.trim()) {
    return yhr_res.status(400).json({ code: 1, message: '请输入你想问的游戏问题', data: {} });
  }

  const yhr_docs = yhr_retrieve(yhr_lastUser.content);
  const yhr_context = yhr_buildContext(yhr_docs);
  const yhr_system = { role: 'system', content: yhr_systemPrompt(yhr_context) };

  try {
    const yhr_result = await yhr_createChatCompletion(
      [yhr_system].concat(yhr_history),
      yhr_provider
    );

    return yhr_res.json({
      code: 0,
      message: 'ok',
      data: {
        reply: yhr_result.reply,
        provider: yhr_result.provider,
        providerLabel: yhr_result.providerLabel,
        model: yhr_result.model,
        sources: yhr_buildSources(yhr_docs)
      }
    });
  } catch (yhr_error) {
    console.error('[AI 对话失败] ' + yhr_error.message);
    return yhr_res.status(500).json({ code: 1, message: yhr_error.message, data: {} });
  }
};

/* ---------------- 知识库文件上传 ---------------- */
const yhr_uploadKb = async (yhr_req, yhr_res) => {
  if (!yhr_req.file) {
    return yhr_res.status(400).json({ code: 1, message: '请选择要上传的知识库文件', data: {} });
  }

  const yhr_file = yhr_req.file;
  const yhr_ext = (yhr_file.originalname.match(/\.[^.]+$/) || [''])[0].toLowerCase();

  try {
    const yhr_text = await yhr_extractText(yhr_file.path, yhr_ext);
    const yhr_chunks = yhr_splitText(yhr_text);

    if (!yhr_text || yhr_text.length < 10 || !yhr_chunks.length) {
      throw new Error('未能从文件中解析出有效文本，请尝试 PDF / DOCX / TXT 格式');
    }

    const yhr_record = yhr_addKbFile({
      name: yhr_decodeFileName(yhr_file.originalname),
      type: yhr_ext.replace('.', ''),
      size: yhr_file.size,
      chunks: yhr_chunks
    });

    yhr_fs.unlink(yhr_file.path, () => {});

    console.log(
      '[知识库上传] ' + yhr_record.name + '，解析 ' + yhr_text.length +
      ' 字，切分 ' + yhr_chunks.length + ' 个片段'
    );

    return yhr_res.json({
      code: 0,
      message: '知识库文件上传并解析成功',
      data: {
        id: yhr_record.id,
        name: yhr_record.name,
        chunkCount: yhr_record.chunkCount
      }
    });
  } catch (yhr_error) {
    yhr_fs.unlink(yhr_file.path, () => {});
    console.error('[知识库上传失败] ' + yhr_error.message);
    return yhr_res.status(500).json({ code: 1, message: yhr_error.message, data: {} });
  }
};

const yhr_getKbFiles = (yhr_req, yhr_res) => {
  return yhr_res.json({ code: 0, message: 'ok', data: { files: yhr_listKbFiles() } });
};

const yhr_removeKbFile = (yhr_req, yhr_res) => {
  const yhr_ok = yhr_deleteKbFile(yhr_req.params.id);
  if (!yhr_ok) {
    return yhr_res.status(404).json({ code: 1, message: '知识库文件不存在', data: {} });
  }
  return yhr_res.json({ code: 0, message: '已删除', data: {} });
};

const yhr_health = (yhr_req, yhr_res) => {
  const yhr_silicon = yhr_getProvider('siliconflow');
  return yhr_res.json({
    code: 0,
    message: 'TapTap AI 助手服务运行中',
    data: {
      provider: yhr_silicon.label,
      model: yhr_silicon.model,
      hasKey: Boolean(yhr_silicon.apiKey)
    }
  });
};

module.exports = {
  yhr_chat,
  yhr_uploadKb,
  yhr_getKbFiles,
  yhr_removeKbFile,
  yhr_health
};