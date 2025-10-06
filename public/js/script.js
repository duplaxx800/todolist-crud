let todos = [];

// Fetch todos from server
async function fetchTodos() {
    try {
        const response = await fetch('/api/todos');
        todos = await response.json();
        renderTasks();
    } catch (error) {
        console.error('Error fetching todos:', error);
    }
}

// Save new todo to server
async function saveTodo(todoData) {
    try {
        const response = await fetch('/api/todos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
            },
            body: JSON.stringify(todoData)
        });
        const newTodo = await response.json();
        todos.push(newTodo);
        renderTasks();
    } catch (error) {
        console.error('Error saving todo:', error);
    }
}

// Update todo status on server
async function updateTodoStatus(todoId, newStatus) {
    try {
        const response = await fetch(`/api/todos/${todoId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
            },
            body: JSON.stringify({ status: newStatus })
        });
        const updatedTodo = await response.json();
        
        const index = todos.findIndex(t => t.id === todoId);
        if (index !== -1) {
            todos[index] = updatedTodo;
        }
        renderTasks();
    } catch (error) {
        console.error('Error updating todo:', error);
    }
}

// Update full todo (title, description, deadline)
async function updateTodo(todoId, todoData) {
    try {
        const response = await fetch(`/api/todos/${todoId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
            },
            body: JSON.stringify(todoData)
        });
        const updatedTodo = await response.json();
        
        const index = todos.findIndex(t => t.id === todoId);
        if (index !== -1) {
            todos[index] = updatedTodo;
        }
        renderTasks();
    } catch (error) {
        console.error('Error updating todo:', error);
    }
}

// Delete todo from server
async function deleteTodoFromServer(todoId) {
    try {
        await fetch(`/api/todos/${todoId}`, {
            method: 'DELETE',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
            }
        });
        todos = todos.filter(t => t.id !== todoId);
        renderTasks();
    } catch (error) {
        console.error('Error deleting todo:', error);
    }
}

function toggleForm() {
    const modal = document.getElementById('addTaskModal');
    if (modal) {
        modal.classList.toggle('show');
        if (!modal.classList.contains('show')) {
            document.getElementById('taskForm').reset();
        }
    }
}

function toggleEditTaskModal(taskId = null) {
    const modal = document.getElementById('editTaskModal');
    if (modal) {
        modal.classList.toggle('show');
        
        if (taskId) {
            const task = todos.find(t => t.id === taskId);
            if (task) {
                document.getElementById('editTaskIdFull').value = taskId;
                document.getElementById('editTaskTitle').value = task.title;
                document.getElementById('editTaskDescription').value = task.description;
                const deadlineValue = new Date(task.deadline).toISOString().slice(0, 16);
                document.getElementById('editTaskDeadline').value = deadlineValue;
            }
        } else {
            document.getElementById('editTaskForm').reset();
        }
    }
}

function formatDeadline(deadline) {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffTime < 0) {
        return `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''}`;
    } else if (diffDays === 0) {
        const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
        if (diffHours <= 1) {
            return 'Due in less than an hour';
        }
        return `Due in ${diffHours} hours`;
    } else if (diffDays === 1) {
        return 'Due tomorrow';
    } else {
        return `Due in ${diffDays} days`;
    }
}

function getDeadlineClass(deadline) {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffTime < 0) {
        return 'urgent';
    } else if (diffDays <= 2) {
        return 'approaching';
    }
    return '';
}

function getStatusLabel(status) {
    switch(status) {
        case 'todo': return 'To Do';
        case 'inprogress': return 'In Progress';
        case 'done': return 'Done';
        default: return status;
    }
}

function changeStatus(taskId, newStatus) {
    updateTodoStatus(taskId, newStatus);
}

function getStatusButtons(task) {
    switch(task.status) {
        case 'todo':
            return `
                <button class="status-btn start-btn" onclick="changeStatus(${task.id}, 'inprogress')">
                    <i class="fas fa-play"></i> Start Progress
                </button>
                <button class="status-btn done-btn" onclick="changeStatus(${task.id}, 'done')">
                    <i class="fas fa-check"></i> Mark Done
                </button>
            `;
        case 'inprogress':
            return `
                <button class="status-btn todo-btn" onclick="changeStatus(${task.id}, 'todo')">
                    <i class="fas fa-undo"></i> Move to Todo
                </button>
                <button class="status-btn done-btn" onclick="changeStatus(${task.id}, 'done')">
                    <i class="fas fa-check"></i> Mark Done
                </button>
            `;
        case 'done':
            return `
                <button class="status-btn todo-btn" onclick="changeStatus(${task.id}, 'todo')">
                    <i class="fas fa-undo"></i> Move to Todo
                </button>
                <button class="status-btn start-btn" onclick="changeStatus(${task.id}, 'inprogress')">
                    <i class="fas fa-play"></i> Restart Progress
                </button>
            `;
        default:
            return '';
    }
}

function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.status}`;
    card.draggable = true;
    card.id = `task-${task.id}`;
    
    const deadlineClass = getDeadlineClass(task.deadline);
    const deadlineDate = new Date(task.deadline);
    const formattedDate = deadlineDate.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    card.innerHTML = `
        <div class="task-card-header">
            <div class="status-badge">${getStatusLabel(task.status)}</div>
            <span class="task-date">${new Date(task.created_at).toLocaleDateString()}</span>
        </div>
        <div class="task-card-content">
            <div class="task-info">
                <div class="task-text">
                    <h3>${task.title}</h3>
                    <p>${task.description}</p>
                </div>
            </div>
            <div class="task-deadline ${deadlineClass}">
                <div class="deadline-info">
                    <i class="fas fa-clock"></i>
                    <span>${formatDeadline(task.deadline)}</span>
                    <span class="deadline-date">${formattedDate}</span>
                </div>
                <button class="deadline-edit-btn" onclick="toggleEditTaskModal(${task.id})" title="Edit Task">
                    <i class="fas fa-edit"></i>
                    <span>Edit</span>
                </button>
            </div>
        </div>
        <div class="task-card-status-buttons">
            ${getStatusButtons(task)}
        </div>
        <div class="task-card-actions">
            <button class="delete-btn" onclick="deleteTask(${task.id})">
                <i class="fas fa-trash"></i>
                Delete
            </button>
            <i class="fas fa-grip-lines" style="color: #dbdbdb;"></i>
        </div>
    `;

    card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', task.id);
        card.classList.add('dragging');
    });

    card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
    });

    return card;
}

function renderTasks() {
    document.getElementById('todo').innerHTML = '';
    document.getElementById('inprogress').innerHTML = '';
    document.getElementById('done').innerHTML = '';

    todos.forEach(task => {
        const card = createTaskCard(task);
        document.getElementById(task.status).appendChild(card);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    fetchTodos();

    const modals = document.querySelectorAll('.add-task-modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                if (modal.id === 'addTaskModal') {
                    toggleForm();
                } else if (modal.id === 'editTaskModal') {
                    toggleEditTaskModal();
                }
            }
        });
    });

    document.getElementById('taskForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('taskTitle').value;
        const description = document.getElementById('taskDescription').value;
        const deadline = document.getElementById('taskDeadline').value;
        
        const newTask = {
            title,
            description,
            status: 'todo',
            deadline: new Date(deadline).toISOString()
        };

        await saveTodo(newTask);
        toggleForm();
        e.target.reset();
    });

    document.getElementById('editTaskForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const taskId = parseInt(document.getElementById('editTaskIdFull').value);
        const title = document.getElementById('editTaskTitle').value;
        const description = document.getElementById('editTaskDescription').value;
        const deadline = document.getElementById('editTaskDeadline').value;
        
        const updatedTask = {
            title,
            description,
            deadline: new Date(deadline).toISOString()
        };

        await updateTodo(taskId, updatedTask);
        toggleEditTaskModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const addTaskModal = document.getElementById('addTaskModal');
            const editTaskModal = document.getElementById('editTaskModal');
            
            if (addTaskModal.classList.contains('show')) {
                toggleForm();
            }
            if (editTaskModal.classList.contains('show')) {
                toggleEditTaskModal();
            }
        }
    });
});

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        deleteTodoFromServer(taskId);
    }
}

function allowDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function drop(e) {
    e.preventDefault();
    const taskId = parseInt(e.dataTransfer.getData('text/plain'));
    const newStatus = e.currentTarget.dataset.status;
    
    changeStatus(taskId, newStatus);

    e.currentTarget.classList.remove('drag-over');
}

document.querySelectorAll('.story-item').forEach(item => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.story-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        const filter = item.dataset.filter;
        const columns = document.querySelectorAll('.column');

        if (filter === 'all') {
            columns.forEach(col => col.style.display = 'block');
        } else {
            columns.forEach(col => {
                const tasks = col.querySelector('.tasks');
                if (tasks.id === filter) {
                    col.style.display = 'block';
                } else {
                    col.style.display = 'none';
                }
            });
        }
    });
});

document.querySelectorAll('.tasks').forEach(column => {
    column.addEventListener('dragleave', (e) => {
        e.currentTarget.classList.remove('drag-over');
    });
});