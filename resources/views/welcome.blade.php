<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Todo List App</title>
    <link rel="stylesheet" href="{{ asset('css/style.css') }}">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body>
    <div class="instagram-container">
        <header class="instagram-header">
            <div class="header-content">
                <h1><i class="fas fa-tasks"></i> TaskGram</h1>
                <button class="new-post-btn" onclick="toggleForm()">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        </header>

        <div class="add-task-modal" id="addTaskModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Create New Task</h2>
                    <button class="close-modal" onclick="toggleForm()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <form id="taskForm">
                    <div class="form-group">
                        <label for="taskTitle">Task Title</label>
                        <input type="text" id="taskTitle" placeholder="Enter task title..." required>
                    </div>
                    <div class="form-group">
                        <label for="taskDescription">Task Description</label>
                        <textarea id="taskDescription" placeholder="Enter task description..." required></textarea>
                    </div>
                    <div class="form-group">
                        <label for="taskDeadline">Task Deadline</label>
                        <div class="deadline-input">
                            <i class="fas fa-calendar" onclick="document.getElementById('taskDeadline').showPicker()"></i>
                            <input type="datetime-local" id="taskDeadline" required>
                        </div>
                        <span class="deadline-hint">Set when this task needs to be completed</span>
                    </div>
                    <button type="submit">Share Task</button>
                </form>
            </div>
        </div>

        <div class="add-task-modal" id="editTaskModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Edit Task</h2>
                    <button class="close-modal" onclick="toggleEditTaskModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <form id="editTaskForm">
                    <input type="hidden" id="editTaskIdFull">
                    <div class="form-group">
                        <label for="editTaskTitle">Task Title</label>
                        <input type="text" id="editTaskTitle" placeholder="Enter task title..." required>
                    </div>
                    <div class="form-group">
                        <label for="editTaskDescription">Task Description</label>
                        <textarea id="editTaskDescription" placeholder="Enter task description..." required></textarea>
                    </div>
                    <div class="form-group">
                        <label for="editTaskDeadline">Task Deadline</label>
                        <div class="deadline-input">
                            <i class="fas fa-calendar" onclick="document.getElementById('editTaskDeadline').showPicker()"></i>
                            <input type="datetime-local" id="editTaskDeadline" required>
                        </div>
                        <span class="deadline-hint">Set when this task needs to be completed</span>
                    </div>
                    <button type="submit">Update Task</button>
                </form>
            </div>
        </div>

        <div class="status-stories">
            <div class="story-item active" data-filter="all">
                <div class="story-circle">
                    <i class="fas fa-border-all"></i>
                </div>
                <span>All</span>
            </div>
            <div class="story-item" data-filter="todo">
                <div class="story-circle todo-circle">
                    <i class="fas fa-clock"></i>
                </div>
                <span>Todo</span>
            </div>
            <div class="story-item" data-filter="inprogress">
                <div class="story-circle progress-circle">
                    <i class="fas fa-spinner"></i>
                </div>
                <span>In Progress</span>
            </div>
            <div class="story-item" data-filter="done">
                <div class="story-circle done-circle">
                    <i class="fas fa-check"></i>
                </div>
                <span>Done</span>
            </div>
        </div>

        <div class="instagram-feed">
            <div class="board">
                <div class="column">
                    <div class="tasks" id="todo" ondragover="allowDrop(event)" ondrop="drop(event)" data-status="todo"></div>
                </div>
                <div class="column">
                    <div class="tasks" id="inprogress" ondragover="allowDrop(event)" ondrop="drop(event)" data-status="inprogress"></div>
                </div>
                <div class="column">
                    <div class="tasks" id="done" ondragover="allowDrop(event)" ondrop="drop(event)" data-status="done"></div>
                </div>
            </div>
        </div>
    </div>
    <script src="{{ asset('js/script.js') }}"></script>
</body>
</html>