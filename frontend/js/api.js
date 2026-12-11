const API_URL = "http://127.0.0.1:8000";

export async function registerUser(username, password) {
    const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.detail || "Ошибка регистрации");
    }
    return data.access_token;
}

export async function loginUser(username, password) {
    const formData = new URLSearchParams();
    formData.append("username", username);
    formData.append("password", password);

    const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.detail || "Неверный логин или пароль");
    }
    return data.access_token;
}

export async function createChatSession(token) {
    const response = await fetch(`${API_URL}/chat/session`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!response.ok) {
        throw new Error("Не удалось создать сессию чата");
    }
    return await response.json();
}

export async function sendChatMessage(token, sessionId, text) {
    const response = await fetch(`${API_URL}/chat/message`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ session_id: Number(sessionId), text })
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.detail || "Ошибка при отправке сообщения");
    }
    return data;
}

export async function getChatHistory(token, sessionId) {
    const response = await fetch(`${API_URL}/chat/history/${sessionId}`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!response.ok) {
        throw new Error("Не удалось загрузить историю сообщений");
    }
    return await response.json();
}
