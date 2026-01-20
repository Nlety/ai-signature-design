const DOM = {};
let currentStyle = 'artistic', currentFont = 'Ma Shan Zheng', signatures = [];

function initDOM() { DOM.nameInput = document.getElementById('name-input'); DOM.fontSelect = document.getElementById('font-select'); DOM.btnGenerate = document.getElementById('btn-generate'); DOM.placeholder = document.getElementById('placeholder'); DOM.signatureDisplay = document.getElementById('signature-display'); DOM.signatureText = document.getElementById('signature-text'); DOM.signatureDesc = document.getElementById('signature-desc'); DOM.variantsContainer = document.getElementById('variants-container'); DOM.variantsGrid = document.getElementById('variants-grid'); DOM.actionButtons = document.getElementById('action-buttons'); DOM.settingsModal = document.getElementById('settings-modal'); DOM.toast = document.getElementById('toast'); }

function initEvents() {
    document.querySelectorAll('.style-btn').forEach(btn => btn.addEventListener('click', () => { document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); currentStyle = btn.dataset.style; }));
    DOM.fontSelect.addEventListener('change', () => { currentFont = DOM.fontSelect.value; DOM.signatureText.style.fontFamily = currentFont + ', cursive'; });
    DOM.btnGenerate.addEventListener('click', generate);
    document.getElementById('btn-regenerate').addEventListener('click', generate);
    document.getElementById('btn-download').addEventListener('click', downloadSignature);
    document.getElementById('btn-settings').addEventListener('click', () => { DOM.settingsModal.classList.add('show'); loadSettings(); });
    document.getElementById('btn-close-settings').addEventListener('click', () => DOM.settingsModal.classList.remove('show'));
    document.getElementById('btn-cancel-settings').addEventListener('click', () => DOM.settingsModal.classList.remove('show'));
    document.getElementById('btn-save-settings').addEventListener('click', saveSettings);
}

async function generate() {
    const name = DOM.nameInput.value.trim();
    if (!name) { showToast('warning', '请输入姓名', ''); return; }

    DOM.placeholder.classList.add('hidden');
    DOM.signatureDisplay.classList.remove('hidden');
    DOM.signatureText.textContent = '生成中...';
    DOM.signatureDesc.textContent = '';
    DOM.variantsContainer.classList.add('hidden');
    DOM.actionButtons.classList.add('hidden');

    await AIService.generateSignature(name, currentStyle,
        (results) => {
            signatures = results;
            showSignature(0);
            renderVariants();
            DOM.variantsContainer.classList.remove('hidden');
            DOM.actionButtons.classList.remove('hidden');
            showToast('success', '生成完成', '');
        },
        (e) => { DOM.signatureText.textContent = '生成失败'; DOM.signatureDesc.textContent = e.message; }
    );
}

function showSignature(index) {
    const sig = signatures[index];
    if (!sig) return;
    DOM.signatureText.textContent = sig.signature || DOM.nameInput.value.trim();
    DOM.signatureText.style.fontFamily = currentFont + ', cursive';
    DOM.signatureDesc.textContent = sig.description || '';

    document.querySelectorAll('.variant-card').forEach((card, i) => {
        card.classList.toggle('selected', i === index);
    });
}

function renderVariants() {
    DOM.variantsGrid.innerHTML = signatures.map((sig, i) => `
        <div class="variant-card" onclick="showSignature(${i})">
            <div class="variant-text" style="font-family: ${currentFont}, cursive">${sig.signature || DOM.nameInput.value.trim()}</div>
            <div class="text-xs text-stone-500">变体 ${i + 1}</div>
        </div>
    `).join('');
}
window.showSignature = showSignature;

function downloadSignature() {
    // Create a simple download prompt
    const canvas = document.getElementById('signature-canvas');
    showToast('info', '保存提示', '请截图保存签名');
}

function loadSettings() { const c = AIService.getModelConfig() || {}; document.getElementById('api-url').value = c.apiUrl || ''; document.getElementById('api-key').value = c.apiKey || ''; document.getElementById('model-name').value = c.modelName || ''; }
function saveSettings() { const c = { apiUrl: document.getElementById('api-url').value.trim(), apiKey: document.getElementById('api-key').value.trim(), modelName: document.getElementById('model-name').value.trim() || 'GLM-4-Flash' }; if (!c.apiUrl || !c.apiKey) { showToast('warning', '请填写完整', ''); return; } AIService.saveModelConfig(c); DOM.settingsModal.classList.remove('show'); showToast('success', '配置已保存', ''); }
function showToast(type, title, message) { const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' }; const colors = { success: 'bg-green-500', error: 'bg-red-500', warning: 'bg-yellow-500', info: 'bg-amber-500' }; document.getElementById('toast-icon').className = `w-8 h-8 rounded-full flex items-center justify-center ${colors[type]}`; document.getElementById('toast-icon').textContent = icons[type]; document.getElementById('toast-title').textContent = title; document.getElementById('toast-message').textContent = message; DOM.toast.classList.remove('hidden'); setTimeout(() => DOM.toast.classList.add('hidden'), 3000); }

async function init() { initDOM(); initEvents(); await AIService.initConfig(); }
document.addEventListener('DOMContentLoaded', init);
