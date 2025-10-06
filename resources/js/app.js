let todos = JSON.parse(localStorage.getItem('todos')) || [
    {
        id: 1,
        title: "Complete Project Proposal",
        description: "Write and submit the project proposal document",
        status: "todo",
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() 
    },
    {
        id: 2,
        title: "Design User Interface",
        description: "Create mockups for the new application",
        status: "todo",
        deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() 
    },
    {
        id: 3,
        title: "Database Schema",
        description: "Design and implement database structure",
        status: "inprogress",
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString() 
    },
    {
        id: 4,
        title: "API Development",
        description: "Develop REST API endpoints",
        status: "inprogress",
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString() 
    },
    {
        id: 5,
        title: "Unit Testing",
        description: "Write and execute unit tests",
        status: "done",
        deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() 
    },
    {
        id: 6,
        title: "Documentation",
        description: "Complete initial documentation",
        status: "done",
        deadline: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() 
    }
];

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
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

function toggleEditDeadlineModal(taskId = null) {
    const modal = document.getElementById('editDeadlineModal');
    if (modal) {
        modal.classList.toggle('show');
        
        if (taskId) {
            const task = todos.find(t => t.id === taskId);
            if (task) {
                document.getElementById('editTaskId').value = taskId;
                document.getElementById('editDeadline').value = task.deadline.slice(0, 16);
            }
        } else {
            document.getElementById('editDeadlineForm').reset();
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
    const taskIndex = todos.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        todos[taskIndex].status = newStatus;
        saveTodos();
        renderTasks();
    }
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
            <span class="task-date">${new Date().toLocaleDateString()}</span>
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
                <button class="deadline-edit-btn" onclick="toggleEditDeadlineModal(${task.id})" title="Edit Deadline">
                    <i class="fas fa-calendar-alt"></i>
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
    renderTasks();

    const modals = document.querySelectorAll('.add-task-modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                if (modal.id === 'addTaskModal') {
                    toggleForm();
                } else if (modal.id === 'editDeadlineModal') {
                    toggleEditDeadlineModal();
                }
            }
        });
    });

    document.getElementById('taskForm').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('taskTitle').value;
        const description = document.getElementById('taskDescription').value;
        const deadline = document.getElementById('taskDeadline').value;
        
        const newTask = {
            id: Date.now(),
            title,
            description,
            status: 'todo',
            deadline: new Date(deadline).toISOString()
        };

        todos.push(newTask);
        saveTodos();
        renderTasks();
        toggleForm();

        e.target.reset();
    });

    document.getElementById('editDeadlineForm').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const taskId = parseInt(document.getElementById('editTaskId').value);
        const newDeadline = document.getElementById('editDeadline').value;
        
        const taskIndex = todos.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            todos[taskIndex].deadline = new Date(newDeadline).toISOString();
            saveTodos();
            renderTasks();
            toggleEditDeadlineModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const addTaskModal = document.getElementById('addTaskModal');
            const editDeadlineModal = document.getElementById('editDeadlineModal');
            
            if (addTaskModal.classList.contains('show')) {
                toggleForm();
            }
            if (editDeadlineModal.classList.contains('show')) {
                toggleEditDeadlineModal();
            }
        }
    });
});

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        todos = todos.filter(task => task.id !== taskId);
        saveTodos();
        renderTasks();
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