 document.addEventListener('DOMContentLoaded', function() {
            // DOM Elements
            const taskInput = document.getElementById('task-input');
            const addTaskBtn = document.getElementById('add-task-btn');
            const taskList = document.getElementById('task-list');
            const emptyMessage = document.getElementById('empty-message');
            const progressBar = document.getElementById('progress-bar');
            const progressPercent = document.getElementById('progress-percent');
            const tasksCompleted = document.getElementById('tasks-completed');
            const tasksTotal = document.getElementById('tasks-total');
            const clearCompletedBtn = document.getElementById('clear-completed');
            const clearCompletedContainer = document.getElementById('clear-completed-container');
            const filterAllBtn = document.getElementById('filter-all');
            const filterActiveBtn = document.getElementById('filter-active');
            const filterCompletedBtn = document.getElementById('filter-completed');

            // State
            let tasks = [];
            let currentFilter = 'all';

            // Load tasks from localStorage
            function loadTasks() {
                const savedTasks = localStorage.getItem('tasks');
                if (savedTasks) {
                    tasks = JSON.parse(savedTasks);
                    renderTasks();
                }
                updateProgress();
            }

            // Save tasks to localStorage
            function saveTasks() {
                localStorage.setItem('tasks', JSON.stringify(tasks));
            }

            // Add new task
            function addTask() {
                const text = taskInput.value.trim();
                if (text) {
                    const newTask = {
                        id: Date.now(),
                        text,
                        completed: false,
                        createdAt: new Date().toISOString()
                    };
                    tasks.unshift(newTask);
                    saveTasks();
                    renderTasks();
                    taskInput.value = '';
                    updateProgress();
                    
                    // Hide empty message
                    emptyMessage.style.display = 'none';
                }
            }

            // Render tasks based on current filter
            function renderTasks() {
                taskList.innerHTML = '';
                
                let filteredTasks = [];
                switch (currentFilter) {
                    case 'active':
                        filteredTasks = tasks.filter(task => !task.completed);
                        break;
                    case 'completed':
                        filteredTasks = tasks.filter(task => task.completed);
                        break;
                    default:
                        filteredTasks = [...tasks];
                }

                if (filteredTasks.length === 0) {
                    if (currentFilter === 'all') {
                        emptyMessage.style.display = 'block';
                    } else {
                        emptyMessage.textContent = `No ${currentFilter} tasks`;
                        emptyMessage.style.display = 'block';
                    }
                } else {
                    emptyMessage.style.display = 'none';
                }

                filteredTasks.forEach(task => {
                    const taskElement = document.createElement('div');
                    taskElement.className = 'task-item bg-white rounded-lg shadow p-4 flex items-center cursor-pointer hover:shadow-md transition-all duration-200 fade-in';
                    taskElement.dataset.id = task.id;
                    
                    taskElement.innerHTML = `
                        <div class="checkbox-container flex-shrink-0 mr-4">
                            <div class="checkmark relative w-5 h-5 rounded-full border-2 ${task.completed ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300'} transition-all duration-200">
                                ${task.completed ? `
                                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="absolute inset-0 w-full h-full text-white">
                                        <path d="M5 13L9 17L19 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                ` : ''}
                            </div>
                        </div>
                        <div class="task-text flex-grow ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}">${task.text}</div>
                        <button class="delete-btn ml-2 text-gray-400 hover:text-red-500 transition-colors duration-200">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    `;
                    
                    taskList.appendChild(taskElement);
                });

                // Show/hide clear completed button
                const hasCompletedTasks = tasks.some(task => task.completed);
                clearCompletedContainer.style.display = hasCompletedTasks ? 'block' : 'none';
            }

            // Update progress bar and stats
            function updateProgress() {
                const completedCount = tasks.filter(task => task.completed).length;
                const totalCount = tasks.length;
                const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
                
                progressBar.style.width = `${percentage}%`;
                progressPercent.textContent = `${percentage}%`;
                tasksCompleted.textContent = `${completedCount} completed`;
                tasksTotal.textContent = `${totalCount} total`;
            }

            // Toggle task completion
            function toggleTaskCompletion(taskId) {
                const taskIndex = tasks.findIndex(task => task.id === taskId);
                if (taskIndex !== -1) {
                    tasks[taskIndex].completed = !tasks[taskIndex].completed;
                    saveTasks();
                    renderTasks();
                    updateProgress();
                }
            }

            // Delete task
            function deleteTask(taskId) {
                tasks = tasks.filter(task => task.id !== taskId);
                saveTasks();
                renderTasks();
                updateProgress();
                
                if (tasks.length === 0) {
                    emptyMessage.style.display = 'block';
                }
            }

            // Clear completed tasks
            function clearCompletedTasks() {
                tasks = tasks.filter(task => !task.completed);
                saveTasks();
                renderTasks();
                updateProgress();
            }

            // Event Listeners
            addTaskBtn.addEventListener('click', addTask);
            taskInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    addTask();
                }
            });

            // Delegate task list events
            taskList.addEventListener('click', function(e) {
                const taskElement = e.target.closest('.task-item');
                if (!taskElement) return;
                
                const taskId = parseInt(taskElement.dataset.id);
                
                if (e.target.closest('.delete-btn')) {
                    deleteTask(taskId);
                } else if (e.target.closest('.checkbox-container')) {
                    toggleTaskCompletion(taskId);
                } else {
                    // In a real app, this would trigger task editing
                }
            });

            clearCompletedBtn.addEventListener('click', clearCompletedTasks);

            // Filter buttons
            filterAllBtn.addEventListener('click', function() {
                currentFilter = 'all';
                updateFilterButtons();
                renderTasks();
            });

            filterActiveBtn.addEventListener('click', function() {
                currentFilter = 'active';
                updateFilterButtons();
                renderTasks();
            });

            filterCompletedBtn.addEventListener('click', function() {
                currentFilter = 'completed';
                updateFilterButtons();
                renderTasks();
            });

            function updateFilterButtons() {
                filterAllBtn.className = filterAllBtn.className.replace('bg-indigo-600 text-white', 'bg-white text-gray-700');
                filterActiveBtn.className = filterActiveBtn.className.replace('bg-indigo-600 text-white', 'bg-white text-gray-700');
                filterCompletedBtn.className = filterCompletedBtn.className.replace('bg-indigo-600 text-white', 'bg-white text-gray-700');

                switch (currentFilter) {
                    case 'all':
                        filterAllBtn.className = filterAllBtn.className.replace('bg-white text-gray-700', 'bg-indigo-600 text-white');
                        break;
                    case 'active':
                        filterActiveBtn.className = filterActiveBtn.className.replace('bg-white text-gray-700', 'bg-indigo-600 text-white');
                        break;
                    case 'completed':
                        filterCompletedBtn.className = filterCompletedBtn.className.replace('bg-white text-gray-700', 'bg-indigo-600 text-white');
                        break;
                }
            }

            // Initialize
            loadTasks();
            updateFilterButtons();
        });

        // Make it clear this is interactive
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(() => {
                const header = document.querySelector('header h1');
                header.classList.add('pulse');
            }, 1000);
        });