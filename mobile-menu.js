// Mobile Menu Toggle Functionality
document.addEventListener('DOMContentLoaded', function () {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const sidebar = document.querySelector('.journal-sidebar');
    const backdrop = document.querySelector('.sidebar-backdrop');

    if (!menuBtn || !sidebar) return;

    function closeSidebar() {
        menuBtn.classList.remove('active');
        sidebar.classList.remove('open');
        if (backdrop) {
            backdrop.classList.remove('visible');
        }
    }

    function toggleSidebar() {
        menuBtn.classList.toggle('active');
        sidebar.classList.toggle('open');
        if (backdrop) {
            backdrop.classList.toggle('visible');
        }
    }

    menuBtn.addEventListener('click', toggleSidebar);

    if (backdrop) {
        backdrop.addEventListener('click', closeSidebar);
    }

    sidebar.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
            if (window.innerWidth <= 768) {
                closeSidebar();
            }
        });
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth > 768) {
            closeSidebar();
        }
    });
});
