const taskForm = document.getElementById('taskForm');
        const formMode = document.getElementById('formMode');
        const taskId = document.getElementById('taskId');
        const taskTitle = document.getElementById('taskTitle');
        const taskDescription = document.getElementById('taskDescription');
        const taskDueDate = document.getElementById('taskDueDate');
        const taskPriority = document.getElementById('taskPriority');
        const submitBtn = document.getElementById('submitBtn');
        const cancelBtn = document.getElementById('cancelBtn');
        const todoList = document.getElementById('todoList');

        // Set minimum date for due date input
        const now = new Date();
        const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
                                .toISOString()
                                .slice(0, 16);
        taskDueDate.min = localDateTime;

        // Load tasks from localStorage
        let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        
        // Initialize the list
        updateTodoList();

        function handleSubmit(event) {
            event.preventDefault();
            
            // Validate inputs
            if (!taskTitle.value.trim() || !taskDescription.value.trim() || !taskDueDate.value || !taskPriority.value) {
                return;
            }

            if (taskId.value) {
                updateTask();
            } else {
                addTask();
            }
        }

        function addTask() {
            const task = {
                id: Date.now(),
                title: taskTitle.value.trim(),
                description: taskDescription.value.trim(),
                dueDate: taskDueDate.value,
                priority: taskPriority.value,
                completed: false,
                createdAt: new Date().toISOString()
            };

            tasks.push(task);
            saveTasks();
            updateTodoList();
            
            // Reset form
            taskForm.reset();
            
            // Set focus back to title input
            taskTitle.focus();
        }

        function editTask(id) {
            const task = tasks.find(t => t.id === parseInt(id));
            if (!task) return;

            // Switch to edit mode
            formMode.textContent = 'Edit Task';
            submitBtn.textContent = 'Update Task';
            cancelBtn.style.display = 'block';
            
            // Fill form with task data
            taskId.value = task.id;
            taskTitle.value = task.title;
            taskDescription.value = task.description;
            
            // Format date for datetime-local input
            if (task.dueDate) {
                const dueDate = new Date(task.dueDate);
                const formattedDate = new Date(dueDate.getTime() - dueDate.getTimezoneOffset() * 60000)
                                        .toISOString()
                                        .slice(0, 16);
                taskDueDate.value = formattedDate;
            } else {
                taskDueDate.value = '';
            }
            
            taskPriority.value = task.priority;
            
            // Scroll to form and focus on title
            taskForm.scrollIntoView({ behavior: 'smooth' });
            taskTitle.focus();
        }

        function updateTask() {
            const id = parseInt(taskId.value);
            const taskIndex = tasks.findIndex(t => t.id === id);
            
            if (taskIndex === -1) return;
            
            // Update task with form values but preserve creation date and completion status
            tasks[taskIndex] = {
                ...tasks[taskIndex],
                title: taskTitle.value.trim(),
                description: taskDescription.value.trim(),
                dueDate: taskDueDate.value,
                priority: taskPriority.value,
                lastUpdated: new Date().toISOString()
            };
            
            saveTasks();
            updateTodoList();
            cancelEdit();
        }

        function cancelEdit() {
            // Reset form and switch back to add mode
            taskForm.reset();
            taskId.value = '';
            formMode.textContent = 'Add New Task';
            submitBtn.textContent = 'Add Task';
            cancelBtn.style.display = 'none';
        }

        function toggleTask(id) {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.completed = !task.completed;
                saveTasks();
                updateTodoList();
            }
        }

        function deleteTask(id) {
            if (confirm('Are you sure you want to delete this task?')) {
                tasks = tasks.filter(t => t.id !== id);
                saveTasks();
                updateTodoList();
                
                // If currently editing this task, cancel edit
                if (parseInt(taskId.value) === id) {
                    cancelEdit();
                }
            }
        }

        function formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleString();
        }

        function isDueSoon(dateString) {
            if (!dateString) return false;
            const dueDate = new Date(dateString);
            const now = new Date();
            const diffTime = dueDate - now;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays <= 2 && diffDays >= 0;
        }

        function updateTodoList() {
            if (tasks.length === 0) {
                todoList.innerHTML = '<li class="empty-message">No tasks yet. Add a task to get started!</li>';
                return;
            }

            // Sort tasks by due date and completion status
            const sortedTasks = [...tasks].sort((a, b) => {
                if (a.completed !== b.completed) return a.completed ? 1 : -1;
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            });

            todoList.innerHTML = sortedTasks
                .map(task => `
                    <li class="todo-item ${task.completed ? 'completed' : ''}">
                        <input type="checkbox" 
                               ${task.completed ? 'checked' : ''} 
                               onchange="toggleTask(${task.id})">
                        <div class="todo-content">
                            <div class="todo-title">
                                ${task.title}
                                <span class="priority-badge priority-${task.priority}">
                                    ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                </span>
                            </div>
                            <div class="todo-description">${task.description}</div>
                            <div class="todo-meta">
                                Due: <span class="${isDueSoon(task.dueDate) ? 'due-soon' : ''}">
                                    ${formatDate(task.dueDate)}
                                </span>
                                <br>
                                Created: ${formatDate(task.createdAt)}
                                ${task.lastUpdated ? `<br>Updated: ${formatDate(task.lastUpdated)}` : ''}
                            </div>
                        </div>
                        <div class="todo-actions">
                            <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                            <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                        </div>
                    </li>
                `)
                .join('');
        }

        function saveTasks() {
            localStorage.setItem('tasks', JSON.stringify(tasks));
        }