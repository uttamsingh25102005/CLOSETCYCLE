// DOM Elements
const conversationsList = document.getElementById('conversationsList');
const messagesContainer = document.getElementById('messagesContainer');
const replyForm = document.getElementById('replyForm');
const replyMessage = document.getElementById('replyMessage');
const navLogout = document.getElementById('navLogout');
const navLogin = document.getElementById('navLogin');
const navRegister = document.getElementById('navRegister');
const navProfile = document.getElementById('navProfile');

let currentConversation = null;

// Check if user is logged in
document.addEventListener('DOMContentLoaded', () => {
    updateNavigation();
    loadConversations();
});

// Update navigation based on login status
function updateNavigation() {
    if (isUserLoggedIn()) {
        navLogin.style.display = 'none';
        navRegister.style.display = 'none';
        navProfile.style.display = 'block';
        navLogout.style.display = 'block';
    } else {
        navLogin.style.display = 'block';
        navRegister.style.display = 'block';
        navProfile.style.display = 'none';
        navLogout.style.display = 'none';
    }
}

// Load conversations
function loadConversations() {
    if (!isUserLoggedIn()) {
        conversationsList.innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">Please login to view messages</p>';
        return;
    }
    
    const currentUser = getUser();
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    
    // Group messages by sender/receiver
    const conversations = {};
    
    messages.forEach(msg => {
        let conversationKey;
        let otherPerson;
        
        if (msg.from === currentUser.name) {
            // Message sent by current user
            conversationKey = msg.to;
            otherPerson = msg.to;
        } else {
            // Message received by current user
            conversationKey = msg.from;
            otherPerson = msg.from;
        }
        
        if (!conversations[conversationKey]) {
            conversations[conversationKey] = {
                otherPerson,
                messages: [],
                lastMessage: null,
                lastTimestamp: null
            };
        }
        
        conversations[conversationKey].messages.push(msg);
        conversations[conversationKey].lastMessage = msg.message;
        conversations[conversationKey].lastTimestamp = msg.timestamp;
    });
    
    if (Object.keys(conversations).length === 0) {
        conversationsList.innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No conversations yet</p>';
        return;
    }
    
    // Display conversations
    conversationsList.innerHTML = Object.entries(conversations).map(([key, conv]) => {
        const date = new Date(conv.lastTimestamp);
        const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        return `
            <div onclick="selectConversation('${key}')" style="padding: 15px; border-bottom: 1px solid #f0f0f0; cursor: pointer; transition: background 0.3s;" onmouseover="this.style.background='#f5f5f5'" onmouseout="this.style.background=''">
                <div style="font-weight: 600; color: var(--text-color);">${conv.otherPerson}</div>
                <div style="font-size: 13px; color: #999; margin-top: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${conv.lastMessage}</div>
                <div style="font-size: 12px; color: #ccc; margin-top: 5px;">${dateStr}</div>
            </div>
        `;
    }).join('');
}

// Select conversation
function selectConversation(conversationKey) {
    currentConversation = conversationKey;
    const currentUser = getUser();
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    
    // Filter messages for this conversation
    const conversationMessages = messages.filter(msg => 
        (msg.from === currentUser.name && msg.to === conversationKey) ||
        (msg.from === conversationKey && msg.to === currentUser.name)
    );
    
    // Display messages
    if (conversationMessages.length === 0) {
        messagesContainer.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No messages in this conversation</p>';
    } else {
        messagesContainer.innerHTML = conversationMessages.map(msg => {
            const isOwn = msg.from === currentUser.name;
            const date = new Date(msg.timestamp);
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            return `
                <div style="margin-bottom: 15px; display: flex; ${isOwn ? 'justify-content: flex-end' : 'justify-content: flex-start'}">
                    <div style="max-width: 70%; background: ${isOwn ? 'var(--primary-color)' : '#f0f0f0'}; padding: 12px 15px; border-radius: 8px; color: ${isOwn ? 'white' : 'var(--text-color)'};">
                        ${msg.message}
                        <div style="font-size: 11px; margin-top: 5px; opacity: 0.7;">${timeStr}</div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    // Show reply form
    replyForm.style.display = 'flex';
}

// Send reply
replyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!currentConversation || !replyMessage.value.trim()) {
        return;
    }
    
    const currentUser = getUser();
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    
    messages.push({
        id: Date.now(),
        from: currentUser.name,
        fromEmail: currentUser.email,
        to: currentConversation,
        message: replyMessage.value.trim(),
        timestamp: new Date().toISOString(),
        read: false
    });
    
    localStorage.setItem('messages', JSON.stringify(messages));
    replyMessage.value = '';
    
    // Refresh conversation
    selectConversation(currentConversation);
});

// Logout handler
navLogout.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
    updateNavigation();
    location.reload();
});
