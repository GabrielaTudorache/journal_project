// Mobile Menu Toggle Functionality
document.addEventListener('DOMContentLoaded', function () {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const sidebar = document.querySelector('.journal-sidebar');
    const backdrop = document.querySelector('.sidebar-backdrop');

    if (!menuBtn || !sidebar) return;

    // Toggle sidebar on hamburger click
    menuBtn.addEventListener('click', function () {
        menuBtn.classList.toggle('active');
        sidebar.classList.toggle('open');
        if (backdrop) {
            backdrop.classList.toggle('visible');
        }
    });

    // Close sidebar when clicking backdrop
    if (backdrop) {
        backdrop.addEventListener('click', function () {
            menuBtn.classList.remove('active');
            sidebar.classList.remove('open');
            backdrop.classList.remove('visible');
        });
    }

    // Close sidebar when clicking a navigation link
    const navLinks = sidebar.querySelectorAll('a');
    navLinks.forEach(link => {
        link.addEventListener('click', function () {
            if (window.innerWidth <= 768) {
                menuBtn.classList.remove('active');
                sidebar.classList.remove('open');
                if (backdrop) {
                    backdrop.classList.remove('visible');
                }
            }
        });
    });

    // Close sidebar on window resize if going to desktop
    window.addEventListener('resize', function () {
        if (window.innerWidth > 768) {
            menuBtn.classList.remove('active');
            sidebar.classList.remove('open');
            if (backdrop) {
                backdrop.classList.remove('visible');
            }
        }
    });
});
