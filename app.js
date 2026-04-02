// Elements
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const dateDisplay = document.getElementById('date-display');

// Constants
const LOCAL_STORAGE_KEY = 'premium_tasks';

// Initial State
let tasks = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];

// Initialize App
function init() {
    setDate();
    renderTasks();
}

// Set Current Date formatted beautifully
function setDate() {
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    const today = new Date();
    dateDisplay.textContent = today.toLocaleDateString('en-US', options);
}

// Adding a Task
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (text) {
        addTask(text);
        taskInput.value = '';
        taskInput.focus();
    }
});

function addTask(text) {
    const newTask = {
        id: Date.now().toString(),
        text: text,
        completed: false
    };
    tasks.unshift(newTask); // Add to beginning
    saveAndRender();
}

// Toggling Completion Status
function toggleTask(id) {
    tasks = tasks.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveAndRender();
}

// Deleting a Task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveAndRender();
}

// Event Delegation for List Clicks (Toggle & Delete)
taskList.addEventListener('click', (e) => {
    // Find the closest task-item parent to extract ID
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;
    
    const id = taskItem.dataset.id;

    // Handle Delete button click
    if (e.target.closest('.delete-btn')) {
        deleteTask(id);
        return;
    }

    // Handle Checkbox Toggle
    if (e.target.closest('.checkbox-container')) {
        // Only toggle via our defined state, relying on the input click just acts as UI
        // We defer to a small timeout so the input checks natively, then we sync state
        setTimeout(() => toggleTask(id), 50);
    }
});

// Render Function
function renderTasks() {
    // Clear list
    taskList.innerHTML = '';

    if (tasks.length === 0) {
        // Show empty State
        taskList.innerHTML = `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                <p>No tasks yet. Get productive!</p>
            </div>
        `;
    } else {
        // Create List items
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;
            
            li.innerHTML = `
                <div class="task-content-wrapper">
                    <label class="checkbox-container">
                        <input type="checkbox" ${task.completed ? 'checked' : ''}>
                        <div class="checkmark">
                            <!-- SVG Check icon -->
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </div>
                    </label>
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <button class="delete-btn" aria-label="Delete Task">
                     <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
            `;
            taskList.appendChild(li);
        });
    }

    // Update Stats
    updateStats();
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    let text = `${total} task${total !== 1 ? 's' : ''}`;
    
    if (total > 0) {
        text += ` • ${completed} completed`;
    }
    taskCount.textContent = text;
}

// Persist and Render
function saveAndRender() {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
    renderTasks();
}

// Security Helper to avoid XSS
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag])
    );
}

// Fire Init
init();
