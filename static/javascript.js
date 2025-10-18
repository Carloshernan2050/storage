const LOCAL_TODOS_KEY = 'todos_v1';
const SESSION_FILTER_KEY = 'todo_filter';

const todoInput = document.getElementById('todoInput');
const addTodoBtn = document.getElementById('addTodoBtn');
const todoListEl = document.getElementById('todoList');
const filterSelect = document.getElementById('filterSelect');
const todoCountEl = document.getElementById('todoCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const saveSnapshotBtn = document.getElementById('saveSnapshot');
const loadSnapshotBtn = document.getElementById('loadSnapshot');

let todos = loadTodos();
let filter = sessionStorage.getItem(SESSION_FILTER_KEY) || 'all';
filterSelect.value = filter;

function loadTodos() {
    try {
        const raw = localStorage.getItem(LOCAL_TODOS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveTodos() {
    localStorage.setItem(LOCAL_TODOS_KEY, JSON.stringify(todos));
}

function render() {
    todoListEl.innerHTML = '';
    const visible = todos.filter(t => {
        if (filter === 'active') return !t.completed;
        if (filter === 'completed') return t.completed;
        return true;
    });

    visible.forEach(t => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.dataset.id = t.id;

        li.innerHTML = `
            <label class="todo-row">
                <input type="checkbox" class="todo-checkbox" ${t.completed ? 'checked' : ''}>
                <span class="todo-text ${t.completed ? 'completed' : ''}"></span>
            </label>
            <div class="todo-actions">
                <button class="edit">Editar</button>
                <button class="delete">Eliminar</button>
            </div>
        `;
        li.querySelector('.todo-text').textContent = t.text;

        // checkbox toggle
        li.querySelector('.todo-checkbox').addEventListener('change', (e) => {
            toggleComplete(t.id, e.target.checked);
        });

        // delete
        li.querySelector('.delete').addEventListener('click', () => {
            removeTodo(t.id);
        });

        // edit (simple inline edit)
        li.querySelector('.edit').addEventListener('click', () => {
            startEdit(t.id, li);
        });

        todoListEl.appendChild(li);
    });

    todoCountEl.textContent = `${todos.length} tarea${todos.length !== 1 ? 's' : ''}`;
}

function addTodo(text) {
    if (!text || !text.trim()) return;
    todos.push({ id: Date.now().toString(), text: text.trim(), completed: false });
    saveTodos();
    render();
    todoInput.value = '';
    todoInput.focus();
}

function toggleComplete(id, completed) {
    const t = todos.find(x => x.id === id);
    if (!t) return;
    t.completed = !!completed;
    saveTodos();
    render();
}

function removeTodo(id) {
    todos = todos.filter(x => x.id !== id);
    saveTodos();
    render();
}

function clearCompleted() {
    todos = todos.filter(x => !x.completed);
    saveTodos();
    render();
}

function startEdit(id, li) {
    const t = todos.find(x => x.id === id);
    if (!t) return;
    const span = li.querySelector('.todo-text');
    const input = document.createElement('input');
    input.type = 'text';
    input.value = t.text;
    input.className = 'todo-edit';
    span.replaceWith(input);
    input.focus();

    function finish(save) {
        if (save) {
            t.text = input.value.trim() || t.text;
            saveTodos();
        }
        render();
    }

    input.addEventListener('blur', () => finish(true));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') finish(true);
        if (e.key === 'Escape') finish(false);
    });
}

// Filter handling (saved in sessionStorage)
filterSelect.addEventListener('change', () => {
    filter = filterSelect.value;
    sessionStorage.setItem(SESSION_FILTER_KEY, filter);
    render();
});

addTodoBtn.addEventListener('click', () => addTodo(todoInput.value));
todoInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTodo(todoInput.value); });

clearCompletedBtn.addEventListener('click', clearCompleted);

// snapshot buttons (example: export/import from localStorage key)
saveSnapshotBtn.addEventListener('click', () => {
    localStorage.setItem('todos_snapshot', JSON.stringify(todos));
    alert('Copia guardada en localStorage (todos_snapshot).');
});
loadSnapshotBtn.addEventListener('click', () => {
    const snap = localStorage.getItem('todos_snapshot');
    if (!snap) { alert('No hay copia guardada.'); return; }
    try {
        todos = JSON.parse(snap);
        saveTodos();
        render();
        alert('Copia cargada.');
    } catch {
        alert('Error al cargar la copia.');
    }
});

// inicializar
render();