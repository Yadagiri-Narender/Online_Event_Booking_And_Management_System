document.addEventListener("DOMContentLoaded", function() {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('user_role');
    const userName = localStorage.getItem('user_name');
    const navLinks = document.querySelectorAll('.b nav a');
    const loginLink = Array.from(navLinks).find(a => a.href.includes('login.html'));
        const header = document.querySelector('.a');
    const searchInput = document.getElementById('inp');
    
    if (header && searchInput) {
        const userInfo = document.createElement('div');
        userInfo.className = 'user-info';
        
        if (token && userRole) {
            const displayName = userName || userRole.charAt(0).toUpperCase() + userRole.slice(1);
            userInfo.innerHTML = `
                <span class="role-badge ${userRole}">${userRole}</span>
                <span class="user-name">${displayName}</span>
            `;
        } else {
            userInfo.className = 'user-info guest';
            userInfo.innerHTML = `
                <span class="role-badge guest">Guest</span>
            `;
        }
        
        header.insertBefore(userInfo, searchInput);
    }
    
    window.logout = function() {
        localStorage.removeItem('token');
        localStorage.removeItem('user_role');
        localStorage.removeItem('user_name');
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