let menuOpen = false;
// Menu toggle functionality
function toggleMenu(event) {
    event.stopPropagation();
    const menu = document.getElementById('menuDropdown');
    const hamburger = document.querySelector('.hamburger');

    let overlay = document.querySelector('.menu-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'menu-overlay';
        document.body.appendChild(overlay);
        overlay.addEventListener('click', closeMenu);
    }

    if (menuOpen) {
        closeMenu();
    } else {
        menu.classList.add('show');
        hamburger.classList.add('active');
        overlay.classList.add('show');
        menuOpen = true;
    }
}

function closeMenu() {
    const menu = document.getElementById('menuDropdown');
    const hamburger = document.querySelector('.hamburger');
    const overlay = document.querySelector('.menu-overlay');

    if (menu) menu.classList.remove('show');
    if (hamburger) hamburger.classList.remove('active');
    if (overlay) overlay.classList.remove('show');
    menuOpen = false;
}

document.addEventListener('click', function (event) {
    const menu = document.getElementById('menuDropdown');
    const hamburger = document.querySelector('.hamburger');

    if (menuOpen && !menu.contains(event.target) && !hamburger.contains(event.target)) {
        closeMenu();
    }
});

document.addEventListener('keydown', function (event) {
    if (menuOpen && event.key === 'Escape') {
        closeMenu();
    }
});
