// Weekly Tasks Page Functionality
// Manages task creation, storage, display, and interactions

document.addEventListener('DOMContentLoaded', () => {
    // Storage key for localStorage
    const STORAGE_KEY = 'journal_weekly_tasks';

    // Days of the week
    const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    // DOM Elements
    const taskInput = document.getElementById('task-input');
    const daySelect = document.getElementById('day-select');
    const addTaskBtn = document.getElementById('add-task-btn');
    const completedCount = document.getElementById('completed-count');
    const totalCount = document.getElementById('total-count');
    const progressFill = document.getElementById('progress-fill');
    const viewToggles = document.querySelectorAll('.view-toggle');
    const viewContainers = document.querySelectorAll('.view-container');

    // Load tasks from localStorage
    function loadTasks() {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    }

    // Save tasks to localStorage
    function saveTasks(tasks) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    // Generate unique ID
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // CERINȚĂ: Validare cu expresii regulate
    // Validează textul sarcinii (minim 3 caractere, poate conține litere, cifre, spații și punctuație de bază)
    function validateTaskText(text) {
        // Regex: trebuie să aibă minim 3 caractere alfanumerice
        const taskPattern = /^[a-zA-Z0-9ăâîșțĂÂÎȘȚ\s.,!?\-()]+$/;
        const minLengthPattern = /^.{3,}$/;

        if (!minLengthPattern.test(text)) {
            return { valid: false, message: 'Sarcina trebuie să aibă minim 3 caractere.' };
        }

        if (!taskPattern.test(text)) {
            return { valid: false, message: 'Sarcina conține caractere invalide.' };
        }

        return { valid: true, message: '' };
    }

    // CERINȚĂ: Cereri AJAX cu fetch() pentru date JSON
    // Încarcă citate motivaționale din fișier JSON
    async function loadMotivationalQuote() {
        try {
            const response = await fetch('./data/quotes.json');
            if (!response.ok) {
                throw new Error('Nu s-a putut încărca fișierul JSON');
            }
            const data = await response.json();
            displayRandomQuote(data.quotes);
        } catch (error) {
            console.log('Eroare la încărcarea datelor JSON:', error.message);
        }
    }

    // Afișează un citat aleatoriu
    function displayRandomQuote(quotes) {
        if (!quotes || quotes.length === 0) return;

        const randomIndex = Math.floor(Math.random() * quotes.length);
        const quote = quotes[randomIndex];

        // Creează elementul pentru citat dacă nu există
        let quoteContainer = document.getElementById('motivational-quote');
        if (!quoteContainer) {
            quoteContainer = document.createElement('div');
            quoteContainer.id = 'motivational-quote';
            quoteContainer.className = 'quote-container';

            // Inserează după secțiunea de progres
            const progressSection = document.querySelector('.progress-section');
            if (progressSection) {
                progressSection.parentNode.insertBefore(quoteContainer, progressSection.nextSibling);
            }
        }

        quoteContainer.innerHTML = `
            <blockquote class="quote-text">"${quote.text}"</blockquote>
            <cite class="quote-author">— ${quote.author}</cite>
        `;
    }

    // CERINȚĂ: Utilizare getComputedStyle
    // Obține stilurile calculate pentru bara de progres
    function logProgressBarStyles() {
        const progressBar = document.getElementById('progress-fill');
        if (progressBar) {
            const computedStyles = window.getComputedStyle(progressBar);
            console.log('Stiluri calculate pentru bara de progres:');
            console.log('  - Width:', computedStyles.width);
            console.log('  - Background:', computedStyles.background);
            console.log('  - Border-radius:', computedStyles.borderRadius);
            console.log('  - Transition:', computedStyles.transition);
            return computedStyles;
        }
        return null;
    }

    // Create task item HTML
    function createTaskElement(task) {
        const div = document.createElement('div');
        div.className = `task-item${task.completed ? ' completed' : ''}${task.priority ? ' priority' : ''}`;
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

        // Event listeners
        const checkbox = div.querySelector('.task-checkbox');
        checkbox.addEventListener('change', () => toggleComplete(task.id));

        const priorityBtn = div.querySelector('.priority-btn');
        priorityBtn.addEventListener('click', () => togglePriority(task.id));

        const deleteBtn = div.querySelector('.task-btn.delete');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        return div;
    }

    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Render tasks in Column View
    function renderColumnView(tasks) {
        // Clear all day columns
        DAYS.forEach(day => {
            const container = document.querySelector(`.column-tasks[data-day="${day}"]`);
            if (container) {
                container.innerHTML = '';
            }
        });

        // Add tasks to their respective day columns
        tasks.forEach(task => {
            const container = document.querySelector(`.column-tasks[data-day="${task.day}"]`);
            if (container) {
                container.appendChild(createTaskElement(task));
            }
        });
    }

    // Render tasks in List View
    function renderListView(tasks) {
        const listView = document.getElementById('list-view');
        listView.innerHTML = '';

        DAYS.forEach(day => {
            const dayTasks = tasks.filter(t => t.day === day);

            const section = document.createElement('div');
            section.className = 'day-section';

            section.innerHTML = `
                <h3 class="day-section-header">${day}</h3>
                <div class="day-section-content" data-day="${day}"></div>
            `;

            const content = section.querySelector('.day-section-content');
            dayTasks.forEach(task => {
                content.appendChild(createTaskElement(task));
            });

            listView.appendChild(section);
        });
    }

    // Render all views
    function renderTasks() {
        const tasks = loadTasks();
        renderColumnView(tasks);
        renderListView(tasks);
        updateProgress(tasks);
    }

    // Update progress bar and counts
    function updateProgress(tasks) {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;

        completedCount.textContent = completed;
        totalCount.textContent = total;

        const percentage = total > 0 ? (completed / total) * 100 : 0;
        progressFill.style.width = `${percentage}%`;
    }

    // Add new task
    function addTask() {
        const text = taskInput.value.trim();
        const day = daySelect.value;

        if (!text) {
            taskInput.focus();
            return;
        }

        // CERINȚĂ: Validare cu expresii regulate
        const validation = validateTaskText(text);
        if (!validation.valid) {
            // Afișează mesaj de eroare
            showValidationError(validation.message);
            taskInput.focus();
            return;
        }

        if (!day) {
            daySelect.focus();
            return;
        }

        const tasks = loadTasks();
        const newTask = {
            id: generateId(),
            text: text,
            day: day,
            completed: false,
            priority: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
        saveTasks(tasks);
        renderTasks();

        // Clear form
        taskInput.value = '';
        daySelect.value = '';
        taskInput.focus();

        // Curăță mesajul de eroare dacă există
        clearValidationError();
    }

    // Afișează eroare de validare
    function showValidationError(message) {
        let errorEl = document.getElementById('validation-error');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.id = 'validation-error';
            errorEl.style.cssText = 'color: #8b4513; background: rgba(139, 69, 19, 0.1); padding: 8px 12px; border-radius: 4px; margin-top: 8px; font-size: 0.9rem;';
            const form = document.querySelector('.add-task-form');
            if (form) {
                form.parentNode.insertBefore(errorEl, form.nextSibling);
            }
        }
        errorEl.textContent = message;
    }

    // Curăță eroarea de validare
    function clearValidationError() {
        const errorEl = document.getElementById('validation-error');
        if (errorEl) {
            errorEl.remove();
        }
    }

    // Toggle task completion
    function toggleComplete(id) {
        const tasks = loadTasks();
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks(tasks);
            renderTasks();
        }
    }

    // Toggle task priority
    function togglePriority(id) {
        const tasks = loadTasks();
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.priority = !task.priority;
            saveTasks(tasks);
            renderTasks();
        }
    }

    // Delete task
    function deleteTask(id) {
        const tasks = loadTasks();
        const filteredTasks = tasks.filter(t => t.id !== id);
        saveTasks(filteredTasks);
        renderTasks();
    }

    // Switch between views
    function switchView(viewType) {
        viewToggles.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === viewType);
        });

        viewContainers.forEach(container => {
            container.classList.toggle('active', container.dataset.viewType === viewType);
        });
    }

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    viewToggles.forEach(btn => {
        btn.addEventListener('click', () => {
            switchView(btn.dataset.view);
        });
    });

    // Initial render
    renderTasks();

    // CERINȚĂ: Apel fetch() pentru date JSON la inițializare
    loadMotivationalQuote();

    // CERINȚĂ: Demonstrație getComputedStyle la inițializare
    setTimeout(() => {
        logProgressBarStyles();
    }, 100);
});
