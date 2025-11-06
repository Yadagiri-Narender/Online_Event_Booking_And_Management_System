document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("registerForm");
    const fullname = document.getElementById("fullname");
    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirm-password");
    const role = document.getElementById("role");
    
    const messageBox = document.createElement("div");
    messageBox.style.marginTop = '15px';
    form.appendChild(messageBox);

    form.addEventListener("submit", function (e) {
        e.preventDefault(); 
        messageBox.style.color = "red";
        messageBox.textContent = "";
        
        // --- Frontend Validation ---
        if (fullname.value.trim() === "" || email.value.trim() === "" ||
            password.value.trim() === "" || confirmPassword.value.trim() === "" || role.value === "") {
            messageBox.textContent = "⚠ All required fields are missing.";
            return;
        }
        if (password.value !== confirmPassword.value) {
            messageBox.textContent = "⚠ Passwords do not match.";
            return;
        }
        if (password.value.length < 6) {
             messageBox.textContent = "⚠ Password must be at least 6 characters.";
             return;
        }
        // --- End Validation ---

        fetch('http://localhost:4000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: fullname.value.trim(),
                email: email.value.trim(),
                password: password.value,
                role: role.value
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.message) {
                messageBox.style.color = "green";
                messageBox.textContent = "✅ Registration Successful! Redirecting to login...";
                form.reset();
                
                setTimeout(() => {
                    window.location.href = 'login.html'; 
                }, 1500);
            } else {
                messageBox.textContent = "⚠ " + (data.error || "Registration failed due to unknown server issue.");
            }
        })
        .catch(() => {
            messageBox.textContent = "❌ Network Error: Could not connect to the server.";
        });
    });
});