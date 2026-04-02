document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // --- DOM Elements ---
    const todoForm = document.getElementById('todoForm');
    const todoInput = document.getElementById('todoInput');
    const todoList = document.getElementById('todoList');
    const itemsLeftElement = document.getElementById('itemsLeft');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clearCompleted');
    const dateDisplay = document.getElementById('dateDisplay');

    // --- Initialization ---
    init();

    function init() {
        displayCurrentDate();
        render();
        setupEventListeners();
    }

    function setupEventListeners() {
        todoForm.addEventListener('submit', handleAddTodo);
        todoList.addEventListener('click', handleTodoAction);
        clearCompletedBtn.addEventListener('click', clearCompleted);
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                setFilter(e.target.dataset.filter);
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });
    }

    // --- Date Feature ---
    function displayCurrentDate() {
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
    }

    // --- Core Functions ---
    function saveToLocalStorage() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function handleAddTodo(e) {
        e.preventDefault();
        const text = todoInput.value.trim();
        
        if (text) {
            const newTodo = {
                id: Date.now().toString(),
                text: text,
                completed: false
            };
            
            todos.unshift(newTodo); // Add to beginning
            todoInput.value = '';
            todoInput.focus();
            
            saveToLocalStorage();
            render();
        }
    }

    function handleTodoAction(e) {
        const target = e.target;
        
        // Find closest parent with todo-item class
        const todoItem = target.closest('.todo-item');
        if (!todoItem) return;
        
        const id = todoItem.dataset.id;

        // Toggle completion
        if (target.closest('.checkbox-container')) {
            toggleTodo(id);
        }
        
        // Delete todo
        if (target.closest('.delete-btn')) {
            deleteTodo(id, todoItem);
        }
    }

    function toggleTodo(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        
        saveToLocalStorage();
        render();
    }

    function deleteTodo(id, element) {
        // Add fade out animation class before removing
        element.style.transform = 'translateY(10px)';
        element.style.opacity = '0';
        
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveToLocalStorage();
            render();
        }, 300); // Matches CSS transition duration
    }

    function clearCompleted() {
        todos = todos.filter(todo => !todo.completed);
        saveToLocalStorage();
        render();
    }

    function setFilter(filter) {
        currentFilter = filter;
        render();
    }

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

    // --- Rendering ---
    function render() {
        const filteredTodos = getFilteredTodos();
        
        // Clear current list
        todoList.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.className = 'todo-item';
            emptyMessage.style.justifyContent = 'center';
            emptyMessage.style.color = 'var(--text-secondary)';
            emptyMessage.style.fontStyle = 'italic';
            
            let msg = 'No tasks found.';
            if (currentFilter === 'active') msg = 'No active tasks. You\'re all caught up!';
            if (currentFilter === 'completed') msg = 'No completed tasks yet.';
            if (currentFilter === 'all' && todos.length === 0) msg = 'What needs to be done?';
            
            emptyMessage.textContent = msg;
            emptyMessage.style.animation = 'none'; // No slide animation for empty state
            todoList.appendChild(emptyMessage);
        } else {
            filteredTodos.forEach(todo => {
                const li = document.createElement('li');
                li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                li.dataset.id = todo.id;
                
                li.innerHTML = `
                    <label class="checkbox-container">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                    <button class="delete-btn" aria-label="Delete task">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                `;
                todoList.appendChild(li);
            });
        }
        
        // Update stats
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeftElement.textContent = `${activeCount} item${activeCount === 1 ? '' : 's'} left`;
        
        // Disable clear completed button if no completed tasks
        const completedCount = todos.length - activeCount;
        clearCompletedBtn.style.opacity = completedCount > 0 ? '1' : '0.5';
        clearCompletedBtn.style.cursor = completedCount > 0 ? 'pointer' : 'not-allowed';
    }

    // Helper function to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
