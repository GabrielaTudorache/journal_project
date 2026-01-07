// Pile of Stuff Page Functionality
// Manages expandable cards with items for each category using encrypted storage

document.addEventListener('DOMContentLoaded', async function() {
    // Storage key for encrypted storage
    const STORAGE_KEY = 'journal_pile_of_stuff';
    const CATEGORIES = ['ideation', 'learning', 'life-lesson', 'inspiration'];
    const cards = document.querySelectorAll('.pile-card');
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
        var initial = {};
        CATEGORIES.forEach(function(cat) {
            initial[cat] = [];
        });
        return initial;
    }

    // Save data to encrypted storage
    async function saveData(data) {
        await JournalAuth.saveData(STORAGE_KEY, data);
    }

    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substring(2);
    }

    function escapeHtml(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function createItemElement(item, category) {
        var div = document.createElement('div');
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

        var deleteBtn = div.querySelector('.delete-item-btn');
        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            deleteItem(category, item.id);
        });

        return div;
    }

    // Render items for a category
    async function renderCategoryItems(category) {
        const data = await loadData();
        const items = data[category] || [];

        var card = document.querySelector('.pile-card[data-category="' + category + '"]');
        var itemsContainer = card.querySelector('.card-items');
        var countBadge = card.querySelector('.card-count');

        itemsContainer.innerHTML = '';

        items.forEach(function(item) {
            itemsContainer.appendChild(createItemElement(item, category));
        });

        countBadge.textContent = items.length + ' item' + (items.length !== 1 ? 's' : '');
    }

    // Render all categories
    async function renderAll() {
        for (var i = 0; i < CATEGORIES.length; i++) {
            await renderCategoryItems(CATEGORIES[i]);
        }
    }

    // Add item to category
    async function addItem(category, text) {
        if (!text.trim()) return;

        const data = await loadData();
        if (!data[category]) data[category] = [];

        data[category].push({
            id: generateId(),
            text: text.trim(),
            createdAt: new Date().toISOString()
        });

        await saveData(data);
        await renderCategoryItems(category);
    }

    // Delete item from category
    async function deleteItem(category, itemId) {
        const data = await loadData();
        if (data[category]) {
            data[category] = data[category].filter(function(item) {
                return item.id !== itemId;
            });
            await saveData(data);
            await renderCategoryItems(category);
        }
    }

    function toggleCard(card) {
        var isExpanded = card.classList.contains('expanded');

        cards.forEach(function(c) {
            c.classList.remove('expanded');
        });

        if (!isExpanded) {
            card.classList.add('expanded');
            var input = card.querySelector('.item-input');
            if (input) {
                setTimeout(function() {
                    input.focus();
                }, 100);
            }
        }
    }

    cards.forEach(function(card) {
        var category = card.dataset.category;
        var input = card.querySelector('.item-input');
        var addBtn = card.querySelector('.add-item-btn');

        card.addEventListener('click', function(e) {
            var isFormElement = e.target.closest('.add-item-form') ||
                e.target.closest('.card-item') ||
                e.target.closest('.card-items');
            if (!isFormElement) {
                toggleCard(card);
            }
        });

        addBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            addItem(category, input.value);
            input.value = '';
            input.focus();
        });

        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.stopPropagation();
                addItem(category, input.value);
                input.value = '';
            }
        });

        input.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    });

    // Initial render
    await renderAll();
});
