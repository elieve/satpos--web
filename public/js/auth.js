// Authentication Module
class AuthManager {
    constructor() {
        this.auth = window.firebaseApp.auth;
        this.user = null;
        this.init();
    }

    init() {
        // Listen for auth state changes
        this.auth.onAuthStateChanged((user) => {
            this.user = user;
            this.handleAuthStateChange(user);
        });
    }

    handleAuthStateChange(user) {
        const loginScreen = document.getElementById('login-screen');
        const dashboard = document.getElementById('dashboard');
        const loadingScreen = document.getElementById('loading-screen');
        const userInfo = document.getElementById('user-info');

        // Hide loading screen
        loadingScreen.classList.add('hidden');

        if (user) {
            // User is signed in
            console.log('User logged in:', user.email);
            
            // Update UI
            loginScreen.classList.add('hidden');
            dashboard.classList.remove('hidden');
            userInfo.textContent = user.email;

            // Initialize dashboard
            setTimeout(() => {
                if (!window.dashboardManager) {
                    window.dashboardManager = new DashboardManager();
                }
            }, 500);
        } else {
            // User is signed out
            console.log('User logged out');
            
            // Update UI
            dashboard.classList.add('hidden');
            loginScreen.classList.remove('hidden');
            userInfo.textContent = '';
        }
    }

    async login(email, password) {
        try {
            const credential = await this.auth.signInWithEmailAndPassword(email, password);
            console.log('Login successful:', credential.user.email);
            return { success: true, user: credential.user };
        } catch (error) {
            console.error('Login error:', error);
            return { 
                success: false, 
                error: this.getErrorMessage(error.code) 
            };
        }
    }

    async logout() {
        try {
            await this.auth.signOut();
            console.log('Logout successful');
            return { success: true };
        } catch (error) {
            console.error('Logout error:', error);
            return { success: false, error: error.message };
        }
    }

    getErrorMessage(errorCode) {
        const errorMessages = {
            'auth/user-not-found': 'Email tidak ditemukan',
            'auth/wrong-password': 'Password salah',
            'auth/invalid-email': 'Format email tidak valid',
            'auth/user-disabled': 'Akun telah dinonaktifkan',
            'auth/too-many-requests': 'Terlalu banyak percobaan login. Coba lagi nanti.',
            'auth/network-request-failed': 'Koneksi internet bermasalah'
        };
        
        return errorMessages[errorCode] || 'Terjadi kesalahan saat login';
    }

    getCurrentUser() {
        return this.user;
    }

    isLoggedIn() {
        return this.user !== null;
    }
}

// Initialize auth manager
const authManager = new AuthManager();

// Login form handler
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');

    // Login form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        // Show loading
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Loading...';
        submitBtn.disabled = true;
        
        // Hide previous errors
        loginError.classList.add('hidden');
        
        // Attempt login
        const result = await authManager.login(email, password);
        
        if (!result.success) {
            // Show error
            loginError.textContent = result.error;
            loginError.classList.remove('hidden');
        }
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });

    // Logout button
    logoutBtn.addEventListener('click', async () => {
        const result = await authManager.logout();
        if (!result.success) {
            console.error('Logout failed:', result.error);
        }
    });
});

// Export auth manager
window.authManager = authManager;
