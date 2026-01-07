// Weekly Tasks Page Functionality
// Manages task creation, storage, display, and interactions with encrypted storage

document.addEventListener('DOMContentLoaded', async function() {
    // Storage key for encrypted storage
    const STORAGE_KEY = 'journal_weekly_tasks';
    const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    // DOM Elements
    var taskInput = document.getElementById('task-input');
    var daySelect = document.getElementById('day-select');
    var addTaskBtn = document.getElementById('add-task-btn');
    var completedCount = document.getElementById('completed-count');
    var totalCount = document.getElementById('total-count');
    var progressFill = document.getElementById('progress-fill');
    var viewToggles = document.querySelectorAll('.view-toggle');
    var viewContainers = document.querySelectorAll('.view-container');
    var logoutBtn = document.getElementById('logout-btn');

    // Setup logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            JournalAuth.logout();
        });
    }

    // Load tasks from encrypted storage
    async function loadTasks() {
        const tasks = await JournalAuth.getData(STORAGE_KEY);
        return tasks || [];
    }

    // Save tasks to encrypted storage
    async function saveTasks(tasks) {
        await JournalAuth.saveData(STORAGE_KEY, tasks);
    }

    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substring(2);
    }

    // Validates task text (min 3 chars, allows letters, numbers, spaces, basic punctuation)
    function validateTaskText(text) {
        var taskPattern = /^[a-zA-Z0-9ăâîșțĂÂÎȘȚ\s.,!?\-()]+$/;
        var minLengthPattern = /^.{3,}$/;

        if (!minLengthPattern.test(text)) {
            return { valid: false, message: 'Task must be at least 3 characters.' };
        }

        if (!taskPattern.test(text)) {
            return { valid: false, message: 'Task contains invalid characters.' };
        }

        return { valid: true, message: '' };
    }

    // Loads motivational quotes from JSON file via AJAX
    async function loadMotivationalQuote() {
        try {
            var response = await fetch('./data/quotes.json');
            if (!response.ok) {
                throw new Error('Failed to load JSON file');
            }
            var data = await response.json();
            displayRandomQuote(data.quotes);
        } catch (error) {
            console.log('Error loading JSON data:', error.message);
        }
    }

    function displayRandomQuote(quotes) {
        if (!quotes || quotes.length === 0) return;

        var randomIndex = Math.floor(Math.random() * quotes.length);
        var quote = quotes[randomIndex];

        var quoteContainer = document.getElementById('motivational-quote');
        if (!quoteContainer) {
            quoteContainer = document.createElement('div');
            quoteContainer.id = 'motivational-quote';
            quoteContainer.className = 'quote-container';

            var progressSection = document.querySelector('.progress-section');
            if (progressSection) {
                progressSection.parentNode.insertBefore(quoteContainer, progressSection.nextSibling);
            }
        }

        quoteContainer.innerHTML = `
            <blockquote class="quote-text">"${quote.text}"</blockquote>
            <cite class="quote-author">— ${quote.author}</cite>
        `;
    }

    // Logs computed styles for the progress bar
    function logProgressBarStyles() {
        var progressBar = document.getElementById('progress-fill');
        if (progressBar) {
            var computedStyles = window.getComputedStyle(progressBar);
            console.log('Computed styles for progress bar:');
            console.log('  - Width:', computedStyles.width);
            console.log('  - Background:', computedStyles.background);
            console.log('  - Border-radius:', computedStyles.borderRadius);
            console.log('  - Transition:', computedStyles.transition);
            return computedStyles;
        }
        return null;
    }

    function createTaskElement(task) {
        var div = document.createElement('div');
        div.className = 'task-item' + (task.completed ? ' completed' : '') + (task.priority ? ' priority' : '');
        div.dataset.id = task.id;

        div.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <p class="task-text">${escapeHtml(task.text)}</p>
                <div class="task-meta">
                    <span>${task.day}</span>
                </div>
            </div>
            <div class="task-controls">
                <button class="task-btn priority-btn" title="Toggle priority">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                </button>
                <button class="task-btn delete" title="Delete task">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        `;

        var checkbox = div.querySelector('.task-checkbox');
        checkbox.addEventListener('change', function() {
            toggleComplete(task.id);
        });

        var priorityBtn = div.querySelector('.priority-btn');
        priorityBtn.addEventListener('click', function() {
            togglePriority(task.id);
        });

        var deleteBtn = div.querySelector('.task-btn.delete');
        deleteBtn.addEventListener('click', function() {
            deleteTask(task.id);
        });

        return div;
    }

    function escapeHtml(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function renderColumnView(tasks) {
        DAYS.forEach(function(day) {
            var container = document.querySelector('.column-tasks[data-day="' + day + '"]');
            if (container) {
                container.innerHTML = '';
            }
        });

        tasks.forEach(function(task) {
            var container = document.querySelector('.column-tasks[data-day="' + task.day + '"]');
            if (container) {
                container.appendChild(createTaskElement(task));
            }
        });
    }

    function renderListView(tasks) {
        var listView = document.getElementById('list-view');
        listView.innerHTML = '';

        DAYS.forEach(function(day) {
            var dayTasks = tasks.filter(function(t) {
                return t.day === day;
            });

            var section = document.createElement('div');
            section.className = 'day-section';

            section.innerHTML = `
                <h3 class="day-section-header">${day}</h3>
                <div class="day-section-content" data-day="${day}"></div>
            `;

            var content = section.querySelector('.day-section-content');
            dayTasks.forEach(function(task) {
                content.appendChild(createTaskElement(task));
            });

            listView.appendChild(section);
        });
    }

    // Render all views
    async function renderTasks() {
        const tasks = await loadTasks();
        renderColumnView(tasks);
        renderListView(tasks);
        updateProgress(tasks);
    }

    function updateProgress(tasks) {
        var total = tasks.length;
        var completed = tasks.filter(function(t) {
            return t.completed;
        }).length;

        completedCount.textContent = completed;
        totalCount.textContent = total;

        var percentage = total > 0 ? (completed / total) * 100 : 0;
        progressFill.style.width = percentage + '%';
    }

    // Add new task
    async function addTask() {
        var text = taskInput.value.trim();
        var day = daySelect.value;

        if (!text) {
            taskInput.focus();
            return;
        }

        var validation = validateTaskText(text);
        if (!validation.valid) {
            showValidationError(validation.message);
            taskInput.focus();
            return;
        }

        if (!day) {
            daySelect.focus();
            return;
        }

        const tasks = await loadTasks();
        var newTask = {
            id: generateId(),
            text: text,
            day: day,
            completed: false,
            priority: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
        await saveTasks(tasks);
        await renderTasks();

        taskInput.value = '';
        daySelect.value = '';
        taskInput.focus();

        clearValidationError();
    }

    function showValidationError(message) {
        var errorEl = document.getElementById('validation-error');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.id = 'validation-error';
            errorEl.style.cssText = 'color: #8b4513; background: rgba(139, 69, 19, 0.1); padding: 8px 12px; border-radius: 4px; margin-top: 8px; font-size: 0.9rem;';
            var form = document.querySelector('.add-task-form');
            if (form) {
                form.parentNode.insertBefore(errorEl, form.nextSibling);
            }
        }
        errorEl.textContent = message;
    }

    function clearValidationError() {
        var errorEl = document.getElementById('validation-error');
        if (errorEl) {
            errorEl.remove();
        }
    }

    // Toggle task completion
    async function toggleComplete(id) {
        const tasks = await loadTasks();
        var task = tasks.find(function(t) {
            return t.id === id;
        });
        if (task) {
            task.completed = !task.completed;
            await saveTasks(tasks);
            await renderTasks();
        }
    }

    // Toggle task priority
    async function togglePriority(id) {
        const tasks = await loadTasks();
        var task = tasks.find(function(t) {
            return t.id === id;
        });
        if (task) {
            task.priority = !task.priority;
            await saveTasks(tasks);
            await renderTasks();
        }
    }

    // Delete task
    async function deleteTask(id) {
        const tasks = await loadTasks();
        var filteredTasks = tasks.filter(function(t) {
            return t.id !== id;
        });
        await saveTasks(filteredTasks);
        await renderTasks();
    }

    function switchView(viewType) {
        viewToggles.forEach(function(btn) {
            btn.classList.toggle('active', btn.dataset.view === viewType);
        });

        viewContainers.forEach(function(container) {
            container.classList.toggle('active', container.dataset.viewType === viewType);
        });
    }

    addTaskBtn.addEventListener('click', addTask);

    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    viewToggles.forEach(function(btn) {
        btn.addEventListener('click', function() {
            switchView(btn.dataset.view);
        });
    });

    // Initial render
    await renderTasks();

    loadMotivationalQuote();

    // Delay to ensure DOM is fully rendered before checking computed styles
    setTimeout(function() {
        logProgressBarStyles();
    }, 100);
});
