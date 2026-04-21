/**
 * AiraMail - AI-Powered Temporary Email
 * Clean, minimal, modern UI
 *
 * Config loaded from .env file
 */

import './style.css';

// Load config from environment variables
const CONFIG = {
  BASE_URL: import.meta.env.VITE_BASE_URL,
  TOKEN: import.meta.env.VITE_TOKEN,
  DOMAIN: import.meta.env.VITE_DOMAIN,
  REFRESH_INTERVAL: parseInt(import.meta.env.VITE_REFRESH_INTERVAL) || 10000
};

// DOM Elements
const els = {
  generateBox: document.getElementById('generateBox'),
  emailDisplay: document.getElementById('emailDisplay'),
  btnGenerate: document.getElementById('btnGenerate'),
  activeEmailBar: document.getElementById('activeEmailBar'),
  activeAddress: document.getElementById('activeAddress'),
  btnCopyEmail: document.getElementById('btnCopyEmail'),
  btnDeleteEmail: document.getElementById('btnDeleteEmail'),
  inboxPanel: document.getElementById('inboxPanel'),
  messagesList: document.getElementById('messagesList'),
  btnRefresh: document.getElementById('btnRefresh'),
  btnExtractCode: document.getElementById('btnExtractCode'),
  otpResult: document.getElementById('otpResult'),
  otpValue: document.getElementById('otpValue'),
  btnCopyOtp: document.getElementById('btnCopyOtp'),
  messageModal: document.getElementById('messageModal'),
  btnCloseModal: document.getElementById('btnCloseModal'),
  modalSubject: document.getElementById('modalSubject'),
  modalMeta: document.getElementById('modalMeta'),
  tabText: document.getElementById('tabText'),
  tabHtml: document.getElementById('tabHtml'),
  toast: document.getElementById('toast'),
  domainSelect: document.getElementById('domainSelect')
};

let currentEmail = null;
let refreshTimer = null;

// Initialize
function init() {
  loadStoredEmail();
  fetchDomains();
  bindEvents();
}

// Load from localStorage
function loadStoredEmail() {
  const stored = localStorage.getItem('airamail_current');
  if (stored) {
    try {
      currentEmail = JSON.parse(stored);
      showActiveEmail();
      loadInbox();
    } catch (e) {
      localStorage.removeItem('airamail_current');
    }
  }
}

// Bind events
function bindEvents() {
  els.btnGenerate.addEventListener('click', generateEmail);
  els.btnCopyEmail.addEventListener('click', copyEmail);
  els.btnDeleteEmail.addEventListener('click', deleteEmail);
  els.btnRefresh.addEventListener('click', loadInbox);
  els.btnExtractCode.addEventListener('click', extractCode);
  els.btnCopyOtp.addEventListener('click', copyOtp);
  els.btnCloseModal.addEventListener('click', closeModal);
  els.messageModal.addEventListener('click', (e) => {
    if (e.target === els.messageModal) closeModal();
  });

  // Domain select dropdown
  if (els.domainSelect) {
    els.domainSelect.addEventListener('change', (e) => {
      if (e.target.value) {
        CONFIG.DOMAIN = e.target.value;
        showToast(`Domain set to @${CONFIG.DOMAIN}`);
      }
    });
  }

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

// API Helper
async function api(endpoint, options = {}) {
  const url = `${CONFIG.BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${CONFIG.TOKEN}`,
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json();
}

// Fetch available domains from API and populate dropdown
async function fetchDomains() {
  try {
    const data = await api('/domains');
    const domains = data.domains || [];
    renderDomainDropdown(domains);
  } catch (err) {
    console.error('Failed to fetch domains:', err.message);
    // Fallback: keep default CONFIG.DOMAIN
    if (els.domainSelect) {
      els.domainSelect.innerHTML = `<option value="${CONFIG.DOMAIN}">@${CONFIG.DOMAIN}</option>`;
    }
  }
}

// Render domain dropdown
function renderDomainDropdown(domains) {
  if (!domains.length || !els.domainSelect) return;

  els.domainSelect.innerHTML = domains.map((domain, index) => {
    const selected = index === 0 ? 'selected' : '';
    return `<option value="${escapeHtml(domain)}" ${selected}>@${escapeHtml(domain)}</option>`;
  }).join('');

  // Set default domain in CONFIG
  CONFIG.DOMAIN = domains[0];
}

// Generate email
async function generateEmail() {
  setLoading(els.btnGenerate, true);

  try {
    // Clear previous
    if (currentEmail) {
      localStorage.removeItem('airamail_current');
      stopAutoRefresh();
    }

    const data = await api('/generate', {
      method: 'POST',
      body: JSON.stringify({ domain: CONFIG.DOMAIN })
    });

    currentEmail = {
      id: data.id,
      address: data.email,
      domain: data.domain,
      createdAt: data.createdAt,
      expiresAt: data.expiresAt
    };

    localStorage.setItem('airamail_current', JSON.stringify(currentEmail));

    showActiveEmail();
    showInboxEmpty();
    startAutoRefresh();
    showToast('Email generated successfully');

  } catch (err) {
    showToast('Failed: ' + err.message);
  } finally {
    setLoading(els.btnGenerate, false);
  }
}

// Show active email
function showActiveEmail() {
  if (!currentEmail) return;

  els.emailDisplay.value = currentEmail.address;
  els.activeAddress.textContent = currentEmail.address;
  els.activeEmailBar.classList.remove('hidden');
  els.inboxPanel.classList.remove('hidden');

  // Scroll to inbox
  setTimeout(() => {
    els.inboxPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 300);
}

// Load inbox
async function loadInbox() {
  if (!currentEmail) return;

  setLoading(els.btnRefresh, true);

  try {
    const data = await api(`/inbox/${currentEmail.id}`);
    renderInbox(data.messages || []);
  } catch (err) {
    showToast('Inbox error: ' + err.message);
  } finally {
    setLoading(els.btnRefresh, false);
  }
}

// Render inbox
function renderInbox(messages) {
  if (!messages.length) {
    showInboxEmpty();
    return;
  }

  const colors = ['#7C8CFF', '#5EEAD4', '#A8B1FF', '#F59E0B', '#10B981'];

  els.messagesList.innerHTML = messages.map((msg, i) => {
    const initial = msg.from.charAt(0).toUpperCase();
    const color = colors[i % colors.length];

    return `
      <div class="message-item" data-id="${msg.id}">
        <div class="message-avatar" style="background:${color}">${initial}</div>
        <div class="message-body">
          <div class="message-from">${escapeHtml(msg.from)}</div>
          <div class="message-subject">${escapeHtml(msg.subject)}</div>
          <div class="message-time">${formatDate(msg.receivedAt)}</div>
        </div>
      </div>
    `;
  }).join('');

  els.messagesList.querySelectorAll('.message-item').forEach(item => {
    item.addEventListener('click', () => openMessage(item.dataset.id));
  });
}

// Show empty inbox
function showInboxEmpty() {
  els.messagesList.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      </div>
      <p>No messages yet</p>
      <span>Waiting for incoming mail...</span>
    </div>
  `;
}

// Open message
async function openMessage(messageId) {
  try {
    const msg = await api(`/message/${messageId}`);

    els.modalSubject.textContent = msg.subject || '(no subject)';
    els.modalMeta.innerHTML = `From: ${escapeHtml(msg.from)} · ${formatDate(msg.receivedAt)}`;

    // Text tab
    if (msg.text) {
      els.tabText.innerHTML = `<pre>${escapeHtml(msg.text)}</pre>`;
    } else {
      els.tabText.innerHTML = '<p style="color:var(--text-muted)">No text content</p>';
    }

    // HTML tab
    if (msg.html) {
      els.tabHtml.innerHTML = `<iframe sandbox="allow-same-origin"></iframe>`;
      const iframe = els.tabHtml.querySelector('iframe');
      iframe.srcdoc = msg.html;
    } else {
      els.tabHtml.innerHTML = '<p style="color:var(--text-muted)">No HTML content</p>';
    }

    switchTab('text');
    els.messageModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

  } catch (err) {
    showToast('Failed to load message');
  }
}

// Switch tab
function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.toggle('active', content.id === `tab${tab.charAt(0).toUpperCase() + tab.slice(1)}`);
  });
}

// Close modal
function closeModal() {
  els.messageModal.classList.add('hidden');
  document.body.style.overflow = '';
}

// Extract OTP
async function extractCode() {
  if (!currentEmail) return;

  setLoading(els.btnExtractCode, true);

  try {
    const data = await api(`/code/${currentEmail.id}`);
    els.otpValue.textContent = data.code;
    els.otpResult.classList.remove('hidden');
    showToast('Code extracted');
  } catch (err) {
    els.otpResult.classList.add('hidden');
    showToast('No code found');
  } finally {
    setLoading(els.btnExtractCode, false);
  }
}

// Delete email
async function deleteEmail() {
  if (!currentEmail) return;

  if (!confirm('Delete this email and all messages?')) return;

  try {
    await api(`/email/${currentEmail.id}`, { method: 'DELETE' });

    localStorage.removeItem('airamail_current');
    currentEmail = null;
    stopAutoRefresh();

    els.activeEmailBar.classList.add('hidden');
    els.inboxPanel.classList.add('hidden');
    els.otpResult.classList.add('hidden');
    els.emailDisplay.value = 'yourname@airamail.com';

    showToast('Email deleted');

    // Scroll back to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

  } catch (err) {
    showToast('Delete failed: ' + err.message);
  }
}

// Copy email
function copyEmail() {
  if (!currentEmail) return;
  navigator.clipboard.writeText(currentEmail.address).then(() => {
    showToast('Copied to clipboard');
  });
}

// Copy OTP
function copyOtp() {
  const code = els.otpValue.textContent;
  if (code === '-') return;
  navigator.clipboard.writeText(code).then(() => {
    showToast('Code copied');
  });
}

// Auto refresh
function startAutoRefresh() {
  stopAutoRefresh();
  refreshTimer = setInterval(loadInbox, CONFIG.REFRESH_INTERVAL);
}

function stopAutoRefresh() {
  if (refreshTimer) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
}

// Toast
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  setTimeout(() => els.toast.classList.remove('show'), 2500);
}

// Loading state
function setLoading(btn, loading) {
  btn.disabled = loading;
  btn.style.opacity = loading ? '0.6' : '';
}

// Format date
function formatDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Hide loader when app is ready
function hideLoader() {
  const loader = document.getElementById('app-loader');
  if (loader) {
    loader.classList.add('hide');
    setTimeout(() => loader.remove(), 300);
  }
}

// Start
init();

// Hide loader after initialization
window.addEventListener('load', () => {
  setTimeout(hideLoader, 500);
});
