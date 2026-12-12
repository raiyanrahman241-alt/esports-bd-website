/**
 * ESBD Gaming AI — Powered by Google Gemini API
 * Floating tactical assistant for E-SPORTS BANGLADESH (ESBD)
 */
(function () {
  if (window.__esbdGamingAiLoaded) return;
  window.__esbdGamingAiLoaded = true;

  const CHAT_ENDPOINT = '/api/ai/chat';
  const history = [];

  const style = document.createElement('style');
  style.id = 'esbd-gaming-ai-styles';
  style.textContent = `
    #esbd-ai-launcher {
      position: fixed;
      right: 22px;
      bottom: 88px;
      z-index: 9998;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 12px 18px;
      border-radius: 999px;
      border: 1px solid rgba(16, 185, 129, 0.65);
      background: linear-gradient(135deg, rgba(13, 17, 23, 0.96) 0%, rgba(6, 78, 59, 0.92) 100%);
      color: #f8fafc;
      font-family: 'Oxanium', 'Inter', sans-serif;
      font-weight: 800;
      font-size: 0.88rem;
      letter-spacing: 0.6px;
      cursor: pointer;
      box-shadow: 0 10px 30px rgba(16, 185, 129, 0.35), 0 0 22px rgba(239, 68, 68, 0.2);
      transition: transform 0.25s ease, box-shadow 0.25s ease;
      backdrop-filter: blur(12px);
    }
    #esbd-ai-launcher:hover {
      transform: translateY(-3px) scale(1.03);
      box-shadow: 0 14px 36px rgba(16, 185, 129, 0.5), 0 0 28px rgba(56, 189, 248, 0.3);
    }
    #esbd-ai-launcher .ai-pulse-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 10px #10b981;
      animation: esbdAiPulse 1.4s ease-in-out infinite alternate;
    }
    @keyframes esbdAiPulse {
      0% { transform: scale(0.85); opacity: 0.65; }
      100% { transform: scale(1.3); opacity: 1; }
    }
    #esbd-ai-drawer {
      position: fixed;
      right: 22px;
      bottom: 146px;
      z-index: 9999;
      width: min(400px, calc(100vw - 28px));
      height: min(500px, calc(100vh - 170px));
      background: rgba(9, 13, 20, 0.97);
      border: 1px solid rgba(16, 185, 129, 0.42);
      border-radius: 20px;
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.78), 0 0 35px rgba(16, 185, 129, 0.16);
      backdrop-filter: blur(20px);
      display: none;
      flex-direction: column;
      overflow: hidden;
      font-family: 'Inter', sans-serif;
    }
    #esbd-ai-drawer.open {
      display: flex;
      animation: esbdAiSlideUp 0.22s ease-out;
    }
    @keyframes esbdAiSlideUp {
      from { opacity: 0; transform: translateY(14px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .esbd-ai-header {
      padding: 14px 16px;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(56, 189, 248, 0.08));
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .esbd-ai-title {
      font-family: 'Oxanium', sans-serif;
      font-weight: 800;
      font-size: 0.96rem;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .esbd-ai-badge {
      font-size: 0.62rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #38bdf8;
      background: rgba(56, 189, 248, 0.14);
      border: 1px solid rgba(56, 189, 248, 0.35);
      padding: 2px 7px;
      border-radius: 999px;
    }
    .esbd-ai-close {
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #cbd5e1;
      width: 30px;
      height: 30px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.95rem;
    }
    .esbd-ai-close:hover {
      background: rgba(239, 68, 68, 0.25);
      color: #fff;
    }
    .esbd-ai-messages {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .esbd-ai-msg {
      max-width: 86%;
      padding: 10px 13px;
      border-radius: 14px;
      font-size: 0.85rem;
      line-height: 1.55;
      word-break: break-word;
    }
    .esbd-ai-msg.bot {
      align-self: flex-start;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.09);
      color: #e2e8f0;
    }
    .esbd-ai-msg.user {
      align-self: flex-end;
      background: linear-gradient(135deg, #10b981, #059669);
      color: #ffffff;
      font-weight: 500;
    }
    .esbd-ai-quick {
      padding: 8px 12px;
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      background: rgba(0, 0, 0, 0.25);
    }
    .esbd-ai-chip {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.32);
      color: #34d399;
      padding: 4px 9px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .esbd-ai-chip:hover {
      background: rgba(16, 185, 129, 0.24);
      color: #fff;
    }
    .esbd-ai-input-wrap {
      padding: 10px 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      gap: 8px;
      background: rgba(6, 8, 12, 0.9);
    }
    #esbd-ai-input {
      flex: 1;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #ffffff;
      border-radius: 10px;
      padding: 9px 12px;
      font-size: 0.85rem;
      outline: none;
    }
    #esbd-ai-input:focus {
      border-color: #10b981;
    }
    #esbd-ai-send {
      background: linear-gradient(135deg, #10b981, #059669);
      border: none;
      color: #fff;
      padding: 0 15px;
      border-radius: 10px;
      font-family: 'Oxanium', sans-serif;
      font-weight: 700;
      font-size: 0.82rem;
      cursor: pointer;
    }
    #esbd-ai-send:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  `;

  function formatRichText(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.1);padding:1px 5px;border-radius:4px;font-size:0.78rem;">$1</code>')
      .replace(/\n/g, '<br>');
  }

  function initWidget() {
    if (!document.body || document.getElementById('esbd-ai-launcher')) return;
    document.head.appendChild(style);

    const launcher = document.createElement('button');
    launcher.id = 'esbd-ai-launcher';
    launcher.type = 'button';
    launcher.setAttribute('aria-label', 'Open ESBD Gaming AI');
    launcher.innerHTML = `<span class="ai-pulse-dot"></span><span>🤖 ESBD GAMING AI</span>`;

    const drawer = document.createElement('div');
    drawer.id = 'esbd-ai-drawer';
    drawer.innerHTML = `
      <div class="esbd-ai-header">
        <div>
          <div class="esbd-ai-title">🤖 ESBD GAMING AI <span class="esbd-ai-badge">Gemini AI</span></div>
          <div style="font-size:0.7rem;color:#94a3b8;">Ask about tournaments, room codes, shop &amp; platform info</div>
        </div>
        <button type="button" class="esbd-ai-close" id="esbd-ai-close" aria-label="Close AI Assistant">✕</button>
      </div>
      <div class="esbd-ai-messages" id="esbd-ai-messages">
        <div class="esbd-ai-msg bot">
          ⚡ Hey Gamer! I'm <strong>ESBD Gaming AI</strong> (integrated with Google Gemini). Ask me anything about <strong>E-SPORTS BANGLADESH</strong> — tournament registration, encrypted room codes, match results, our 2012–2026 accomplishments, or upcoming Gaming Shop gear!
        </div>
      </div>
      <div class="esbd-ai-quick" id="esbd-ai-quick">
        <button type="button" class="esbd-ai-chip" data-q="How do I join a tournament?">Join Tournament</button>
        <button type="button" class="esbd-ai-chip" data-q="Where do I get my Match Room Code & Password?">Room Codes</button>
        <button type="button" class="esbd-ai-chip" data-q="Tell me about ESBD's history and accomplishments">ESBD History</button>
        <button type="button" class="esbd-ai-chip" data-q="When is the Gaming Shop launching?">Gaming Shop</button>
      </div>
      <form class="esbd-ai-input-wrap" id="esbd-ai-form">
        <input type="text" id="esbd-ai-input" placeholder="Ask ESBD Gaming AI anything..." autocomplete="off" />
        <button type="submit" id="esbd-ai-send">Send</button>
      </form>
    `;

    document.body.appendChild(launcher);
    document.body.appendChild(drawer);

    const messagesEl = document.getElementById('esbd-ai-messages');
    const inputEl = document.getElementById('esbd-ai-input');
    const sendBtn = document.getElementById('esbd-ai-send');

    function appendMessage(role, text) {
      const div = document.createElement('div');
      div.className = `esbd-ai-msg ${role === 'user' ? 'user' : 'bot'}`;
      div.innerHTML = formatRichText(text);
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return div;
    }

    async function sendMessage(text) {
      const clean = String(text || '').trim();
      if (!clean) return;
      appendMessage('user', clean);
      inputEl.value = '';
      inputEl.disabled = true;
      sendBtn.disabled = true;

      const typingEl = appendMessage('bot', '⏳ Thinking...');
      try {
        const res = await fetch(CHAT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: clean, history })
        });
        const data = await res.json();
        const reply = data.reply || data.error || 'Unable to respond right now. Please try again.';
        typingEl.innerHTML = formatRichText(reply);
        history.push({ role: 'user', text: clean });
        history.push({ role: 'model', text: reply });
      } catch (err) {
        typingEl.innerHTML = formatRichText('⚠️ Connection issue reaching ESBD Gaming AI. Please try again.');
      } finally {
        inputEl.disabled = false;
        sendBtn.disabled = false;
        inputEl.focus();
        messagesEl.scrollTop = messagesEl.scrollHeight;
      }
    }

    launcher.addEventListener('click', () => {
      drawer.classList.toggle('open');
      if (drawer.classList.contains('open')) inputEl.focus();
    });

    document.getElementById('esbd-ai-close').addEventListener('click', () => {
      drawer.classList.remove('open');
    });

    document.getElementById('esbd-ai-quick').addEventListener('click', (e) => {
      const chip = e.target.closest('.esbd-ai-chip');
      if (chip) sendMessage(chip.dataset.q);
    });

    document.getElementById('esbd-ai-form').addEventListener('submit', (e) => {
      e.preventDefault();
      sendMessage(inputEl.value);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidget);
  } else {
    initWidget();
  }
})();
