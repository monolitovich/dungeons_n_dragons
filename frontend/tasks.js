// Загружаем задачи из памяти или создаем пустой массив
let tasks = JSON.parse(localStorage.getItem('kanban_tasks')) || [];

document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
    setupDragAndDrop();
});

// --- Добавление новой задачи ---
function addTask(event) {
    event.preventDefault(); // Запрещаем перезагрузку страницы при отправке формы
    const input = document.getElementById('new-task-title');
    const title = input.value.trim();

    if (!title) return; // Если введено пустое значение - игнорируем

    const newTask = {
        id: Date.now().toString(),
        title: title,
        status: 'todo' // Новая задача всегда падает в колонку "К выполнению"
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    
    input.value = ''; // Очищаем поле ввода
    showNotification('Задача успешно добавлена!');
}

// --- Удаление задачи ---
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    showNotification('Задача удалена.');
}

// --- Отрисовка задач в колонках ---
function renderTasks(filterText = '') {
    // 1. Очищаем старые списки
    document.querySelectorAll('.task-list').forEach(list => list.innerHTML = '');
    const counts = { todo: 0, prep: 0, progress: 0, done: 0 };

    // 2. Раскладываем задачи
    tasks.forEach(task => {
        // Условие поиска (фильтрации)
        if (filterText && !task.title.toLowerCase().includes(filterText.toLowerCase())) return;

        const list = document.getElementById(`list-${task.status}`);
        if (!list) return;

        counts[task.status]++;

        // Создаем HTML карточки
        const el = document.createElement('div');
        el.classList.add('task-card');
        el.setAttribute('draggable', 'true');
        el.dataset.id = task.id;

        el.innerHTML = `
            <div class="task-content">${task.title}</div>
            <div class="task-actions">
                <button onclick="deleteTask('${task.id}')" title="Удалить">❌</button>
            </div>
        `;

        // Вешаем события для перетаскивания этой карточки
        el.addEventListener('dragstart', handleDragStart);
        el.addEventListener('dragend', handleDragEnd);

        list.appendChild(el);
    });

    // 3. Обновляем счетчики в шапке колонок
    Object.keys(counts).forEach(status => {
        const counter = document.getElementById(`count-${status}`);
        if (counter) counter.textContent = counts[status];
    });
}

// --- Поиск ---
function filterTasks() {
    const searchText = document.getElementById('search-task').value;
    renderTasks(searchText);
}

// --- Логика перетаскивания (Drag & Drop) ---
function setupDragAndDrop() {
    const columns = document.querySelectorAll('.kanban-column');

    columns.forEach(col => {
        // Когда карточку тащат над колонкой
        col.addEventListener('dragover', e => { 
            e.preventDefault(); 
            col.classList.add('drag-over'); 
        });
        
        // Когда карточка покидает пределы колонки
        col.addEventListener('dragleave', e => {
            col.classList.remove('drag-over');
        });
        
        // Когда карточку отпускают (бросают) в колонку
        col.addEventListener('drop', e => {
            e.preventDefault();
            col.classList.remove('drag-over');
            
            const id = e.dataTransfer.getData('text/plain');
            const taskIndex = tasks.findIndex(t => t.id === id);
            
            if (taskIndex !== -1) {
                // Изменяем статус задачи на статус колонки
                tasks[taskIndex].status = col.dataset.status;
                saveTasks();
                renderTasks(document.getElementById('search-task').value);
            }
        });
    });
}

// Захват карточки
function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.dataset.id);
    setTimeout(() => e.target.classList.add('dragging'), 0);
}

// Отпускание карточки
function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    document.querySelectorAll('.kanban-column').forEach(c => c.classList.remove('drag-over'));
}

// --- Вспомогательные функции ---
function saveTasks() {
    localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
}

function showNotification(msg) {
    const notif = document.getElementById('notification-area');
    if (!notif) return;
    
    notif.textContent = msg;
    notif.classList.remove('hidden');
    notif.style.display = 'block';
    
    setTimeout(() => {
        notif.style.opacity = '0';
        setTimeout(() => {
            notif.classList.add('hidden');
            notif.style.display = 'none';
            notif.style.opacity = '1';
        }, 300);
    }, 2000);
}