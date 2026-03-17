// DOM Elements
const chatViewport = document.getElementById('chat-viewport');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-button');
const apiKeyInput = document.getElementById('api-key-input');
const saveApiKeyBtn = document.getElementById('save-api-key');
const currentAgentName = document.getElementById('current-agent-name');
const currentAgentStatus = document.getElementById('current-agent-status');
const activeAgentBadge = document.getElementById('active-agent-type');
const totalProgressFill = document.getElementById('total-progress');
const chatHistoryList = document.getElementById('chat-history-list');
const newChatBtn = document.getElementById('new-chat-btn');
const voiceBtn = document.getElementById('voice-button');
const uploadBtn = document.getElementById('upload-button');
const fileInput = document.getElementById('file-input');
const filePreview = document.getElementById('file-preview');
const fileNameSpan = document.getElementById('file-name');
const removeFileBtn = document.getElementById('remove-file');
const dashboardBtn = document.getElementById('step-dashboard');
const themeToggle = document.getElementById('theme-toggle');

// State Management
let chats = JSON.parse(localStorage.getItem('onboarding_chats')) || [];
let currentChatId = null;
let apiKey = localStorage.getItem('gemini_api_key') || '';
let currentFileData = null;
let currentFileMime = null;

// Constants
const AGENT_MAP = {
    'welcome': { name: 'Welcome Agent', class: 'welcome' },
    'setup': { name: 'Setup Guide Agent', class: 'setup' },
    'docs': { name: 'Documentation Agent', class: 'docs' },
    'codebase': { name: 'Codebase Guide Agent', class: 'codebase' },
    'access': { name: 'Access & Policy Agent', class: 'access' },
    'learning': { name: 'Learning Path Agent', class: 'learning' },
    'task': { name: 'Task Assignment Agent', class: 'learning' }
};

// Initialization
if (apiKey) apiKeyInput.value = apiKey;

if (chats.length === 0) {
    createNewChat();
} else {
    currentChatId = chats[0].id;
    loadChat(currentChatId);
    renderHistory();
}

// Event Listeners
saveApiKeyBtn.addEventListener('click', () => {
    apiKey = apiKeyInput.value.trim();
    localStorage.setItem('gemini_api_key', apiKey);
    alert('API Key Saved');
});

newChatBtn.addEventListener('click', createNewChat);

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

sendButton.addEventListener('click', sendMessage);

// Voice Interface Logic
let isRecording = false;
let recognition = null;
let final_transcript = '';

if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        isRecording = true;
        voiceBtn.classList.add('recording');
        userInput.placeholder = "Listening...";
        final_transcript = userInput.value; // Start from current text
    };

    recognition.onresult = (event) => {
        let interim_transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                final_transcript += event.results[i][0].transcript;
            } else {
                interim_transcript += event.results[i][0].transcript;
            }
        }
        userInput.value = final_transcript + interim_transcript;
        userInput.focus();
        userInput.style.height = 'auto';
        userInput.style.height = userInput.scrollHeight + 'px';
    };

    recognition.onerror = (event) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error === 'not-allowed') {
            alert("Microphone access denied. Please allow microphone permissions in your browser.");
        }
        stopRecording();
    };

    recognition.onend = () => {
        stopRecording();
    };
} else {
    voiceBtn.style.display = 'none';
}

function stopRecording() {
    isRecording = false;
    voiceBtn.classList.remove('recording');
    userInput.placeholder = "How can I help you today?";
    if (recognition) recognition.stop();
}

voiceBtn.addEventListener('click', () => {
    if (isRecording) {
        stopRecording();
    } else {
        try {
            recognition.start();
        } catch (e) {
            console.error("Speech start failed:", e);
        }
    }
});

// File Upload Logic
uploadBtn.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        console.log("File selected:", file.name);
        fileNameSpan.innerText = file.name;
        filePreview.style.display = 'flex';

        const reader = new FileReader();
        reader.onload = (event) => {
            console.log("File read complete");
            currentFileData = event.target.result.split(',')[1];
            currentFileMime = file.type;
        };
        reader.onerror = (error) => console.error("File reading error:", error);
        reader.readAsDataURL(file);
    }
});

removeFileBtn.addEventListener('click', () => {
    currentFileData = null;
    currentFileMime = null;
    fileInput.value = '';
    filePreview.style.display = 'none';
});

// Dashboard Implementation
dashboardBtn.addEventListener('click', () => {
    showDashboard();
});

function showDashboard() {
    chatViewport.innerHTML = `
        <div class="message system">
            <div class="avatar"><i class="fas fa-chart-pie"></i></div>
            <div class="bubble">
                <h2 style="margin-bottom: 10px;">📈 Analytics Dashboard</h2>
                <p>AI-driven performance tracking for the onboarding process.</p>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 20px;">
                    <div style="background: rgba(99, 102, 241, 0.1); padding: 15px; border-radius: 12px; border: 1px solid rgba(99, 102, 241, 0.2);">
                        <div style="font-size: 0.8rem; color: #94a3b8;">Average Ramp-up Time</div>
                        <div style="font-size: 1.8rem; font-weight: 700; color: #f8fafc; margin-top: 5px;">4.2 Days</div>
                        <div style="font-size: 0.75rem; color: #10b981; margin-top: 5px;">↑ 12% faster than Q4</div>
                    </div>
                    <div style="background: rgba(16, 185, 129, 0.1); padding: 15px; border-radius: 12px; border: 1px solid rgba(16, 185, 129, 0.2);">
                        <div style="font-size: 0.8rem; color: #94a3b8;">Help Satisfaction</div>
                        <div style="font-size: 1.8rem; font-weight: 700; color: #f8fafc; margin-top: 5px;">98.4%</div>
                        <div style="font-size: 0.75rem; color: #10b981; margin-top: 5px;">Based on 24 recent hires</div>
                    </div>
                </div>

                <div style="margin-top: 20px; background: rgba(30, 41, 59, 0.4); padding: 15px; border-radius: 12px; border: 1px solid var(--glass-border);">
                    <h4 style="font-size: 0.9rem; margin-bottom: 10px;">Identified Bottlenecks (Real-time)</h4>
                    <div style="display: flex; flex-direction: column; gap: 8px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem;">
                            <span>Git LFS Setup</span>
                            <span style="color: #ef4444;">High Difficulty</span>
                        </div>
                        <div style="width: 100%; height: 4px; background: #334155; border-radius: 2px;">
                            <div style="width: 85%; height: 100%; background: #ef4444; border-radius: 2px;"></div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; margin-top: 5px;">
                            <span>Auth Architecture</span>
                            <span style="color: #f59e0b;">Moderate</span>
                        </div>
                        <div style="width: 100%; height: 4px; background: #334155; border-radius: 2px;">
                            <div style="width: 45%; height: 100%; background: #f59e0b; border-radius: 2px;"></div>
                        </div>
                    </div>
                </div>

                <div style="margin-top: 20px; font-size: 0.8rem; color: #94a3b8; border-left: 2px solid var(--primary); padding-left: 10px;">
                    <strong>AI Recommendation:</strong> Update the Technical documentation for Git LFS. 3 new hires failed the setup guide in the last 48 hours.
                </div>
            </div>
        </div>
    `;
    currentAgentName.innerText = "Performance Analytics";
    activeAgentBadge.className = "agent-type-badge learning";
    activeAgentBadge.innerText = "ANALYTICS";

    document.querySelectorAll('.step-item').forEach(i => i.classList.remove('active'));
    dashboardBtn.classList.add('active');
}

// Theme Toggle
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    themeToggle.innerHTML = isLight ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
});

// Functions
function createNewChat() {
    const id = Date.now().toString();
    const newChat = {
        id: id,
        timestamp: new Date().toISOString(),
        title: 'New Conversation',
        messages: [{
            role: 'system',
            content: 'Hello! I am the **Orchestrator Agent**. I manage 6 specialized sub-agents. How can I help you today?',
            agent: 'welcome',
            id: 'msg-system-init'
        }],
        progress: {
            welcome: 'pending',
            setup: 'pending',
            docs: 'pending',
            codebase: 'pending',
            access: 'pending',
            learning: 'pending'
        }
    };

    chats.unshift(newChat);
    currentChatId = id;
    saveToLocal();
    loadChat(id);
    renderHistory();
}

function deleteChat(id, event) {
    event.stopPropagation();
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    chats = chats.filter(c => c.id !== id);
    saveToLocal();

    if (currentChatId === id) {
        if (chats.length > 0) {
            currentChatId = chats[0].id;
            loadChat(currentChatId);
        } else {
            createNewChat();
        }
    }
    renderHistory();
}

function loadChat(id) {
    const chat = chats.find(c => c.id === id);
    if (!chat) return;

    currentChatId = id;
    chatViewport.innerHTML = '';

    chat.messages.forEach(msg => {
        appendMessageUI(msg.role, msg.content, msg.agent, msg.id);
    });

    const lastMsg = [...chat.messages].reverse().find(m => m.agent);
    updateUI(lastMsg ? lastMsg.agent : 'welcome', chat.progress);
    renderHistory();
}

function renderHistory() {
    chatHistoryList.innerHTML = '';
    chats.forEach(chat => {
        const item = document.createElement('div');
        item.className = `history-item ${chat.id === currentChatId ? 'active' : ''}`;
        item.onclick = () => loadChat(chat.id);

        const titleSpan = document.createElement('span');
        titleSpan.className = 'history-item-text';
        titleSpan.innerText = chat.title;

        const deleteBtn = document.createElement('i');
        deleteBtn.className = 'fas fa-trash delete-chat-btn';
        deleteBtn.onclick = (e) => deleteChat(chat.id, e);

        item.appendChild(titleSpan);
        item.appendChild(deleteBtn);
        chatHistoryList.appendChild(item);
    });
}

function saveToLocal() {
    localStorage.setItem('onboarding_chats', JSON.stringify(chats));
}

async function sendMessage(overrideText = null, editMsgId = null) {
    const text = overrideText || userInput.value.trim();
    if (!text) return;

    const chat = chats.find(c => c.id === currentChatId);
    if (!chat) return;

    if (editMsgId) {
        // Find message and everything after it to delete
        const msgIndex = chat.messages.findIndex(m => m.id === editMsgId);
        chat.messages = chat.messages.slice(0, msgIndex);
        loadChat(currentChatId); // Redraw
    }

    if (chat.title === 'New Conversation') {
        chat.title = text.substring(0, 25) + (text.length > 25 ? '...' : '');
    }

    const newMsgId = 'msg-' + Date.now();
    const fileName = fileNameSpan.innerText;
    appendMessageUI('user', text, null, newMsgId, currentFileData ? fileName : null);
    chat.messages.push({
        role: 'user',
        content: text,
        id: newMsgId,
        attached_file: currentFileData ? fileName : null
    });

    if (!overrideText) {
        userInput.value = '';
        userInput.style.height = 'auto';
    }

    const typingIndicator = appendTypingIndicator();

    try {
        const historyForAPI = chat.messages.map(m => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.content
        }));

        console.log("Sending message...", {
            text,
            hasFile: !!currentFileData,
            mime: currentFileMime
        });

        const response = await fetch('http://localhost:8000/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: text,
                history: historyForAPI.slice(-10),
                progress: chat.progress,
                api_key: apiKey,
                file_data: currentFileData || null,
                file_mime: currentFileMime || null
            })
        });

        if (currentFileData) {
            console.log("File data was sent to backend.");
        }

        // Clear file data after sending
        currentFileData = null;
        currentFileMime = null;
        fileInput.value = '';
        filePreview.style.display = 'none';

        const data = await response.json();
        typingIndicator.remove();

        if (data.response) {
            const systemMsgId = 'msg-' + Date.now() + '-bot';
            appendMessageUI('system', data.response, data.agent, systemMsgId);
            chat.messages.push({ role: 'system', content: data.response, agent: data.agent, id: systemMsgId });
            chat.progress = data.progress;

            updateUI(data.agent, data.progress);
            saveToLocal();
            renderHistory();
        } else {
            appendMessageUI('system', 'Error: ' + (data.detail || 'Connection failed.'));
        }
    } catch (error) {
        typingIndicator.remove();
        appendMessageUI('system', 'System Offline: Check your backend server.');
    }
}

function appendMessageUI(role, text, agentKey = '', msgId = '', attachedFile = null) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role}`;
    msgDiv.id = msgId;
    const icon = role === 'user' ? 'fa-user' : 'fa-robot';

    const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    let fileHtml = '';
    if (attachedFile) {
        fileHtml = `<div class="attached-file-badge"><i class="fas fa-file-import"></i> ${attachedFile}</div>`;
    }

    msgDiv.innerHTML = `
        <div class="avatar"><i class="fas ${icon}"></i></div>
        <div class="bubble-container">
            ${fileHtml}
            <div class="bubble">${formattedText}</div>
            ${role === 'user' ? `<div class="edit-btn" onclick="openEditMessage('${msgId}')"><i class="fas fa-edit"></i> Edit</div>` : ''}
        </div>
    `;

    chatViewport.appendChild(msgDiv);
    chatViewport.scrollTop = chatViewport.scrollHeight;
}

function openEditMessage(msgId) {
    const msgDiv = document.getElementById(msgId);
    const bubble = msgDiv.querySelector('.bubble');
    const originalText = bubble.innerText;

    bubble.innerHTML = `
        <textarea class="edit-input">${originalText}</textarea>
        <div class="edit-actions">
            <button onclick="cancelEdit('${msgId}', '${originalText.replace(/'/g, "\\'")}')">Cancel</button>
            <button class="save-edit-btn" onclick="saveEdit('${msgId}')">Save & Resend</button>
        </div>
    `;

    // Focus and select text for immediate editing
    const textarea = bubble.querySelector('.edit-input');
    textarea.focus();
    textarea.setSelectionRange(textarea.value.length, textarea.value.length); // Put cursor at end

    // Auto-resize textarea to fit content
    textarea.style.height = 'auto';
    textarea.style.height = (textarea.scrollHeight) + 'px';
}

function cancelEdit(msgId, originalText) {
    const msgDiv = document.getElementById(msgId);
    const bubble = msgDiv.querySelector('.bubble');
    bubble.innerText = originalText;
    // Restore formatting
    bubble.innerHTML = originalText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

function saveEdit(msgId) {
    const msgDiv = document.getElementById(msgId);
    const newText = msgDiv.querySelector('.edit-input').value.trim();
    if (!newText) return;

    sendMessage(newText, msgId);
}

function appendTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'message system typing';
    indicator.innerHTML = `
        <div class="avatar"><i class="fas fa-brain"></i></div>
        <div class="bubble">Orchestrating...</div>
    `;
    chatViewport.appendChild(indicator);
    chatViewport.scrollTop = chatViewport.scrollHeight;
    return indicator;
}

function updateUI(agentKey, progress) {
    if (agentKey && AGENT_MAP[agentKey]) {
        currentAgentName.innerText = AGENT_MAP[agentKey].name;
        activeAgentBadge.className = `agent-type-badge ${AGENT_MAP[agentKey].class}`;
        activeAgentBadge.innerText = agentKey;

        document.querySelectorAll('.step-item').forEach(item => {
            item.classList.remove('active');
            if (item.id === `step-${agentKey}`) item.classList.add('active');
        });
    }
    updateProgressUI(progress);
}

function updateProgressUI(progress) {
    if (!progress) return;
    let completeCount = 0;
    const totalPossible = Object.keys(progress).length;

    Object.keys(progress).forEach(key => {
        const dot = document.querySelector(`#step-${key} .status-dot`);
        if (dot) dot.className = 'status-dot ' + progress[key];
        if (progress[key] === 'complete' || progress[key] === 'in-progress') completeCount++;
    });

    totalProgressFill.style.width = ((completeCount / totalPossible) * 100) + '%';
}

loadInitialProgress = async () => {
    try { await fetch('http://localhost:8000/progress'); } catch (e) { }
}
loadInitialProgress();
