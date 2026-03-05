document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileMenu();
    initDigitalClock();
    updateAuthNav();
});

// Theme Management
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    // The user explicitly requested a white background.
    // Override any saved dark theme with light theme.
    let currentTheme = 'light';
    localStorage.setItem('railnova-theme', currentTheme);

    applyTheme(currentTheme);

    themeToggleBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(currentTheme);
        localStorage.setItem('railnova-theme', currentTheme);
    });
}

function applyTheme(theme) {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const icon = themeToggleBtn.querySelector('i');

    if (theme === 'dark') {
        document.body.classList.add('theme-dark');
        document.body.classList.remove('theme-light');
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        document.body.classList.remove('theme-dark');
        document.body.classList.add('theme-light');
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// Mobile Menu
function initMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu');
    const navMenu = document.querySelector('.nav-menu');
    const navbar = document.querySelector('.navbar');

    if (!menuToggle || !navMenu) return;

    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('is-active');
        navMenu.classList.toggle('is-active');
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!menuToggle.contains(e.target) && !navMenu.contains(e.target) && navMenu.classList.contains('is-active')) {
            menuToggle.classList.remove('is-active');
            navMenu.classList.remove('is-active');
        }
    });

    // Navbar Scrolled Effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Digital Clock
function initDigitalClock() {
    const clockEl = document.getElementById('digital-clock');
    if (!clockEl) return;

    function updateClock() {
        const now = new Date();
        const hrs = String(now.getHours()).padStart(2, '0');
        const mins = String(now.getMinutes()).padStart(2, '0');
        const secs = String(now.getSeconds()).padStart(2, '0');
        clockEl.textContent = `${hrs}:${mins}:${secs}`;
    }

    updateClock();
    setInterval(updateClock, 1000);
}

// Authentication State Global UI Updates
function updateAuthNav() {
    const authNavItem = document.getElementById('auth-nav-item');
    if (!authNavItem) return;

    const currentUser = JSON.parse(localStorage.getItem('railnova-current-user'));

    if (currentUser) {
        authNavItem.innerHTML = `
            <div class="user-dropdown">
                <button class="btn btn-outline btn-sm dropdown-toggle">
                    <i class="fa-solid fa-user"></i> ${currentUser.name.split(' ')[0]}
                </button>
                <div class="dropdown-menu glass-effect">
                    <a href="booking-history.html"><i class="fa-solid fa-ticket"></i> My Bookings</a>
                    ${currentUser.isAdmin ? '<a href="admin-dashboard.html"><i class="fa-solid fa-gauge"></i> Admin Panel</a>' : ''}
                    <a href="#" id="logout-btn"><i class="fa-solid fa-right-from-bracket"></i> Logout</a>
                </div>
            </div>
        `;

        document.getElementById('logout-btn')?.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('railnova-current-user');
            window.location.href = 'index.html';
        });
    } else {
        authNavItem.innerHTML = `<a href="login.html" class="btn btn-primary btn-sm">Login / Register</a>`;
    }
}

// Utils: Generate Random PNR
function generatePNR() {
    return 'RN' + Math.floor(10000000 + Math.random() * 90000000).toString();
}

// Utils: Add smooth scrolling to all links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if (this.getAttribute('href') !== '#') {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});
