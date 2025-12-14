// Bingo Year Page Functionality
// Manages 5x5 grid with clickable cells and editable goals list

document.addEventListener('DOMContentLoaded', () => {
    // Storage key for localStorage
    const STORAGE_KEY = 'journal_bingo_year';

    // Total cells
    const TOTAL_CELLS = 25;

    // DOM Elements
    const bingoCells = document.querySelectorAll('.bingo-cell');
    const goalsList = document.getElementById('goals-list');
    const markedCount = document.getElementById('marked-count');

    // Load data from localStorage
    function loadData() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
        // Initialize with empty goals and unmarked states
        const initial = {
            goals: {},      // { "1": "goal text", "2": "goal text", ... }
            marked: {}      // { "1": true, "2": false, ... }
        };
        for (let i = 1; i <= TOTAL_CELLS; i++) {
            initial.goals[i] = '';
            initial.marked[i] = false;
        }
        return initial;
    }

    // Save data to localStorage
    function saveData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    // Update progress count
    function updateProgress() {
        const data = loadData();
        const count = Object.values(data.marked).filter(Boolean).length;
        markedCount.textContent = count;
    }

    // Toggle cell marked state
    function toggleCell(cellNum) {
        const data = loadData();
        data.marked[cellNum] = !data.marked[cellNum];
        saveData(data);
        renderAll();
    }

    // Update goal text
    function updateGoal(cellNum, text) {
        const data = loadData();
        data.goals[cellNum] = text;
        saveData(data);
        // Update cell text display
        updateCellText(cellNum, text);
    }

    // Update cell text display in grid
    function updateCellText(cellNum, text) {
        const cell = document.querySelector(`.bingo-cell[data-cell="${cellNum}"]`);
        if (cell) {
            const cellText = cell.querySelector('.cell-text');
            cellText.textContent = text;
        }
    }

    // Render grid cells
    function renderGrid() {
        const data = loadData();

        bingoCells.forEach(cell => {
            const cellNum = cell.dataset.cell;
            const isMarked = data.marked[cellNum];
            const goalText = data.goals[cellNum] || '';

            // Update marked state
            cell.classList.toggle('marked', isMarked);

            // Update text
            const cellText = cell.querySelector('.cell-text');
            cellText.textContent = goalText;
        });
    }

    // Render goals list
    function renderGoalsList() {
        const data = loadData();
        goalsList.innerHTML = '';

        for (let i = 1; i <= TOTAL_CELLS; i++) {
            const goalItem = document.createElement('div');
            goalItem.className = `goal-item${data.marked[i] ? ' marked' : ''}`;
            goalItem.dataset.cell = i;

            goalItem.innerHTML = `
                <span class="goal-number">${i}</span>
                <input type="text" 
                       class="goal-input" 
                       placeholder="Enter goal ${i}..."
                       value="${escapeHtml(data.goals[i] || '')}"
                       data-cell="${i}">
            `;

            const input = goalItem.querySelector('.goal-input');

            // Save on input change
            input.addEventListener('input', (e) => {
                updateGoal(i, e.target.value);
            });

            // Save on blur as well
            input.addEventListener('blur', (e) => {
                updateGoal(i, e.target.value);
            });

            goalsList.appendChild(goalItem);
        }
    }

    // Escape HTML for safety
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Render all components
    function renderAll() {
        renderGrid();
        renderGoalsList();
        updateProgress();
    }

    // Set up cell click listeners
    bingoCells.forEach(cell => {
        cell.addEventListener('click', () => {
            const cellNum = cell.dataset.cell;
            toggleCell(cellNum);
        });
    });

    // Initial render
    renderAll();
});
