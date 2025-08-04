const input = document.getElementById('input');
const sendButton = document.getElementById('send');
const responseDiv = document.getElementById('response');
const apiKeyInput = document.getElementById('apiKey');
const chatModelSelect = document.getElementById('chat-model-select');
const hfChatApiKeyInput = document.getElementById('hf-chat-api-key');

let messages = [];

async function sendMessage() {
  const message = input.value.trim();
  const apiKey = apiKeyInput.value.trim();
  const chatModel = chatModelSelect.value;
  const hfChatApiKey = hfChatApiKeyInput.value.trim();
  
  if (!message) {
    alert('Please enter a message.');
    return;
  }
  if (chatModel === 'gemini' && !apiKey) {
    alert('Please enter your Gemini API Key.');
    return;
  }
  if (chatModel === 'kimi' && !hfChatApiKey) {
    alert('Please enter your Hugging Face Token for Kimi-K2.');
    return;
  }

  // Add user message to history
  messages.push({ role: 'user', content: message });
  
  // Display user message
  displayMessage('user', message);
  
  // Clear input
  input.value = '';
  
  // Show loading state
  displayMessage('assistant', 'Thinking...', true);

  // --- Animate memory slots (visual feedback) ---
  const memorySlotEls = document.querySelectorAll('.memory-slot');
  memorySlotEls.forEach(el => {
    el.classList.add('memory-glow');
    setTimeout(() => el.classList.remove('memory-glow'), 700);
  });
  // --- End animation ---

  try {
    // Get memory slots and prepend as context (beautified)
    const memorySlots = JSON.parse(localStorage.getItem('gemini-memory-slots') || '[]');
    const memoryParts = memorySlots.map(mem => ({ text: `Note: ${mem}` }));
    // Compose the contents array: memory first, then user message
    const contents = [];
    if (memoryParts.length > 0) {
      contents.push({ parts: memoryParts });
    }
    contents.push({ parts: [{ text: message }] });

    let assistantMessage = '';
    if (chatModel === 'gemini') {
      // Gemini API
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: contents
        })
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      assistantMessage = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response from Gemini.';
    } else if (chatModel === 'kimi') {
      // Kimi-K2 via Hugging Face OpenRouter (OpenAI-compatible)
      const hfMessages = [];
      if (memorySlots.length > 0) {
        hfMessages.push({ role: 'system', content: memorySlots.map((m, i) => `Note ${i+1}: ${m}`).join(' ') });
      }
      hfMessages.push({ role: 'user', content: message });
      const response = await fetch('https://router.huggingface.co/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${hfChatApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'moonshotai/Kimi-K2-Instruct',
          messages: hfMessages
        })
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      assistantMessage = data.choices?.[0]?.message?.content || 'No response from Kimi-K2.';
    }
    // Add assistant message to history
    messages.push({ role: 'assistant', content: assistantMessage });
    // Remove loading message and display actual response
    removeLoadingMessage();
    displayMessage('assistant', assistantMessage);
  } catch (error) {
    console.error('Error:', error);
    removeLoadingMessage();
    displayMessage('error', `Error: ${error.message}`);
  }
}

function displayMessage(role, content, isLoading = false) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}-message`;
  if (isLoading) messageDiv.className += ' loading';
  
  // Use 'Gemini' for assistant label
  const roleLabel = role === 'user' ? 'You' : role === 'assistant' ? 'Gemini' : 'Error';
  const roleClass = role === 'user' ? 'user' : role === 'assistant' ? 'assistant' : 'error';
  
  messageDiv.innerHTML = `
    <div class="message-header">
      <span class="role-label ${roleClass}">${roleLabel}</span>
      <span class="timestamp">${new Date().toLocaleTimeString()}</span>
    </div>
    <div class="message-content">${content}</div>
  `;
  
  responseDiv.appendChild(messageDiv);
  responseDiv.scrollTop = responseDiv.scrollHeight;
}

function removeLoadingMessage() {
  const loadingMessage = responseDiv.querySelector('.loading');
  if (loadingMessage) {
    loadingMessage.remove();
  }
}

function clearChat() {
  messages = [];
  responseDiv.innerHTML = '';
}

// Memory slots logic
const memorySlotsContainer = document.getElementById('memory-slots');
const addMemorySlotBtn = document.getElementById('add-memory-slot');

function loadMemorySlots() {
  const slots = JSON.parse(localStorage.getItem('gemini-memory-slots') || '[]');
  memorySlotsContainer.innerHTML = '';
  slots.forEach((text, idx) => {
    const slotDiv = document.createElement('div');
    slotDiv.className = 'memory-slot';
    slotDiv.innerHTML = `
      <span>${text}</span>
      <button class="delete-memory" title="Delete" data-idx="${idx}">&times;</button>
    `;
    memorySlotsContainer.appendChild(slotDiv);
  });
  // Disable add button if 3 slots
  addMemorySlotBtn.disabled = slots.length >= 3;
}

addMemorySlotBtn.addEventListener('click', () => {
  const slots = JSON.parse(localStorage.getItem('gemini-memory-slots') || '[]');
  if (slots.length >= 3) return;
  const text = prompt('Enter a memory note (max 60 chars):');
  if (text && text.trim().length > 0) {
    slots.push(text.trim().slice(0, 60));
    localStorage.setItem('gemini-memory-slots', JSON.stringify(slots));
    loadMemorySlots();
  }
});

memorySlotsContainer.addEventListener('click', (e) => {
  if (e.target.classList.contains('delete-memory')) {
    const idx = +e.target.getAttribute('data-idx');
    const slots = JSON.parse(localStorage.getItem('gemini-memory-slots') || '[]');
    slots.splice(idx, 1);
    localStorage.setItem('gemini-memory-slots', JSON.stringify(slots));
    loadMemorySlots();
  }
});

// Image generation logic (Free services)
const imagegenBtn = document.getElementById('imagegen-generate');
const imagegenPrompt = document.getElementById('imagegen-prompt');
const imagegenLoading = document.getElementById('imagegen-loading');
const imagegenResult = document.getElementById('imagegen-result');
const imagegenModelSelect = document.getElementById('imagegen-model');

// Generate a random client name for Stable Horde
function generateClientName() {
  return `web-app-${Math.random().toString(36).substr(2, 9)}`;
}

imagegenBtn.addEventListener('click', async () => {
  const prompt = imagegenPrompt.value.trim();
  const model = imagegenModelSelect.value;
  imagegenResult.innerHTML = '';
  
  if (!prompt) {
    alert('Please enter an image prompt.');
    return;
  }
  
  imagegenLoading.style.display = 'block';
  imagegenBtn.disabled = true;
  
  try {
    let imageUrl = '';
    let sourceText = '';
    
         if (model === 'placeholder') {
       // Placeholder.com - Generate demo images based on prompt
       // This creates a simple colored placeholder with text
       const colors = ['#bb86fc', '#03dac6', '#cf6679', '#ff6b6b', '#4ecdc4', '#45b7d1'];
       const randomColor = colors[Math.floor(Math.random() * colors.length)];
       const text = prompt.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '') || 'DEMO';
       
       imageUrl = `https://via.placeholder.com/512x512/${randomColor.replace('#', '')}/ffffff?text=${encodeURIComponent(text)}`;
       sourceText = 'Powered by Placeholder.com (Demo)';
       
     } else if (model === 'picsum') {
       // Picsum Photos - Random high-quality images
       const seed = prompt.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 10) || 'random';
       const width = 512;
       const height = 512;
       
       imageUrl = `https://picsum.photos/seed/${seed}/${width}/${height}`;
       sourceText = 'Powered by Picsum Photos (Random Images)';
       
     } else if (model === 'dicebear') {
       // DiceBear - Generate avatars based on prompt
       const seed = prompt.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 20) || 'default';
       const style = 'adventurer'; // You can change this to: avataaars, big-ears, bottts, etc.
       
       imageUrl = `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}&size=512`;
       sourceText = 'Powered by DiceBear (Generated Avatars)';
       
     } else if (model === 'robohash') {
       // RoboHash - Generate robot avatars based on prompt
       const seed = prompt.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 20) || 'default';
       
       imageUrl = `https://robohash.org/${seed}?size=512x512&set=set1`;
       sourceText = 'Powered by RoboHash (Robot Avatars)';
     }
    
    if (imageUrl) {
      imagegenResult.innerHTML = `
        <img src="${imageUrl}" alt="Generated image" style="max-width:100%;border-radius:8px;margin-top:10px;" />
        <div style="color:#888;font-size:13px;margin-top:5px;">${sourceText}</div>
        <button onclick="window.open('${imageUrl}', '_blank')" style="margin-top:10px;padding:5px 10px;background:#bb86fc;color:#000;border:none;border-radius:4px;cursor:pointer;">Open Full Size</button>
      `;
    }
    
  } catch (err) {
    console.error('Image generation error:', err);
    imagegenResult.innerHTML = `<span style='color:#cf6679;'>Error: ${err.message}</span>`;
  } finally {
    imagegenLoading.style.display = 'none';
    imagegenBtn.disabled = false;
  }
});

// Event listeners
sendButton.addEventListener('click', sendMessage);

document.getElementById('clear-chat').addEventListener('click', clearChat);

document.getElementById('copy-response').addEventListener('click', () => {
  // Find last assistant message
  const last = [...messages].reverse().find(m => m.role === 'assistant');
  if (last && last.content) {
    navigator.clipboard.writeText(last.content).then(() => {
      alert('Last response copied!');
    });
  } else {
    alert('No assistant response to copy.');
  }
});

document.getElementById('export-chat').addEventListener('click', () => {
  let text = '';
  messages.forEach(m => {
    text += (m.role === 'user' ? 'You: ' : 'Gemini: ') + m.content + '\n';
  });
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gemini-chat.txt';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 0);
});

document.getElementById('clear-memory').addEventListener('click', () => {
  if (confirm('Clear all memory slots?')) {
    localStorage.removeItem('gemini-memory-slots');
    loadMemorySlots();
  }
});

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

// Add clear chat button functionality
const clearButton = document.createElement('button');
clearButton.textContent = 'Clear Chat';
clearButton.className = 'clear-button';
clearButton.addEventListener('click', clearChat);
document.querySelector('.container').insertBefore(clearButton, responseDiv);

// Load API key from localStorage if available
window.addEventListener('load', () => {
  const savedApiKey = localStorage.getItem('gemini-api-key');
  if (savedApiKey) {
    apiKeyInput.value = savedApiKey;
  }
  loadMemorySlots();
});
// Save API key to localStorage on change
apiKeyInput.addEventListener('input', () => {
  localStorage.setItem('gemini-api-key', apiKeyInput.value.trim());
});

// Load chat model and HF token from localStorage
window.addEventListener('load', () => {
  const savedModel = localStorage.getItem('chat-model');
  if (savedModel) chatModelSelect.value = savedModel;
  const savedHfChatKey = localStorage.getItem('hf-chat-api-key');
  if (savedHfChatKey) hfChatApiKeyInput.value = savedHfChatKey;
  // Show/hide token input on load
  hfChatApiKeyInput.style.display = chatModelSelect.value === 'kimi' ? '' : 'none';
});
chatModelSelect.addEventListener('change', () => {
  localStorage.setItem('chat-model', chatModelSelect.value);
  hfChatApiKeyInput.style.display = chatModelSelect.value === 'kimi' ? '' : 'none';
});
hfChatApiKeyInput.addEventListener('input', () => {
  localStorage.setItem('hf-chat-api-key', hfChatApiKeyInput.value.trim());
});
