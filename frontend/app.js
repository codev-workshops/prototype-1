const API_URL = 'http://localhost:3000/api/todos';

const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const statusText = document.getElementById('statusText');

async function fetchTodos() {
    try {
        const response = await fetch(API_URL);
        const todos = await response.json();
        renderTodos(todos);
        updateStatus(`${todos.length} todo(s) loaded`, 'success');
    } catch (error) {
        updateStatus('Error connecting to backend. Is it running on port 3000?', 'error');
        console.error('Error fetching todos:', error);
    }
}

function renderTodos(todos) {
    todoList.innerHTML = '';
    
    if (todos.length === 0) {
        todoList.innerHTML = '<p style="text-align: center; color: #888; padding: 20px;">No todos yet. Add one above!</p>';
        return;
    }
    
    todos.forEach(todo => {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        todoItem.innerHTML = `
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="toggleTodo(${todo.id})"
            >
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <button class="delete-btn" onclick="deleteTodo(${todo.id})">Delete</button>
        `;
        
        todoList.appendChild(todoItem);
    });
}

async function addTodo() {
    const text = todoInput.value.trim();
    
    if (!text) {
        updateStatus('Please enter a todo text', 'error');
        return;
    }
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });
        
        if (response.ok) {
            todoInput.value = '';
            fetchTodos();
            updateStatus('Todo added!', 'success');
        }
    } catch (error) {
        updateStatus('Error adding todo', 'error');
        console.error('Error adding todo:', error);
    }
}

async function toggleTodo(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT'
        });
        
        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        updateStatus('Error updating todo', 'error');
        console.error('Error toggling todo:', error);
    }
}

async function deleteTodo(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            fetchTodos();
            updateStatus('Todo deleted', 'success');
        }
    } catch (error) {
        updateStatus('Error deleting todo', 'error');
        console.error('Error deleting todo:', error);
    }
}

function updateStatus(message, type = '') {
    statusText.textContent = message;
    statusText.parentElement.className = `status ${type}`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

fetchTodos();
