const $ = selector => document.querySelector(selector);
const state = { topics: [], selectedTopic: 'Todos', view: 'chat', chats: [], activeId: null, busy: false };
const storageKey = 'skyfall-discovery-chats-v1';

function loadChats() {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
    state.chats = Array.isArray(parsed) ? parsed.filter(item => item && typeof item.id === 'string' && Array.isArray(item.messages)).slice(0, 25) : [];
  } catch { state.chats = []; }
}
function saveChats() {
  try { localStorage.setItem(storageKey, JSON.stringify(state.chats.slice(0, 25))); } catch { /* Private browsing may block storage. */ }
}
function activeChat() { return state.chats.find(chat => chat.id === state.activeId) || null; }
function newId() { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }

async function refreshHealth() {
  try {
    const response = await fetch('/api/health', { cache: 'no-store' });
    const health = await response.json();
    $('#model-name').textContent = health.model?.includes('26b') ? 'Gemma 4 · 26B A4B' : (health.model || 'Gemma 4');
    $('#model-state').textContent = health.aiConfigured ? 'ONLINE' : 'DEMO';
    $('#model-state').classList.toggle('ready', Boolean(health.aiConfigured));
    $('#connect-button').textContent = health.aiConfigured ? 'API conectada' : 'Conectar API';
    $('#footer-status').textContent = health.aiConfigured ? `Gemma conectada · ${health.topics} notas no vault` : 'Modo demonstração · Gemma não conectada';
  } catch {
    $('#footer-status').textContent = 'Não foi possível consultar o servidor local';
  }
}

async function refreshTopics() {
  try {
    const response = await fetch('/api/topics', { cache: 'no-store' });
    const data = await response.json();
    state.topics = Array.isArray(data.topics) ? data.topics : [];
    $('#topic-count').textContent = String(state.topics.length);
    renderKnowledge();
    renderTopicMenu();
  } catch { state.topics = []; }
}

function renderKnowledge() {
  const grid = $('#knowledge-grid');
  grid.replaceChildren();
  const glyphs = ['⌁', '⌘', '⌕', '✦'];
  for (const [index, topic] of state.topics.entries()) {
    const card = document.createElement('article');
    card.className = 'knowledge-card';
    const top = document.createElement('div'); top.className = 'knowledge-card-top';
    const icon = document.createElement('span'); icon.className = 'knowledge-symbol'; icon.textContent = glyphs[index % glyphs.length];
    const updated = document.createElement('span'); updated.className = 'knowledge-path'; updated.textContent = 'Lida no vault';
    top.append(icon, updated);
    const heading = document.createElement('h2'); heading.textContent = topic.title;
    const summary = document.createElement('p'); summary.textContent = topic.summary || 'Nota disponível para orientar uma investigação.';
    const file = document.createElement('div'); file.className = 'knowledge-path'; file.textContent = topic.path;
    card.append(top, heading, summary, file); grid.append(card);
  }
  if (!state.topics.length) {
    const empty = document.createElement('p'); empty.className = 'empty-history'; empty.textContent = 'Ainda não há notas Markdown em 01_Topicos.'; grid.append(empty);
  }
}

function renderTopicMenu() {
  const menu = $('#topic-menu'); menu.replaceChildren();
  for (const topic of [{ title: 'Todos', path: '' }, ...state.topics]) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'topic-option'; button.setAttribute('role', 'option');
    button.textContent = topic.title === 'Todos' ? 'Todos os tópicos' : topic.title;
    button.addEventListener('click', () => {
      state.selectedTopic = topic.title;
      $('#selected-topic').textContent = topic.title === 'Todos' ? 'Todos os tópicos' : topic.title;
      menu.classList.add('hidden');
    });
    menu.append(button);
  }
}

function renderInline(container, line, sources) {
  const tokens = /(\*\*[^*]+\*\*|`[^`]+`|\[(\d+)\]|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<]+)/g;
  let cursor = 0;
  for (const match of line.matchAll(tokens)) {
    if (match.index > cursor) container.append(document.createTextNode(line.slice(cursor, match.index)));
    const token = match[0];
    if (token.startsWith('**')) {
      const strong = document.createElement('strong'); strong.textContent = token.slice(2, -2); container.append(strong);
    } else if (token.startsWith('`')) {
      const code = document.createElement('code'); code.textContent = token.slice(1, -1); container.append(code);
    } else if (match[2]) {
      const source = sources[Number(match[2]) - 1];
      if (source) {
        const link = document.createElement('a'); link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = `[${match[2]}]`; container.append(link);
      } else container.append(document.createTextNode(token));
    } else if (token.startsWith('[')) {
      const label = token.slice(1, token.indexOf(']'));
      const url = token.slice(token.indexOf('(') + 1, -1);
      const link = document.createElement('a'); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = label; container.append(link);
    } else {
      const link = document.createElement('a'); link.href = token.replace(/[.,;!?]+$/, ''); link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = token; container.append(link);
    }
    cursor = match.index + token.length;
  }
  if (cursor < line.length) container.append(document.createTextNode(line.slice(cursor)));
}

function renderAnswer(parent, text, sources) {
  const lines = String(text || '').split(/\r?\n/);
  let list = null;
  for (const line of lines) {
    if (!line.trim()) { list = null; continue; }
    const heading = line.match(/^#{1,4}\s+(.+)/);
    const bullet = line.match(/^\s*[-*]\s+(.+)/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)/);
    let el;
    if (heading) { el = document.createElement('h3'); el.className = 'answer-heading'; renderInline(el, heading[1], sources); list = null; }
    else if (bullet || ordered) {
      const orderedList = Boolean(ordered);
      if (!list || list.tagName !== (orderedList ? 'OL' : 'UL')) {
        list = document.createElement(orderedList ? 'ol' : 'ul'); list.className = 'answer-list'; parent.append(list);
      }
      el = document.createElement('li'); renderInline(el, (bullet || ordered)[1], sources); list.append(el); continue;
    } else { el = document.createElement('p'); el.className = 'answer-paragraph'; renderInline(el, line, sources); list = null; }
    parent.append(el);
  }
}

function addSources(parent, sources, evidence) {
  if (!Array.isArray(sources) || !sources.length) return;
  const box = document.createElement('section'); box.className = 'sources-box';
  const title = document.createElement('h3'); title.className = 'sources-title'; title.textContent = `FONTES ENCONTRADAS · ${sources.length}`; box.append(title);
  sources.forEach((source, index) => {
    const link = document.createElement('a'); link.className = 'source-link'; link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    const num = document.createElement('span'); num.className = 'source-num'; num.textContent = `[${index + 1}]`;
    const detail = document.createElement('span'); detail.textContent = source.title || source.url;
    const host = document.createElement('small'); host.className = 'source-host';
    try { host.textContent = new URL(source.url).hostname; } catch { host.textContent = source.url; }
    detail.append(host); link.append(num, detail); box.append(link);
  });
  parent.append(box);
}

function renderNotes(parent, paths) {
  if (!Array.isArray(paths) || !paths.length) return;
  const box = document.createElement('section'); box.className = 'notes-box';
  const title = document.createElement('h3'); title.className = 'sources-title'; title.textContent = 'NOTAS LIDAS NESTA INVESTIGAÇÃO'; box.append(title);
  const tags = document.createElement('div'); tags.className = 'note-tags';
  paths.forEach(path => { const tag = document.createElement('span'); tag.className = 'note-tag'; tag.textContent = path; tags.append(tag); });
  box.append(tags); parent.append(box);
}

function renderConversation() {
  const chat = activeChat();
  if (!chat) return;
  $('#welcome').classList.add('hidden');
  const conversation = $('#conversation'); conversation.classList.remove('hidden'); conversation.replaceChildren();
  for (const message of chat.messages) {
    const row = document.createElement('article'); row.className = `message ${message.role === 'user' ? 'user' : 'assistant'}`;
    const avatar = document.createElement('span'); avatar.className = 'avatar'; avatar.textContent = message.role === 'user' ? 'B' : '✦';
    const body = document.createElement('div'); body.className = 'message-body';
    const label = document.createElement('div'); label.className = 'message-label'; label.textContent = message.role === 'user' ? 'Você' : (message.mode === 'gemma' ? 'Skyfall · Gemma 4' : 'Skyfall · modo demonstração'); body.append(label);
    const text = document.createElement('div'); text.className = 'message-text';
    if (message.role === 'user') text.textContent = message.text;
    else renderAnswer(text, message.text, message.sources || []);
    body.append(text);
    if (message.role !== 'user' && message.mode === 'demo') {
      const banner = document.createElement('div'); banner.className = 'evidence-banner'; banner.textContent = 'MODO DEMONSTRAÇÃO · Esta mensagem não foi gerada por um modelo.'; body.append(banner);
    } else if (message.role !== 'user' && message.evidence === 'verified') {
      const banner = document.createElement('div'); banner.className = 'evidence-banner ok'; banner.textContent = `EVIDÊNCIA · ${message.sources.length} fontes da busca Google foram retornadas.`; body.append(banner);
    } else if (message.role !== 'user' && message.evidence === 'insufficient') {
      const banner = document.createElement('div'); banner.className = 'evidence-banner'; banner.textContent = `EVIDÊNCIA INSUFICIENTE · Foram retornadas ${message.sources?.length || 0} fontes; o fluxo pede pelo menos três.`; body.append(banner);
    }
    if (message.role !== 'user') { addSources(body, message.sources || [], message.evidence); renderNotes(body, message.notes || []); }
    row.append(avatar, body); conversation.append(row);
  }
  if (state.busy) {
    const row = document.createElement('div'); row.className = 'message assistant'; row.innerHTML = '<span class="avatar">✦</span><div class="message-body"><div class="message-label">Relendo o vault e investigando fontes</div><div class="typing" aria-label="Carregando"><i></i><i></i><i></i></div></div>'; conversation.append(row);
  }
  requestAnimationFrame(() => { conversation.scrollTop = conversation.scrollHeight; });
}

function renderHistory() {
  const list = $('#history-list'); list.replaceChildren();
  if (!state.chats.length) {
    const empty = document.createElement('span'); empty.className = 'empty-history'; empty.textContent = 'Suas investigações aparecem aqui'; list.append(empty); return;
  }
  for (const chat of state.chats.slice(0, 12)) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'history-item'; button.textContent = chat.title || 'Nova investigação'; button.title = button.textContent;
    button.addEventListener('click', () => { state.activeId = chat.id; setView('chat'); renderConversation(); renderHistory(); }); list.append(button);
  }
}

function setView(view) {
  state.view = view;
  $('#chat-view').classList.toggle('hidden', view !== 'chat');
  $('#knowledge-view').classList.toggle('hidden', view !== 'knowledge');
  $('#sources-view').classList.toggle('hidden', view !== 'sources');
  $('#view-label').textContent = view === 'chat' ? 'Descobrir' : view === 'knowledge' ? 'Base de conhecimento' : 'Critérios de fontes';
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === view));
  if (view === 'chat') { if (activeChat()) renderConversation(); else { $('#conversation').classList.add('hidden'); $('#welcome').classList.remove('hidden'); } }
}

function createChat() {
  const chat = { id: newId(), title: 'Nova investigação', messages: [], createdAt: Date.now() };
  state.chats.unshift(chat); state.activeId = chat.id; saveChats(); renderHistory(); setView('chat'); renderConversation(); $('#prompt').focus();
}

async function sendPrompt(rawText) {
  const text = rawText.trim(); if (!text || state.busy) return;
  let chat = activeChat();
  if (!chat) { chat = { id: newId(), title: text.slice(0, 46), messages: [], createdAt: Date.now() }; state.chats.unshift(chat); state.activeId = chat.id; }
  if (chat.messages.length === 0) chat.title = text.replace(/\s+/g, ' ').slice(0, 46) + (text.length > 46 ? '…' : '');
  chat.messages.push({ role: 'user', text });
  const history = chat.messages.slice(0, -1).slice(-6).filter(message => message.role === 'user' || (message.role === 'model' && message.mode === 'gemma')).map(message => ({ role: message.role, text: message.text.slice(-1_200) }));
  state.busy = true; $('#prompt').value = ''; $('#prompt').style.height = 'auto'; $('#send-button').disabled = true;
  await refreshTopics();
  renderHistory(); renderConversation();
  try {
    const response = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: text, topic: state.selectedTopic, history }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Não foi possível concluir a investigação.');
    chat.messages.push({ role: 'model', text: data.text, mode: data.mode, evidence: data.evidence, sources: data.sources || [], notes: data.notes || [] });
  } catch (error) {
    chat.messages.push({ role: 'model', text: `Não consegui concluir a investigação. ${error.message}`, mode: 'error', sources: [], notes: [] });
  } finally {
    state.busy = false; $('#send-button').disabled = false; saveChats(); renderHistory(); renderConversation(); refreshHealth();
  }
}

$('#chat-form').addEventListener('submit', event => { event.preventDefault(); sendPrompt($('#prompt').value); });
$('#prompt').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); $('#chat-form').requestSubmit(); }
});
$('#prompt').addEventListener('input', event => { event.target.style.height = 'auto'; event.target.style.height = `${Math.min(event.target.scrollHeight, 135)}px`; });
$('#new-chat').addEventListener('click', createChat);
$('#connect-button').addEventListener('click', () => { $('#config-error').textContent = ''; $('#api-key').value = ''; $('#config-dialog').showModal(); $('#api-key').focus(); });
$('#close-config').addEventListener('click', () => $('#config-dialog').close());
$('#config-form').addEventListener('submit', async event => {
  event.preventDefault();
  const key = $('#api-key').value.trim();
  const button = $('#save-config'); button.disabled = true; button.textContent = 'Validando no Gemini…'; $('#config-error').textContent = '';
  try {
    const response = await fetch('/api/config', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ apiKey: key }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Não foi possível configurar o modelo.');
    $('#config-dialog').close(); $('#api-key').value = ''; await refreshHealth();
  } catch (error) { $('#config-error').textContent = error.message; }
  finally { button.disabled = false; button.textContent = 'Conectar com segurança ↗'; }
});
$('#topic-select').addEventListener('click', () => { $('#topic-menu').classList.toggle('hidden'); });
document.addEventListener('click', event => { if (!event.target.closest('#topic-menu') && !event.target.closest('#topic-select')) $('#topic-menu').classList.add('hidden'); });
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', event => { event.preventDefault(); setView(button.dataset.view); }));
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => $('#sidebar').classList.remove('open')));
$('#mobile-menu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => { $('#prompt').value = button.dataset.prompt; $('#chat-form').requestSubmit(); }));

loadChats(); renderHistory(); renderTopicMenu();
if (state.chats[0]?.messages?.length) { state.activeId = state.chats[0].id; setView('chat'); }
Promise.all([refreshHealth(), refreshTopics()]);
