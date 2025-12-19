// Daily Journal Page Functionality
// Manages journal entries with localStorage persistence

document.addEventListener('DOMContentLoaded', function() {
    const STORAGE_KEY = 'journal_daily_entries';

    // DOM Elements
    const textarea = document.getElementById('journal-textarea');
    const saveBtn = document.getElementById('save-entry-btn');
    const entriesList = document.getElementById('entries-list');

    // Load entries from localStorage
    function loadEntries() {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    }

    // Save entries to localStorage
    function saveEntries(entries) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }

    // Format date for display
    function formatDate(isoString) {
        const date = new Date(isoString);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Render entries list
    function renderEntries() {
        const entries = loadEntries();

        if (entries.length === 0) {
            entriesList.innerHTML = '<p class="no-entries">No entries yet. Start writing!</p>';
            return;
        }

        entriesList.innerHTML = entries.map(function(entry) {
            return `
            <div class="entry-card" data-id="${entry.id}">
                <span class="entry-date">${formatDate(entry.createdAt)}</span>
                <p class="entry-text">${escapeHtml(entry.text)}</p>
                <button class="delete-entry-btn" data-id="${entry.id}">Delete</button>
            </div>
        `;
        }).join('');

        // Add delete handlers
        entriesList.querySelectorAll('.delete-entry-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                deleteEntry(btn.dataset.id);
            });
        });
    }

    // Save new entry
    function saveEntry() {
        const text = textarea.value.trim();
        if (!text) return;

        const entries = loadEntries();
        entries.unshift({
            id: Date.now().toString(),
            text: text,
            createdAt: new Date().toISOString()
        });

        saveEntries(entries);
        textarea.value = '';
        renderEntries();
    }

    function deleteEntry(id) {
        const entries = loadEntries().filter(function(entry) {
            return entry.id !== id;
        });
        saveEntries(entries);
        renderEntries();
    }

    // Event listeners
    saveBtn.addEventListener('click', saveEntry);

    textarea.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            saveEntry();
        }
    });

    // Initial render
    renderEntries();
});
