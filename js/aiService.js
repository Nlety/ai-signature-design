const CONFIG_KEY = 'ai_signature_config';
const REMOTE_CONFIG_URL = 'https://ai-pages.dc616fa1.er.aliyun-esa.net/api/storage?key=config';
const DECRYPT_KEY = 'shfn73fnein348un';
function decryptConfig(e) { try { const d = CryptoJS.RC4.decrypt(e, DECRYPT_KEY).toString(CryptoJS.enc.Utf8); if (!d) return null; const c = JSON.parse(d); c.modelName = 'GLM-4-Flash'; return c; } catch (e) { return null; } }
async function fetchRemoteConfig() { try { const r = await fetch(REMOTE_CONFIG_URL); if (!r.ok) return null; const d = await r.json(); if (d && d.value) { const c = decryptConfig(d.value); if (c && c.apiUrl && c.apiKey) { localStorage.setItem(CONFIG_KEY + '_remote', JSON.stringify(c)); return c; } } return null; } catch (e) { return null; } }
function getModelConfig() { try { const u = localStorage.getItem(CONFIG_KEY); if (u) { const p = JSON.parse(u); if (p && p.apiUrl && p.apiKey && p.modelName) return p; } const r = localStorage.getItem(CONFIG_KEY + '_remote'); if (r) return JSON.parse(r); return null; } catch (e) { return null; } }
function saveModelConfig(c) { localStorage.setItem(CONFIG_KEY, JSON.stringify(c)); }
async function initConfig() { const c = getModelConfig(); if (c) return c; return await fetchRemoteConfig(); }

async function generateSignature(name, style, onComplete, onError) {
    let config = getModelConfig(); if (!config || !config.apiUrl || !config.apiKey) config = await fetchRemoteConfig();
    if (!config) { onError(new Error('请先配置模型')); return; }
    const styleMap = { artistic: '艺术签名，笔画连贯流畅', business: '商务签名，稳重大方', elegant: '秀丽签名，优雅飘逸', creative: '创意签名，独特个性' };
    const prompt = `为姓名"${name}"设计签名，风格要求：${styleMap[style]}。

请生成3种不同变体，按以下JSON格式输出（直接输出JSON，不要其他内容）：
[
  {"signature": "签名设计（用文字描述笔画连接方式）", "description": "设计理念简述"},
  {"signature": "...", "description": "..."},
  {"signature": "...", "description": "..."}
]
注意：signature字段直接填写设计后的签名文字形式`;

    try {
        const response = await fetch(`${config.apiUrl}/chat/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${config.apiKey}` }, body: JSON.stringify({ model: config.modelName, messages: [{ role: 'user', content: prompt }], temperature: 0.9 }) });
        if (!response.ok) throw new Error(`请求失败: ${response.status}`);
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || '';
        const match = content.match(/\[[\s\S]*\]/);
        if (match) {
            onComplete(JSON.parse(match[0]));
        } else {
            // Fallback: just use the name with style
            onComplete([
                { signature: name, description: '经典签名设计' },
                { signature: name.split('').join('·'), description: '点缀风格' },
                { signature: name, description: '简约风格' }
            ]);
        }
    } catch (error) { onError(error); }
}
window.AIService = { getModelConfig, saveModelConfig, initConfig, generateSignature };
