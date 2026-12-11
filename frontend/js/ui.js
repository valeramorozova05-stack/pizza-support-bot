const chatMessages = document.getElementById("chat-messages");
const typingIndicator = document.getElementById("typing-indicator");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const clearBtn = document.getElementById("clear-btn");

export function showWelcomePlaceholder() {
    chatMessages.innerHTML = `
        <div class="welcome-box">
            <img src="images/welcome.png" alt="Добро пожаловать" class="welcome-img">
            <p>Задайте любой вопрос о нашей пиццерии! Например: <b>«Какое меню?»</b> или <b>«Сколько идёт доставка?»</b></p>
        </div>
    `;
}

export function appendMessage(sender, text) {
    const welcome = chatMessages.querySelector(".welcome-box");
    if (welcome) {
        welcome.remove();
    }

    const msgDiv = document.createElement("div");
    msgDiv.classList.add("message", sender);
    msgDiv.textContent = text;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

export function clearMessagesUI() {
    showWelcomePlaceholder();
}

export function setTypingState(isTyping) {
    if (isTyping) {
        typingIndicator.classList.remove("hidden");
        messageInput.disabled = true;
        sendBtn.disabled = true;
        clearBtn.disabled = true;
    } else {
        typingIndicator.classList.add("hidden");
        messageInput.disabled = false;
        sendBtn.disabled = false;
        clearBtn.disabled = false;
        messageInput.focus();
    }
}

export function showError(elementId, message) {
    const el = document.getElementById(elementId);
    el.textContent = message;
    el.classList.remove("hidden");
}

export function hideError(elementId) {
    const el = document.getElementById(elementId);
    el.textContent = "";
    el.classList.add("hidden");
}
