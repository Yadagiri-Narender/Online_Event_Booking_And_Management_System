document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("loginForm");
    const roleInput = document.getElementById("loginRole"); 
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const messageBox = document.createElement("div");
    messageBox.style.marginTop = '15px';
    form.appendChild(messageBox);

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        messageBox.style.color = "red";
        messageBox.textContent = "";

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const selectedRole = roleInput.value;

        if (!selectedRole) {
            messageBox.textContent = "⚠ Please select a login role.";
            return;
        }
        if (email === "" || password === "") {
            messageBox.textContent = "⚠ Please fill out all fields.";
            return;
        }

        // 🚨 Fetch URL uses PORT 4000 to avoid conflicts 🚨
        fetch('http://localhost:4000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
        .then(res => res.json())
        .then(data => {
            if (data.token) {
                if (data.role !== selectedRole) {
                    messageBox.textContent = "⚠ Access Denied. Your account role does not match the role selected (" + selectedRole.toUpperCase() + ").";
                    return;
                }

                localStorage.setItem('token', data.token);
                localStorage.setItem('user_role', data.role);
                localStorage.setItem('user_name', data.name || '');
                messageBox.style.color = "green";
                messageBox.textContent = "✅ Login Successful! Redirecting to " + data.role.toUpperCase() + " page...";
                
                setTimeout(() => {
                    if (data.role === 'admin') {
                        window.location.href = 'admin.html';
                    } else if (data.role === 'organizer') {
                        window.location.href = 'dashboard.html';
                    } else { 
                         window.location.href = 'home.html';
                    }
                }, 1000);
            } else {
                messageBox.textContent = "⚠ " + (data.error || "Login failed. Invalid credentials.");
            }
        })
        .catch(() => {
            messageBox.textContent = "❌ Network Error: Could not connect to the server.";
        });
    });
});
// public/js/login.js

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("loginForm");
    const roleInput = document.getElementById("loginRole"); 
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const messageBox = document.createElement("div");
    // ... (messageBox setup remains)

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        // ... (validation remains)

        const selectedRole = roleInput.value;

        // 🚨 Fetch URL uses PORT 4000 🚨
        fetch('http://localhost:4000/api/auth/login', { 
            method: 'POST',
            // ... (headers and body)
        })
        .then(res => res.json())
        .then(data => {
            if (data.token) {
                // --- CRITICAL ROLE CHECK ---
                if (data.role !== selectedRole) {
                    messageBox.textContent = "⚠ Access Denied. Your account role does not match the role selected (" + selectedRole.toUpperCase() + ").";
                    return;
                }
                // --- END ROLE CHECK ---

                localStorage.setItem('token', data.token);
                localStorage.setItem('user_role', data.role);
                // ... (success message setup)
                
                setTimeout(() => {
                    // --- FINAL REDIRECTION LOGIC ---
                    if (data.role === 'admin') {
                        window.location.href = 'admin.html';
                    } else if (data.role === 'organizer') {
                        window.location.href = 'dashboard.html';
                    } else { 
                         window.location.href = 'home.html';
                    }
                }, 1000);
            } else {
                messageBox.textContent = "⚠ " + (data.error || "Login failed. Invalid credentials.");
            }
        })
        .catch(() => {
            messageBox.textContent = "❌ Network Error: Could not connect to the server.";
        });
    });
});