const API_URL = 'http://localhost:3000/api';

// --- Авторизация и Регистрация ---

async function registerUser(event) {
  event.preventDefault();

  const fio = document.getElementById('fio').value;
  const email = document.getElementById('email').value;
  const login = document.getElementById('login').value;
  const password = document.getElementById('password').value;
  const role = document.getElementById('role').value;

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fio, email, login, password, role })
    });

    const data = await response.json();

    const messageElement = document.getElementById('message');
    if (messageElement) {
        messageElement.textContent = data.message || data.error || 'Ошибка регистрации';
    }

    if (response.ok && data.message === 'Регистрация успешна') {
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1000);
    }
  } catch (error) {
    console.error('Ошибка подключения к серверу:', error);
    const messageElement = document.getElementById('message');
    if (messageElement) {
        messageElement.textContent = 'Сервер недоступен. Проверьте запуск бэкенда.';
    }
  }
}

async function loginUser(event) {
    event.preventDefault();

    const login = document.getElementById('login').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ login, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('user', JSON.stringify(data.user));
            
            const messageElement = document.getElementById('message');
            if (messageElement) {
                messageElement.textContent = `Добро пожаловать, ${data.user.fio}`;
            }
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            const messageElement = document.getElementById('message');
            if (messageElement) {
                messageElement.textContent = data.message || data.error || 'Ошибка входа';
            }
        }
    } catch (error) {
        console.error('Ошибка подключения к серверу:', error);
        const messageElement = document.getElementById('message');
        if (messageElement) {
            messageElement.textContent = 'Сервер недоступен.';
        }
    }
}

// --- Управление сессией ---

function getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
        alert('Сначала войдите в аккаунт.');
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

function showUserInfo() {
    const userBlock = document.getElementById('user-info');
    if (!userBlock) return;

    const user = getCurrentUser();

    if (user) {
        userBlock.innerHTML = `
            <p><strong>Пользователь:</strong> ${user.fio}</p>
            <p><strong>Роль:</strong> ${user.role}</p>
            <button onclick="logout()">Выйти</button>
        `;
    } else {
        userBlock.innerHTML = `
            <p>Вы не вошли в систему</p>
            <a href="login.html" style="color: #ffffff; text-decoration: underline;">Войти</a>
        `;
    }
}

// --- Загрузка данных с Бэкенда ---

async function loadBirds() {
    if (!requireAuth()) return;

    try {
        const response = await fetch(`${API_URL}/data/birds`);
        const result = await response.json();

        const container = document.getElementById('birds-list');
        if (!container) return;
        container.innerHTML = '';

        if (result.data && result.data.length > 0) {
            result.data.forEach((bird) => {
                container.innerHTML += `
                    <div class="card">
                        <h3>${bird.title}</h3>
                        <p><strong>Описание:</strong> ${bird.description || 'Нет описания'}</p>
                    </div>
                `;
            });
        } else {
            container.innerHTML = '<p>Птиц пока нет.</p>';
        }
    } catch (error) {
        console.error('Ошибка загрузки птиц:', error);
        const container = document.getElementById('birds-list');
        if (container) container.innerHTML = '<p>Не удалось загрузить каталог птиц.</p>';
    }
}

async function loadExcursions() {
    if (!requireAuth()) return; 

    try {
        const response = await fetch(`${API_URL}/data/excursions`);
        const result = await response.json();

        const container = document.getElementById('excursions-list');
        if (!container) return;
        container.innerHTML = '';

        if (result.excursions && result.excursions.length > 0) {
            result.excursions.forEach((item) => {
                const dateStr = new Date(item.schedule_time).toLocaleString('ru-RU');
                container.innerHTML += `
                    <div class="card">
                        <h3>Птица: ${item.bird_name}</h3>
                        <p><strong>Гид:</strong> ${item.guide_name || 'Не назначен'}</p>
                        <p><strong>Время:</strong> ${dateStr}</p>
                    </div>
                `;
            });
        } else {
            container.innerHTML = '<p>Экскурсий пока нет.</p>';
        }
    } catch (error) {
        console.error('Ошибка загрузки экскурсий:', error);
        const container = document.getElementById('excursions-list');
        if (container) container.innerHTML = '<p>Не удалось загрузить экскурсии.</p>';
    }
}

async function loadUsers() {
    if (!requireAuth()) return;

    try {
        const response = await fetch(`${API_URL}/auth/users`);
        const result = await response.json();

        const container = document.getElementById('users-list');
        if (!container) return;
        container.innerHTML = '';

        if (result.users && result.users.length > 0) {
            result.users.forEach((user) => {
                let roleName = 'Любитель птиц';
                if (user.role === 'admin') roleName = 'Администратор';
                if (user.role === 'guide') roleName = 'Гид-орнитолог';

                const dateStr = new Date(user.created_at).toLocaleDateString('ru-RU');

                container.innerHTML += `
                    <div class="card">
                        <h3>${user.fio}</h3>
                        <p><strong>Email:</strong> ${user.email}</p>
                        <p><strong>Роль:</strong> ${roleName}</p>
                        <p><strong>Дата регистрации:</strong> ${dateStr}</p>
                    </div>
                `;
            });
        } else {
            container.innerHTML = '<p>Пользователей пока нет.</p>';
        }
    } catch (error) {
        console.error('Ошибка загрузки пользователей:', error);
        const container = document.getElementById('users-list');
        if (container) container.innerHTML = '<p>Не удалось загрузить список пользователей.</p>';
    }
}

// --- Инициализация при загрузке страницы ---

document.addEventListener('DOMContentLoaded', () => {
    showUserInfo();

    if (document.getElementById('birds-list')) {
        loadBirds();
    }

    if (document.getElementById('excursions-list')) {
        loadExcursions();
    }

    if (document.getElementById('users-list')) {
        loadUsers();
    }
});