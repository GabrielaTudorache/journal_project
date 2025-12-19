// Pile of Stuff Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    const STORAGE_KEY = 'journal_pile_of_stuff';
    const CATEGORIES = ['ideation', 'learning', 'life-lesson', 'inspiration'];
    const cards = document.querySelectorAll('.pile-card');

    function loadData() {
        var stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
        var initial = {};
        CATEGORIES.forEach(function(cat) {
            initial[cat] = [];
        });
        return initial;
    }

    function saveData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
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

    function renderCategoryItems(category) {
        var data = loadData();
        var items = data[category] || [];

        var card = document.querySelector('.pile-card[data-category="' + category + '"]');
        var itemsContainer = card.querySelector('.card-items');
        var countBadge = card.querySelector('.card-count');

        itemsContainer.innerHTML = '';

        items.forEach(function(item) {
            itemsContainer.appendChild(createItemElement(item, category));
        });

        countBadge.textContent = items.length + ' item' + (items.length !== 1 ? 's' : '');
    }

    function renderAll() {
        CATEGORIES.forEach(function(cat) {
            renderCategoryItems(cat);
        });
    }

    function addItem(category, text) {
        if (!text.trim()) return;

        var data = loadData();
        if (!data[category]) data[category] = [];

        data[category].push({
            id: generateId(),
            text: text.trim(),
            createdAt: new Date().toISOString()
        });

        saveData(data);
        renderCategoryItems(category);
    }

    function deleteItem(category, itemId) {
        var data = loadData();
        if (data[category]) {
            data[category] = data[category].filter(function(item) {
                return item.id !== itemId;
            });
            saveData(data);
            renderCategoryItems(category);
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

    renderAll();
});
