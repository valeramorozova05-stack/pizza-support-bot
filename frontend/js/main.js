import { registerUser, loginUser, createChatSession, sendChatMessage, getChatHistory } from "./api.js";
import { appendMessage, clearMessagesUI, setTypingState, showError, hideError, showWelcomePlaceholder } from "./ui.js";

const authSection = document.getElementById("auth-section");
const chatSection = document.getElementById("chat-section");
const authForm = document.getElementById("auth-form");
const registerBtn = document.getElementById("register-btn");
const usernameInput = document.getElementById("username-input");
const passwordInput = document.getElementById("password-input");

const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const chatMessages = document.getElementById("chat-messages");
const clearBtn = document.getElementById("clear-btn");
const logoutBtn = document.getElementById("logout-btn");

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function initApp() {
    const token = localStorage.getItem("token");
    if (!token) {
        authSection.classList.remove("hidden");
        chatSection.classList.add("hidden");
        return;
    }

    authSection.classList.add("hidden");
    chatSection.classList.remove("hidden");

    try {
        let sessionId = localStorage.getItem("session_id");
        if (!sessionId) {
            const session = await createChatSession(token);
            sessionId = session.id;
            localStorage.setItem("session_id", sessionId);
        }

        const history = await getChatHistory(token, sessionId);
        if (history.messages.length === 0) {
            showWelcomePlaceholder();
        } else {
            history.messages.forEach((msg) => appendMessage(msg.sender, msg.text));
        }
    } catch (error) {
        logout();
    }
}

authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideError("auth-error");

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    try {
        const token = await loginUser(username, password);
        localStorage.setItem("token", token);
        await initApp();
    } catch (error) {
        showError("auth-error", error.message);
    }
});

registerBtn.addEventListener("click", async () => {
    hideError("auth-error");

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (username.length < 3 || password.length < 4) {
        showError("auth-error", "Логин минимум 3 символа, пароль минимум 4 символа");
        return;
    }

    try {
        const token = await registerUser(username, password);
        localStorage.setItem("token", token);
        await initApp();
    } catch (error) {
        showError("auth-error", error.message);
    }
});

messageForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideError("chat-error");

    const text = messageInput.value.trim();
    if (!text) {
        showError("chat-error", "Введите текст сообщения перед отправкой");
        return;
    }

    const token = localStorage.getItem("token");
    const sessionId = localStorage.getItem("session_id");

    appendMessage("user", text);
    messageInput.value = "";
    setTypingState(true);

    try {
        const [data] = await Promise.all([
            sendChatMessage(token, sessionId, text),
            delay(1000)
        ]);
        appendMessage("bot", data.bot_message.text);
    } catch (error) {
        showError("chat-error", error.message);
    } finally {
        setTypingState(false);
    }
});

clearBtn.addEventListener("click", async () => {
    hideError("chat-error");
    const token = localStorage.getItem("token");

    try {
        const newSession = await createChatSession(token);
        localStorage.setItem("session_id", newSession.id);
        clearMessagesUI();
    } catch (error) {
        showError("chat-error", "Не удалось очистить чат");
    }
});

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("session_id");
    chatMessages.innerHTML = "";
    authSection.classList.remove("hidden");
    chatSection.classList.add("hidden");
}

logoutBtn.addEventListener("click", logout);

initApp();
