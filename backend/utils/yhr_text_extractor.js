/*
 * 姓名：叶浩然  学号：24002120407
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 */
const yhr_fs = require('fs');
const yhr_pdfParse = require('pdf-parse');
const yhr_mammoth = require('mammoth');
const yhr_WordExtractor = require('word-extractor');
const yhr_officeParser = require('officeparser');

function yhr_normalizeText(yhr_text) {
  return String(yhr_text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * 旧版二进制文件（.doc/.ppt）没有统一文本结构，此方法扫描 UTF-16LE 文本流，
 * 保留可读的中英文片段，作为兜底方案。
 */
function yhr_extractLegacyText(yhr_buffer) {
  const yhr_decoded = yhr_buffer.toString('utf16le');
  const yhr_runs = yhr_decoded.match(/[\u4e00-\u9fa5\u3000-\u303f\uff00-\uffefA-Za-z0-9，。！？、；：“”‘’（）《》\-—,.!?;:'"()\s]{4,}/g) || [];
  const yhr_lines = yhr_runs
    .map((yhr_item) => yhr_item.trim())
    .filter((yhr_item) => /[\u4e00-\u9fa5A-Za-z]{2}/.test(yhr_item));

  return yhr_normalizeText(yhr_lines.join('\n'));
}

async function yhr_extractText(yhr_filePath, yhr_ext) {
  switch (yhr_ext) {
    case '.txt':
    case '.md':
      return yhr_normalizeText(await yhr_fs.promises.readFile(yhr_filePath, 'utf8'));

    case '.pdf': {
      const yhr_buffer = await yhr_fs.promises.readFile(yhr_filePath);
      const yhr_pdf = await yhr_pdfParse(yhr_buffer);
      return yhr_normalizeText(yhr_pdf.text);
    }

    case '.docx': {
      const yhr_result = await yhr_mammoth.extractRawText({ path: yhr_filePath });
      return yhr_normalizeText(yhr_result.value);
    }

    case '.doc': {
      try {
        const yhr_extractor = new yhr_WordExtractor();
        const yhr_document = await yhr_extractor.extract(yhr_filePath);
        return yhr_normalizeText(yhr_document.getBody());
      } catch (yhr_error) {
        const yhr_buffer = await yhr_fs.promises.readFile(yhr_filePath);
        return yhr_extractLegacyText(yhr_buffer);
      }
    }

    case '.pptx': {
      const yhr_text = await yhr_officeParser.parseOfficeAsync(yhr_filePath);
      return yhr_normalizeText(yhr_text);
    }

    case '.ppt': {
      try {
        const yhr_text = await yhr_officeParser.parseOfficeAsync(yhr_filePath);
        if (yhr_text && yhr_text.trim()) {
          return yhr_normalizeText(yhr_text);
        }
        throw new Error('empty');
      } catch (yhr_error) {
        const yhr_buffer = await yhr_fs.promises.readFile(yhr_filePath);
        return yhr_extractLegacyText(yhr_buffer);
      }
    }

    default:
      throw new Error(`暂不支持 ${yhr_ext} 格式`);
  }
}

function yhr_splitText(yhr_text, yhr_size = 480, yhr_overlap = 60) {
  const yhr_clean = yhr_normalizeText(yhr_text);
  const yhr_chunks = [];

  if (!yhr_clean) {
    return yhr_chunks;
  }

  let yhr_start = 0;

  while (yhr_start < yhr_clean.length) {
    let yhr_end = Math.min(yhr_start + yhr_size, yhr_clean.length);

    if (yhr_end < yhr_clean.length) {
      const yhr_window = yhr_clean.slice(yhr_start, yhr_end);
      const yhr_cut = Math.max(
        yhr_window.lastIndexOf('。'),
        yhr_window.lastIndexOf('！'),
        yhr_window.lastIndexOf('？'),
        yhr_window.lastIndexOf('\n')
      );

      if (yhr_cut > yhr_size * 0.6) {
        yhr_end = yhr_start + yhr_cut + 1;
      }
    }

    const yhr_chunk = yhr_clean.slice(yhr_start, yhr_end).trim();

    if (yhr_chunk.length >= 20) {
      yhr_chunks.push(yhr_chunk);
    }

    if (yhr_end >= yhr_clean.length) {
      break;
    }

    yhr_start = Math.max(yhr_end - yhr_overlap, yhr_start + 1);
  }

  return yhr_chunks;
}

module.exports = {
  yhr_extractText,
  yhr_splitText
};
