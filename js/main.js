/**
 * Artspark Fairs - Unified Main JavaScript
 * Enhanced with robust mobile menu functionality and responsive fixes.
 */

const API_BASE_URL = 'https://artspark-api.onrender.com';

document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM loaded, initializing components...');

    // 1. Load Shared Components (Header/Footer)
    Promise.all([
        loadComponent('header', 'header.html'),
        loadComponent('footer', 'footer.html')
    ]).then(() => {
        console.log('All components loaded');
        setActiveNav();
        // Wait a tiny bit for DOM to settle after injection, then initialize mobile menu
        setTimeout(() => {
            initializeMobileMenu();
        }, 50);
    }).catch(error => {
        console.error('Error loading components:', error);
        // Even if components fail to load, try to initialize mobile menu with existing DOM
        setTimeout(() => {
            setActiveNav();
            initializeMobileMenu();
        }, 100);
    });

    // 2. Initialize Form Handlers (Contact Form)
    initFormHandlers();

    // 3. Test API connectivity
    testApiConnection();
});

/**
 * Loads HTML components into specified element IDs
 */
function loadComponent(elementId, filePath) {
    return fetch(filePath)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to load ${filePath}: ${response.status}`);
            }
            return response.text();
        })
        .then(data => {
            const element = document.getElementById(elementId);
            if (element) {
                element.innerHTML = data;
            }
        });
}

/**
 * Highlights the active link in the navigation bar
 */
function setActiveNav() {
    const currentPage = window.location.pathname.split("/").pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

/**
 * Enhanced Mobile Menu Logic
 * Handles toggling, closing on link click, and closing when clicking outside.
 */
function initializeMobileMenu() {
    console.log('Initializing mobile menu...');

    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');

    if (!mobileBtn || !navLinks) {
        console.warn("Mobile menu elements not found. Retrying in 100ms...");
        // Retry if elements don't exist yet
        setTimeout(initializeMobileMenu, 100);
        return;
    }

    console.log('Mobile menu elements found:', mobileBtn, navLinks);

    // Remove any existing event listeners to prevent duplicates
    const newMobileBtn = mobileBtn.cloneNode(true);
    mobileBtn.parentNode.replaceChild(newMobileBtn, mobileBtn);

    const newNavLinks = navLinks.cloneNode(true);
    navLinks.parentNode.replaceChild(newNavLinks, navLinks);

    // Get fresh references after cloning
    const freshMobileBtn = document.getElementById('mobileMenuBtn');
    const freshNavLinks = document.getElementById('navLinks');

    // Toggle menu visibility
    freshMobileBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        e.preventDefault();

        freshNavLinks.classList.toggle('active');

        // Toggle hamburger icon (bars) to "X" (times)
        const icon = this.querySelector('i');
        if (freshNavLinks.classList.contains('active')) {
            icon.className = 'fas fa-times';
            document.body.classList.add('menu-open');
        } else {
            icon.className = 'fas fa-bars';
            document.body.classList.remove('menu-open');
        }
    });

    // Close menu when clicking any link
    freshNavLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            freshNavLinks.classList.remove('active');
            freshMobileBtn.querySelector('i').className = 'fas fa-bars';
            document.body.classList.remove('menu-open');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (freshNavLinks.classList.contains('active')) {
            if (!freshNavLinks.contains(e.target) && !freshMobileBtn.contains(e.target)) {
                freshNavLinks.classList.remove('active');
                freshMobileBtn.querySelector('i').className = 'fas fa-bars';
                document.body.classList.remove('menu-open');
            }
        }
    });

    // Close menu with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && freshNavLinks.classList.contains('active')) {
            freshNavLinks.classList.remove('active');
            freshMobileBtn.querySelector('i').className = 'fas fa-bars';
            document.body.classList.remove('menu-open');
        }
    });

    console.log('Mobile menu initialized successfully');
}

/**
 * Basic Form Handler for contact form
 */
function initFormHandlers() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            // Your existing contact form logic would go here
            console.log("Contact form submitted");
        });
    }
}

/**
 * Verifies backend availability on load
 */
async function testApiConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/test`);
        if (response.ok) {
            console.log("✅ API Connection Successful");
            return true;
        } else {
            console.warn("⚠️ API server returned non-OK response");
            return false;
        }
    } catch (err) {
        console.warn("⚠️ Could not connect to API server.");
        return false;
    }
}

// Fallback: Also try to initialize mobile menu on window load
window.addEventListener('load', function () {
    // Check if mobile menu is already initialized
    const mobileBtn = document.getElementById('mobileMenuBtn');
    if (mobileBtn && !mobileBtn.hasAttribute('data-initialized')) {
        console.log('Window loaded, checking mobile menu...');
        setTimeout(initializeMobileMenu, 200);
    }
});