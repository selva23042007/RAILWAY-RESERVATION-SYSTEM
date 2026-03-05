document.addEventListener('DOMContentLoaded', () => {
    initAuthForms();
    seedInitialUsers();
});

function seedInitialUsers() {
    if (!localStorage.getItem('railnova-users')) {
        // Create an admin and a demo user
        const initialUsers = [
            {
                id: 'U' + Date.now(),
                name: 'Admin User',
                email: 'admin@railnova.com',
                phone: '9999999999',
                password: btoa('admin123'), // Base64 basic hash for simulation
                isAdmin: true
            },
            {
                id: 'U' + (Date.now() + 1),
                name: 'Demo Passenger',
                email: 'demo@railnova.com',
                phone: '8888888888',
                password: btoa('demo123'),
                isAdmin: false
            }
        ];
        localStorage.setItem('railnova-users', JSON.stringify(initialUsers));
    }
}

function initAuthForms() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);

        // Forgot password simulation
        const forgotPwd = document.getElementById('forgot-password');
        if (forgotPwd) {
            forgotPwd.addEventListener('click', (e) => {
                e.preventDefault();
                alert('A password reset link has been sent to your email (Simulation).');
            });
        }
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

function handleLogin(e) {
    e.preventDefault();

    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const errorMsg = document.getElementById('password-error');
    const emailGroup = emailInput.parentElement;
    const pwdGroup = passwordInput.parentElement;

    const users = JSON.parse(localStorage.getItem('railnova-users') || '[]');
    const user = users.find(u => u.email === emailInput.value && u.password === btoa(passwordInput.value));

    // Reset errors
    emailGroup.classList.remove('error');
    pwdGroup.classList.remove('error');

    if (user) {
        // Success
        localStorage.setItem('railnova-current-user', JSON.stringify({
            id: user.id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin
        }));

        // Add button loading animation
        const btn = e.target.querySelector('button');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Authenticating...';

        setTimeout(() => {
            if (user.isAdmin) {
                window.location.href = 'admin-dashboard.html';
            } else {
                window.location.href = 'index.html';
            }
        }, 1000); // Simulated delay
    } else {
        // Error
        emailGroup.classList.add('error');
        pwdGroup.classList.add('error');
    }
}

function handleRegister(e) {
    e.preventDefault();

    const nameInput = document.getElementById('reg-name');
    const emailInput = document.getElementById('reg-email');
    const phoneInput = document.getElementById('reg-phone');
    const passwordInput = document.getElementById('reg-password');
    const confirmInput = document.getElementById('reg-confirm-password');

    const emailGroup = emailInput.parentElement;
    const pwdGroup = confirmInput.parentElement;
    const emailError = document.getElementById('reg-email-error');
    const pwdError = document.getElementById('reg-password-error');

    // Reset errors
    emailGroup.classList.remove('error');
    pwdGroup.classList.remove('error');

    // Validation
    if (passwordInput.value !== confirmInput.value) {
        pwdGroup.classList.add('error');
        return;
    }

    const users = JSON.parse(localStorage.getItem('railnova-users') || '[]');

    if (users.find(u => u.email === emailInput.value)) {
        emailGroup.classList.add('error');
        return;
    }

    // Create user
    const newUser = {
        id: 'U' + Date.now(),
        name: nameInput.value,
        email: emailInput.value,
        phone: phoneInput.value,
        password: btoa(passwordInput.value),
        isAdmin: false
    };

    users.push(newUser);
    localStorage.setItem('railnova-users', JSON.stringify(users));

    // Login user immediately
    localStorage.setItem('railnova-current-user', JSON.stringify({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        isAdmin: false
    }));

    // Loading animation
    const btn = e.target.querySelector('button');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating Account...';

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}
