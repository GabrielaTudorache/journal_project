// Bingo Year Page Functionality
// Manages 5x5 grid with clickable cells and editable goals list using encrypted storage

document.addEventListener('DOMContentLoaded', async function() {
    // Storage key for encrypted storage
    const STORAGE_KEY = 'journal_bingo_year';

    // Total cells
    const TOTAL_CELLS = 25;

    // DOM Elements
    const bingoCells = document.querySelectorAll('.bingo-cell');
    const goalsList = document.getElementById('goals-list');
    const markedCount = document.getElementById('marked-count');
    const logoutBtn = document.getElementById('logout-btn');

    // Setup logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            JournalAuth.logout();
        });
    }

    // Load data from encrypted storage
    async function loadData() {
        const data = await JournalAuth.getData(STORAGE_KEY);
        if (data) {
            return data;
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

    // Save data to encrypted storage
    async function saveData(data) {
        await JournalAuth.saveData(STORAGE_KEY, data);
    }

    // Update progress count
    async function updateProgress() {
        const data = await loadData();
        const count = Object.values(data.marked).filter(Boolean).length;
        markedCount.textContent = count;
    }

    // Toggle cell marked state
    async function toggleCell(cellNum) {
        const data = await loadData();
        data.marked[cellNum] = !data.marked[cellNum];
        await saveData(data);
        await renderAll();
    }

    // Update goal text
    async function updateGoal(cellNum, text) {
        const data = await loadData();
        data.goals[cellNum] = text;
        await saveData(data);
        // Update cell text display
        updateCellText(cellNum, text);
    }

    // Update cell text display in grid
    function updateCellText(cellNum, text) {
        const cell = document.querySelector('.bingo-cell[data-cell="' + cellNum + '"]');
        if (cell) {
            const cellText = cell.querySelector('.cell-text');
            cellText.textContent = text;
        }
    }

    // Render grid cells
    async function renderGrid() {
        const data = await loadData();

        bingoCells.forEach(function(cell) {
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
    async function renderGoalsList() {
        const data = await loadData();
        goalsList.innerHTML = '';

        for (let i = 1; i <= TOTAL_CELLS; i++) {
            const goalItem = document.createElement('div');
            goalItem.className = 'goal-item' + (data.marked[i] ? ' marked' : '');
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

            input.addEventListener('input', function(e) {
                updateGoal(i, e.target.value);
            });

            input.addEventListener('blur', function(e) {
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
    async function renderAll() {
        await renderGrid();
        await renderGoalsList();
        await updateProgress();
    }

    // Set up cell click listeners
    bingoCells.forEach(function(cell) {
        cell.addEventListener('click', function() {
            toggleCell(cell.dataset.cell);
        });
    });

    // Initial render
    await renderAll();
});
