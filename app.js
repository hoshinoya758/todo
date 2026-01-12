// DOM要素の取得
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const remainingCount = document.getElementById('remaining-count');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');
const actionsSection = document.getElementById('actions');

// アプリケーションの状態
let todos = [];
let currentFilter = 'all';

// LocalStorageのキー
const STORAGE_KEY = 'todo-app-data';

// 初期化
function init() {
    loadTodos();
    renderTodos();
    setupEventListeners();
}

// イベントリスナーの設定
function setupEventListeners() {
    // フォーム送信（タスク追加）
    todoForm.addEventListener('submit', handleAddTodo);

    // フィルターボタン
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            setFilter(btn.dataset.filter);
        });
    });

    // 完了済み削除ボタン
    clearCompletedBtn.addEventListener('click', clearCompleted);
}

// タスク追加処理
function handleAddTodo(e) {
    e.preventDefault();

    const text = todoInput.value.trim();
    if (!text) return;

    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.unshift(newTodo);
    saveTodos();
    renderTodos();

    todoInput.value = '';
    todoInput.focus();
}

// タスクの完了状態を切り替え
function toggleTodo(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveTodos();
    renderTodos();
}

// タスクを削除
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
}

// 完了済みタスクを全て削除
function clearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
}

// フィルターを設定
function setFilter(filter) {
    currentFilter = filter;

    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });

    renderTodos();
}

// フィルターに基づいてタスクを取得
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// タスクをレンダリング
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    todoList.innerHTML = '';

    if (filteredTodos.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'empty-message';

        if (todos.length === 0) {
            emptyMessage.textContent = 'タスクがありません。新しいタスクを追加しましょう！';
        } else {
            switch (currentFilter) {
                case 'active':
                    emptyMessage.textContent = '未完了のタスクはありません。';
                    break;
                case 'completed':
                    emptyMessage.textContent = '完了済みのタスクはありません。';
                    break;
            }
        }

        todoList.appendChild(emptyMessage);
    } else {
        filteredTodos.forEach(todo => {
            const li = createTodoElement(todo);
            todoList.appendChild(li);
        });
    }

    updateStats();
}

// タスク要素を作成
function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item${todo.completed ? ' completed' : ''}`;
    li.dataset.id = todo.id;

    // チェックボックス
    const checkbox = document.createElement('div');
    checkbox.className = 'checkbox';
    checkbox.addEventListener('click', () => toggleTodo(todo.id));

    // テキスト
    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    // 削除ボタン
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '&times;';
    deleteBtn.title = '削除';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(deleteBtn);

    return li;
}

// 統計を更新
function updateStats() {
    const activeCount = todos.filter(todo => !todo.completed).length;
    const completedCount = todos.filter(todo => todo.completed).length;

    remainingCount.textContent = activeCount;

    // 完了済みがある場合のみ「完了済みを削除」ボタンを表示
    actionsSection.style.display = completedCount > 0 ? 'block' : 'none';
}

// LocalStorageからタスクを読み込み
function loadTodos() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            todos = JSON.parse(data);
        }
    } catch (e) {
        console.error('Failed to load todos from localStorage:', e);
        todos = [];
    }
}

// LocalStorageにタスクを保存
function saveTodos() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (e) {
        console.error('Failed to save todos to localStorage:', e);
    }
}

// アプリケーション開始
document.addEventListener('DOMContentLoaded', init);
