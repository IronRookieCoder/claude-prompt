// 全局状态
const state = {
  currentView: 'agents',
  agentScope: 'user',
  commandScope: 'user',
  promptScope: 'user',
  claudeScope: 'user',
  claudeLocal: false,
  agents: [],
  commands: [],
  prompts: [],
  selectedItem: null,
  editingPrompt: null,
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initTheme();
  initSearch();
  initModal();
  loadData();
});

// 导航切换
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.getAttribute('data-view');
      switchView(view);

      navItems.forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // Scope切换
  document.getElementById('agent-scope').addEventListener('change', (e) => {
    state.agentScope = e.target.value;
    loadAgents();
  });

  document.getElementById('command-scope').addEventListener('change', (e) => {
    state.commandScope = e.target.value;
    loadCommands();
  });

  // Prompt scope切换
  const promptScopeSelect = document.getElementById('prompt-scope');
  if (promptScopeSelect) {
    promptScopeSelect.addEventListener('change', (e) => {
      state.promptScope = e.target.value;
      loadPrompts();
    });
  }

  // CLAUDE.md scope切换
  const claudeScopeSelect = document.getElementById('claude-scope');
  if (claudeScopeSelect) {
    claudeScopeSelect.addEventListener('change', (e) => {
      state.claudeScope = e.target.value;
      loadClaudeMd();
    });
  }

  const claudeLocalCheckbox = document.getElementById('claude-local-checkbox');
  if (claudeLocalCheckbox) {
    claudeLocalCheckbox.addEventListener('change', (e) => {
      state.claudeLocal = e.target.checked;
      loadClaudeMd();
    });
  }

  // 新建Prompt按钮
  const newPromptBtn = document.getElementById('new-prompt-btn');
  if (newPromptBtn) {
    newPromptBtn.addEventListener('click', () => {
      openPromptEditor(null);
    });
  }

  // CLAUDE.md保存按钮
  const claudeSaveBtn = document.getElementById('claude-save-btn');
  if (claudeSaveBtn) {
    claudeSaveBtn.addEventListener('click', saveClaudeMd);
  }

  // CLAUDE.md导出按钮
  const claudeExportBtn = document.getElementById('claude-export-btn');
  if (claudeExportBtn) {
    claudeExportBtn.addEventListener('click', exportClaudeMd);
  }
}

// 视图切换
function switchView(view) {
  state.currentView = view;
  const views = document.querySelectorAll('.view');
  views.forEach((v) => v.classList.remove('active'));
  document.getElementById(`${view}-view`).classList.add('active');

  if (view === 'agents') {
    loadAgents();
  } else if (view === 'commands') {
    loadCommands();
  } else if (view === 'prompts') {
    loadPrompts();
  } else if (view === 'claude-md') {
    loadClaudeMd();
  } else if (view === 'market') {
    loadMarket();
  }
}

// 主题切换
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const currentTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);
  themeToggle.textContent = currentTheme === 'dark' ? '☀️' : '🌙';

  themeToggle.addEventListener('click', () => {
    const theme = document.documentElement.getAttribute('data-theme');
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
  });
}

// 搜索功能
function initSearch() {
  const searchBox = document.getElementById('search-box');
  let debounceTimer;

  searchBox.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const query = e.target.value.toLowerCase();
      filterItems(query);
    }, 300);
  });
}

function filterItems(query) {
  const cards = document.querySelectorAll('.item-card');
  cards.forEach((card) => {
    const name = card.querySelector('.item-name').textContent.toLowerCase();
    const desc = card.querySelector('.item-description').textContent.toLowerCase();
    if (name.includes(query) || desc.includes(query)) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
}

// 加载数据
async function loadData() {
  await loadAgents();
  await loadCommands();
}

async function loadAgents() {
  try {
    const response = await fetch(`/api/agents?scope=${state.agentScope}`);
    const data = await response.json();
    if (data.success) {
      state.agents = data.data;
      renderAgents();
    }
  } catch (error) {
    console.error('加载Agents失败:', error);
  }
}

async function loadCommands() {
  try {
    const response = await fetch(`/api/commands?scope=${state.commandScope}`);
    const data = await response.json();
    if (data.success) {
      state.commands = data.data;
      renderCommands();
    }
  } catch (error) {
    console.error('加载Commands失败:', error);
  }
}

async function loadMarket() {
  // 简化实现: 显示所有内置插件
  renderMarketAgents();
  renderMarketCommands();
}

// 渲染列表
function renderAgents() {
  const container = document.getElementById('agents-list');
  container.innerHTML = '';

  if (state.agents.length === 0) {
    container.innerHTML = '<p style="color: var(--text-secondary)">暂无已安装的Agents</p>';
    return;
  }

  state.agents.forEach((agent) => {
    const card = createItemCard(agent, 'agent');
    container.appendChild(card);
  });
}

function renderCommands() {
  const container = document.getElementById('commands-list');
  container.innerHTML = '';

  if (state.commands.length === 0) {
    container.innerHTML = '<p style="color: var(--text-secondary)">暂无已安装的Commands</p>';
    return;
  }

  state.commands.forEach((command) => {
    const card = createItemCard(command, 'command');
    container.appendChild(card);
  });
}

function renderMarketAgents() {
  const container = document.getElementById('builtin-agents-list');
  const builtinAgents = [
    { name: 'security', description: '安全审计专家' },
    { name: 'reviewer', description: '代码审查专家' },
    { name: 'qa', description: '测试工程师' },
    { name: 'performance', description: '性能优化专家' },
    { name: 'architect', description: '系统架构师' },
    { name: 'analyzer', description: '根本原因分析专家' },
    { name: 'frontend', description: '前端和UI/UX专家' },
  ];

  container.innerHTML = '';
  builtinAgents.forEach((agent) => {
    const card = createMarketCard(agent, 'agent');
    container.appendChild(card);
  });
}

function renderMarketCommands() {
  const container = document.getElementById('builtin-commands-list');
  const builtinCommands = [
    { name: 'commit', description: 'Git提交助手' },
    { name: 'review-pr', description: 'PR审查助手' },
    { name: 'refactor', description: '代码重构助手' },
    { name: 'test-gen', description: '测试用例生成器' },
    { name: 'doc-gen', description: '文档生成器' },
    { name: 'debug', description: '调试助手' },
    { name: 'optimize', description: '性能优化助手' },
  ];

  container.innerHTML = '';
  builtinCommands.forEach((command) => {
    const card = createMarketCard(command, 'command');
    container.appendChild(card);
  });
}

// 创建卡片
function createItemCard(item, type) {
  const card = document.createElement('div');
  card.className = 'item-card';
  card.innerHTML = `
    <div class="item-header">
      <div class="item-name">${item.name}</div>
      <span class="item-type">${type === 'agent' ? 'Agent' : 'Command'}</span>
    </div>
    <div class="item-description">${item.description || '暂无描述'}</div>
    <div class="item-meta">
      ${type === 'agent' && item.tools ? `<span class="meta-tag">🛠️ ${item.tools.split(',').length} 工具</span>` : ''}
      ${item.model ? `<span class="meta-tag">🤖 ${item.model}</span>` : ''}
    </div>
  `;

  card.addEventListener('click', () => {
    showDetail(item, type);
  });

  return card;
}

function createMarketCard(item, type) {
  const card = document.createElement('div');
  card.className = 'item-card';
  card.innerHTML = `
    <div class="item-header">
      <div class="item-name">${item.name}</div>
      <span class="item-type">${type === 'agent' ? 'Agent' : 'Command'}</span>
    </div>
    <div class="item-description">${item.description}</div>
  `;

  card.addEventListener('click', () => {
    showToast(`请使用CLI安装: cpm install ${item.name}`, 'info');
  });

  return card;
}

// 模态框
function initModal() {
  const modal = document.getElementById('detail-modal');
  const closeBtn = modal.querySelector('.modal-close');

  closeBtn.addEventListener('click', () => {
    modal.classList.remove('active');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
    }
  });

  // Tab切换
  const tabBtns = modal.querySelectorAll('.tab-btn');
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      switchTab(tab);
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // 复制配置
  document.getElementById('copy-config-btn').addEventListener('click', copyConfig);

  // 导出MD
  document.getElementById('export-md-btn').addEventListener('click', exportMarkdown);
}

function switchTab(tab) {
  const tabs = document.querySelectorAll('.tab-content');
  tabs.forEach((t) => t.classList.remove('active'));
  document.getElementById(`${tab}-tab`).classList.add('active');
}

function showDetail(item, type) {
  state.selectedItem = { ...item, type };

  const modal = document.getElementById('detail-modal');
  document.getElementById('detail-title').textContent = item.name;
  document.getElementById('detail-description').textContent = item.description || '暂无描述';
  document.getElementById('detail-type').textContent = type === 'agent' ? 'Agent' : 'Command';

  // Agent特有字段
  if (type === 'agent') {
    document.getElementById('detail-tools-wrapper').style.display = 'flex';
    document.getElementById('detail-model-wrapper').style.display = 'flex';
    document.getElementById('detail-tools').textContent = item.tools || '无';
    document.getElementById('detail-model').textContent = item.model || 'inherit';
  } else {
    document.getElementById('detail-tools-wrapper').style.display = 'none';
    document.getElementById('detail-model-wrapper').style.display = 'flex';
    document.getElementById('detail-model').textContent = item.model || '默认';
  }

  // 渲染内容
  const previewTab = document.getElementById('preview-tab');
  const sourceTab = document.getElementById('source-tab');

  // Markdown预览
  if (typeof marked !== 'undefined') {
    previewTab.innerHTML = marked.parse(item.content || '');
    // 代码高亮
    if (typeof hljs !== 'undefined') {
      previewTab.querySelectorAll('pre code').forEach((block) => {
        hljs.highlightBlock(block);
      });
    }
  } else {
    previewTab.textContent = item.content || '';
  }

  // 源码
  const frontmatter = generateFrontmatter(item, type);
  sourceTab.innerHTML = `<pre>${frontmatter}\n\n${item.content || ''}</pre>`;

  modal.classList.add('active');
}

function generateFrontmatter(item, type) {
  if (type === 'agent') {
    return `---
name: ${item.name}
description: ${item.description || ''}
tools: ${item.tools || ''}
model: ${item.model || 'inherit'}
---`;
  } else {
    let fm = `---
description: ${item.description || ''}`;
    if (item['allowed-tools']) {
      fm += `\nallowed-tools: ${item['allowed-tools']}`;
    }
    if (item['argument-hint']) {
      fm += `\nargument-hint: ${item['argument-hint']}`;
    }
    if (item.model) {
      fm += `\nmodel: ${item.model}`;
    }
    fm += '\n---';
    return fm;
  }
}

// 复制配置
function copyConfig() {
  if (!state.selectedItem) return;

  const item = state.selectedItem;
  const frontmatter = generateFrontmatter(item, item.type);
  const content = `${frontmatter}\n\n${item.content || ''}`;

  navigator.clipboard.writeText(content).then(() => {
    showToast('已复制到剪贴板', 'success');
    const btn = document.getElementById('copy-config-btn');
    const originalText = btn.textContent;
    btn.textContent = '✓ 已复制';
    setTimeout(() => {
      btn.textContent = originalText;
    }, 2000);
  }).catch(() => {
    showToast('复制失败', 'error');
  });
}

// 导出MD
function exportMarkdown() {
  if (!state.selectedItem) return;

  const item = state.selectedItem;
  const frontmatter = generateFrontmatter(item, item.type);
  const content = `${frontmatter}\n\n${item.content || ''}`;

  const filename = `${item.type}-${item.name}.md`;
  const blob = new Blob([content], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
  showToast(`已导出 ${filename}`, 'success');
}

// Toast通知
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type}`;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// ===== Custom Prompts功能 =====

async function loadPrompts() {
  try {
    const response = await fetch(`/api/prompts?scope=${state.promptScope}`);
    const data = await response.json();
    if (data.success) {
      state.prompts = data.data;
      renderPrompts();
    }
  } catch (error) {
    console.error('加载Prompts失败:', error);
  }
}

function renderPrompts() {
  const container = document.getElementById('prompts-list');
  container.innerHTML = '';

  if (state.prompts.length === 0) {
    container.innerHTML = '<p style="color: var(--text-secondary)">暂无自定义Prompts</p>';
    return;
  }

  state.prompts.forEach((prompt) => {
    const card = createPromptCard(prompt);
    container.appendChild(card);
  });
}

function createPromptCard(prompt) {
  const card = document.createElement('div');
  card.className = 'item-card';
  card.innerHTML = `
    <div class="item-header">
      <div class="item-name">${prompt.name}</div>
      <span class="item-type">Prompt</span>
    </div>
    <div class="item-description">${prompt.description || '暂无描述'}</div>
    <div class="item-meta">
      ${prompt.category ? `<span class="meta-tag">📁 ${prompt.category}</span>` : ''}
      ${prompt.tags && prompt.tags.length ? `<span class="meta-tag">🏷️ ${prompt.tags.join(', ')}</span>` : ''}
    </div>
    <div class="item-actions" style="margin-top: 0.5rem; display: flex; gap: 0.5rem;">
      <button class="btn-small btn-edit" onclick="event.stopPropagation(); openPromptEditor('${prompt.name}')">编辑</button>
      <button class="btn-small btn-delete" onclick="event.stopPropagation(); deletePrompt('${prompt.name}')">删除</button>
    </div>
  `;

  card.addEventListener('click', () => {
    showPromptDetail(prompt);
  });

  return card;
}

function showPromptDetail(prompt) {
  state.selectedItem = { ...prompt, type: 'prompt' };

  const modal = document.getElementById('detail-modal');
  document.getElementById('detail-title').textContent = prompt.name;
  document.getElementById('detail-description').textContent = prompt.description || '暂无描述';
  document.getElementById('detail-type').textContent = 'Custom Prompt';

  document.getElementById('detail-tools-wrapper').style.display = 'none';
  document.getElementById('detail-model-wrapper').style.display = 'none';

  const previewTab = document.getElementById('preview-tab');
  const sourceTab = document.getElementById('source-tab');

  if (typeof marked !== 'undefined') {
    previewTab.innerHTML = marked.parse(prompt.content || '');
    if (typeof hljs !== 'undefined') {
      previewTab.querySelectorAll('pre code').forEach((block) => {
        hljs.highlightBlock(block);
      });
    }
  } else {
    previewTab.textContent = prompt.content || '';
  }

  const frontmatter = generatePromptFrontmatter(prompt);
  sourceTab.innerHTML = `<pre>${frontmatter}\n\n${prompt.content || ''}</pre>`;

  modal.classList.add('active');
}

function generatePromptFrontmatter(prompt) {
  let fm = `---\nname: ${prompt.name}`;
  if (prompt.description) fm += `\ndescription: ${prompt.description}`;
  if (prompt.category) fm += `\ncategory: ${prompt.category}`;
  if (prompt.tags && prompt.tags.length) fm += `\ntags: ${prompt.tags.join(', ')}`;
  fm += '\n---';
  return fm;
}

function openPromptEditor(promptName) {
  const modal = document.getElementById('prompt-editor-modal');
  const form = document.getElementById('prompt-editor-form');

  if (promptName) {
    state.editingPrompt = promptName;
    const prompt = state.prompts.find(p => p.name === promptName);
    if (prompt) {
      document.getElementById('prompt-name').value = prompt.name;
      document.getElementById('prompt-name').disabled = true;
      document.getElementById('prompt-description').value = prompt.description || '';
      document.getElementById('prompt-category').value = prompt.category || '';
      document.getElementById('prompt-tags').value = prompt.tags ? prompt.tags.join(', ') : '';
      document.getElementById('prompt-content').value = prompt.content || '';
      document.getElementById('prompt-editor-title').textContent = '编辑 Prompt';
    }
  } else {
    state.editingPrompt = null;
    form.reset();
    document.getElementById('prompt-name').disabled = false;
    document.getElementById('prompt-editor-title').textContent = '新建 Prompt';
  }

  modal.classList.add('active');

  const closeBtn = modal.querySelector('.modal-close');
  const cancelBtn = document.getElementById('prompt-cancel-btn');
  const saveBtn = document.getElementById('prompt-save-btn');

  closeBtn.onclick = () => modal.classList.remove('active');
  cancelBtn.onclick = () => modal.classList.remove('active');
  saveBtn.onclick = savePrompt;

  modal.onclick = (e) => {
    if (e.target === modal) modal.classList.remove('active');
  };
}

async function savePrompt() {
  const name = document.getElementById('prompt-name').value.trim();
  const description = document.getElementById('prompt-description').value.trim();
  const category = document.getElementById('prompt-category').value.trim();
  const tagsStr = document.getElementById('prompt-tags').value.trim();
  const content = document.getElementById('prompt-content').value.trim();

  if (!name || !content) {
    showToast('名称和内容不能为空', 'error');
    return;
  }

  const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(t => t) : [];

  const config = {
    name,
    description,
    category,
    tags,
    content
  };

  try {
    const response = await fetch('/api/prompts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, config, scope: state.promptScope })
    });

    const data = await response.json();
    if (data.success) {
      showToast('Prompt已保存', 'success');
      document.getElementById('prompt-editor-modal').classList.remove('active');
      loadPrompts();
    } else {
      showToast(data.error || '保存失败', 'error');
    }
  } catch (error) {
    showToast('保存失败: ' + error.message, 'error');
  }
}

async function deletePrompt(name) {
  if (!confirm(`确定要删除 Prompt "${name}" 吗?`)) {
    return;
  }

  try {
    const response = await fetch(`/api/prompts/${name}?scope=${state.promptScope}`, {
      method: 'DELETE'
    });

    const data = await response.json();
    if (data.success) {
      showToast('Prompt已删除', 'success');
      loadPrompts();
    } else {
      showToast(data.error || '删除失败', 'error');
    }
  } catch (error) {
    showToast('删除失败: ' + error.message, 'error');
  }
}

// ===== CLAUDE.md功能 =====

async function loadClaudeMd() {
  const editor = document.getElementById('claude-editor');
  const status = document.getElementById('claude-status');

  status.textContent = '加载中...';

  try {
    const response = await fetch(`/api/claude-md?scope=${state.claudeScope}&local=${state.claudeLocal}`);
    const data = await response.json();

    if (data.success) {
      editor.value = data.data.content || '';
      status.textContent = data.data.exists ? '已加载' : '文件不存在(新建)';
    } else {
      editor.value = '';
      status.textContent = '文件不存在';
    }
  } catch (error) {
    editor.value = '';
    status.textContent = '加载失败';
    console.error('加载CLAUDE.md失败:', error);
  }
}

async function saveClaudeMd() {
  const editor = document.getElementById('claude-editor');
  const status = document.getElementById('claude-status');
  const content = editor.value;

  status.textContent = '保存中...';

  try {
    const response = await fetch('/api/claude-md', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content,
        scope: state.claudeScope,
        local: state.claudeLocal
      })
    });

    const data = await response.json();
    if (data.success) {
      status.textContent = '已保存 ✓';
      showToast('CLAUDE.md已保存', 'success');
      setTimeout(() => {
        status.textContent = '';
      }, 2000);
    } else {
      status.textContent = '保存失败';
      showToast(data.error || '保存失败', 'error');
    }
  } catch (error) {
    status.textContent = '保存失败';
    showToast('保存失败: ' + error.message, 'error');
  }
}

function exportClaudeMd() {
  const editor = document.getElementById('claude-editor');
  const content = editor.value;

  if (!content) {
    showToast('内容为空,无法导出', 'error');
    return;
  }

  const filename = state.claudeLocal ? 'CLAUDE.local.md' : 'CLAUDE.md';
  const blob = new Blob([content], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
  showToast(`已导出 ${filename}`, 'success');
}