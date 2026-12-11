/*
 * 姓名：叶浩然  学号：24002120407
 * 时间：2026-12-11
 * TapTap AI 助手 · 大模型调用模型层
 */
const yhr_providers = {
  siliconflow: {
    label: '硅基流动',
    baseUrl: (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/$/, ''),
    apiKey: process.env.SILICONFLOW_API_KEY,
    model: process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct'
  },
  qiniu: {
    label: '七牛云',
    baseUrl: (process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1').replace(/\/$/, ''),
    apiKey: process.env.QINIU_API_KEY,
    model: process.env.QINIU_MODEL || 'qiniu/conatus-free'
  }
};

function yhr_getProvider(yhr_name) {
  return yhr_providers[yhr_name] || yhr_providers.siliconflow;
}

async function yhr_createChatCompletion(yhr_messages, yhr_providerName = 'siliconflow') {
  const yhr_provider = yhr_getProvider(yhr_providerName);

  if (!yhr_provider.apiKey) {
    throw new Error(yhr_provider.label + '未配置 API Key');
  }

  const yhr_payload = {
    model: yhr_provider.model,
    messages: yhr_messages,
    temperature: 0.5
  };

  console.log('[大模型请求] ' + yhr_provider.label + ' · ' + yhr_provider.model);
  console.log(JSON.stringify(yhr_payload, null, 2));

  const yhr_response = await fetch(yhr_provider.baseUrl + '/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + yhr_provider.apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(yhr_payload)
  });

  const yhr_result = await yhr_response.json();

  console.log('[大模型响应] ' + yhr_provider.label + ' · HTTP ' + yhr_response.status);
  console.log(JSON.stringify(yhr_result, null, 2));

  if (!yhr_response.ok) {
    const yhr_message =
      yhr_result.message || (yhr_result.error && yhr_result.error.message) || '';

    if (yhr_message.includes('identity verification')) {
      throw new Error('七牛云账号未完成实名认证，请完成认证后重试');
    }
    if (yhr_message.includes('Too many requests')) {
      throw new Error('免费模型请求过于频繁，请稍后再试');
    }
    throw new Error(yhr_message || yhr_provider.label + '接口请求失败（' + yhr_response.status + '）');
  }

  const yhr_reply =
    yhr_result.choices && yhr_result.choices[0] ? yhr_result.choices[0].message.content : '';

  if (!yhr_reply) {
    throw new Error('模型未返回有效回复');
  }

  return {
    reply: yhr_reply,
    provider: yhr_providerName,
    providerLabel: yhr_provider.label,
    model: yhr_provider.model
  };
}

module.exports = {
  yhr_getProvider,
  yhr_createChatCompletion
};