(function () {
  const BACKEND_URL = 'http://localhost:2000/api/chat'; // change this when you deploy

  let conversation = []; // keeps chat history in memory for context

  // Inject HTML into the page
  const container = document.createElement('div');
  container.innerHTML = `
    <div id="vs-chat-bubble">💬</div>
    <div id="vs-chat-window">
      <div id="vs-chat-header">
        <div>
          The Verandah Salon
          <span class="sub">Usually replies instantly</span>
        </div>
        <div id="vs-chat-close">✕</div>
      </div>
      <div id="vs-chat-messages"></div>
      <div id="vs-chat-input-row">
        <input id="vs-chat-input" type="text" placeholder="Ask about hours, pricing..." />
        <button id="vs-chat-send">➤</button>
      </div>
    </div>
  `;
  document.body.appendChild(container);

  const bubble = document.getElementById('vs-chat-bubble');
  const win = document.getElementById('vs-chat-window');
  const closeBtn = document.getElementById('vs-chat-close');
  const messagesEl = document.getElementById('vs-chat-messages');
  const input = document.getElementById('vs-chat-input');
  const sendBtn = document.getElementById('vs-chat-send');

  bubble.onclick = () => {
    win.classList.toggle('open');
    if (win.classList.contains('open') && messagesEl.children.length === 0) {
      addMessage('bot', "Hi! 👋 I'm the Verandah Salon assistant. Ask me about our services, pricing, hours, or location.");
    }
  };
  closeBtn.onclick = () => win.classList.remove('open');

  function addMessage(role, text) {
    const div = document.createElement('div');
    div.className = `vs-msg ${role}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    addMessage('user', text);
    conversation.push({ role: 'user', content: text });

    const typingEl = addMessage('bot typing', 'Typing...');

    try {
      const res = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation }),
      });
      const data = await res.json();
      typingEl.remove();

      if (data.reply) {
        addMessage('bot', data.reply);
        conversation.push({ role: 'assistant', content: data.reply });
      } else {
        addMessage('bot', "Sorry, something went wrong. Please try again or message us on WhatsApp.");
      }
    } catch (err) {
      typingEl.remove();
      addMessage('bot', "I'm having trouble connecting right now. Please try again shortly.");
    }
  }

  sendBtn.onclick = sendMessage;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
})();