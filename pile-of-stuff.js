// Pile of Stuff Page Functionality
// Manages expandable cards with items for each category

document.addEventListener('DOMContentLoaded', () => {
    // Storage key for localStorage
    const STORAGE_KEY = 'journal_pile_of_stuff';

    // Categories
    const CATEGORIES = ['ideation', 'learning', 'life-lesson', 'inspiration'];

    // DOM Elements
    const cards = document.querySelectorAll('.pile-card');

    // Load data from localStorage
    function loadData() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
        // Initialize with empty arrays for each category
        const initial = {};
        CATEGORIES.forEach(cat => initial[cat] = []);
        return initial;
    }

    // Save data to localStorage
    function saveData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    // Generate unique ID
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Create item element
    function createItemElement(item, category) {
        const div = document.createElement('div');
        div.className = 'card-item';
        div.dataset.id = item.id;

        div.innerHTML = `
            <span class="item-text">${escapeHtml(item.text)}</span>
            <button class="delete-item-btn" title="Delete">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        `;

        const deleteBtn = div.querySelector('.delete-item-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteItem(category, item.id);
        });

        return div;
    }

    // Render items for a category
    function renderCategoryItems(category) {
        const data = loadData();
        const items = data[category] || [];

        const card = document.querySelector(`.pile-card[data-category="${category}"]`);
        const itemsContainer = card.querySelector('.card-items');
        const countBadge = card.querySelector('.card-count');

        // Clear existing items
        itemsContainer.innerHTML = '';

        // Add items
        items.forEach(item => {
            itemsContainer.appendChild(createItemElement(item, category));
        });

        // Update count
        countBadge.textContent = `${items.length} item${items.length !== 1 ? 's' : ''}`;
    }

    // Render all categories
    function renderAll() {
        CATEGORIES.forEach(cat => renderCategoryItems(cat));
    }

    // Add item to category
    function addItem(category, text) {
        if (!text.trim()) return;

        const data = loadData();
        if (!data[category]) data[category] = [];

        data[category].push({
            id: generateId(),
            text: text.trim(),
            createdAt: new Date().toISOString()
        });

        saveData(data);
        renderCategoryItems(category);
    }

    // Delete item from category
    function deleteItem(category, itemId) {
        const data = loadData();
        if (data[category]) {
            data[category] = data[category].filter(item => item.id !== itemId);
            saveData(data);
            renderCategoryItems(category);
        }
    }

    // Toggle card expansion
    function toggleCard(card) {
        const isExpanded = card.classList.contains('expanded');

        // Close all other cards
        cards.forEach(c => c.classList.remove('expanded'));

        // Toggle this card
        if (!isExpanded) {
            card.classList.add('expanded');
            // Focus input when expanded
            const input = card.querySelector('.item-input');
            if (input) {
                setTimeout(() => input.focus(), 100);
            }
        }
    }

    // Set up event listeners for each card
    cards.forEach(card => {
        const category = card.dataset.category;
        const input = card.querySelector('.item-input');
        const addBtn = card.querySelector('.add-item-btn');

        // Card click to expand/collapse
        card.addEventListener('click', (e) => {
            // Don't toggle if clicking on input, button, or item
            if (e.target.closest('.add-item-form') ||
                e.target.closest('.card-item') ||
                e.target.closest('.card-items')) {
                return;
            }
            toggleCard(card);
        });

        // Add item on button click
        addBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            addItem(category, input.value);
            input.value = '';
            input.focus();
        });

        // Add item on Enter key
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.stopPropagation();
                addItem(category, input.value);
                input.value = '';
            }
        });

        // Prevent input clicks from toggling card
        input.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    });

    // Initial render
    renderAll();
});
