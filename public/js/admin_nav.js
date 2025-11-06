
document.addEventListener("DOMContentLoaded", function() {
    const role = localStorage.getItem('user_role');
    const nav = document.querySelector('.b nav');
    if (role === 'admin' && nav) {
        const adminLink = document.createElement('a');
        adminLink.href = 'admin.html';
        adminLink.textContent = 'Admin Panel';
        adminLink.classList.add('admin-panel-link');
                const loginLink = Array.from(nav.querySelectorAll('a')).find(a => a.href.includes('login.html') || a.textContent === 'Logout');

        if (!nav.querySelector('.admin-panel-link')) {
            if (loginLink) {
                nav.insertBefore(adminLink, loginLink);
            } else {
                nav.appendChild(adminLink);
            }
        }
        
        if (window.location.href.includes('admin.html')) {
             adminLink.classList.add('active-link');
        }
    }
});

document.addEventListener("DOMContentLoaded", function() {
    const token = localStorage.getItem('token');
    const navLinks = document.querySelectorAll('.b nav a');
    const loginLink = Array.from(navLinks).find(a => a.href.includes('login.html') || a.textContent === 'Logout' || a.textContent === 'Login');
    
    window.logout = function() {
        localStorage.removeItem('token');
        localStorage.removeItem('user_role');
        alert('You have been logged out.');
        window.location.href = 'home.html';
    };

    if (loginLink) {
        if (token) {
            loginLink.textContent = 'Logout';
            loginLink.href = '#'; 
            loginLink.onclick = window.logout;
            
        } else {
            loginLink.textContent = 'Login';
            loginLink.href = 'login.html';
            loginLink.onclick = null;
        }
    }
});