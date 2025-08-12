// Dashboard Manager
class DashboardManager {
    constructor() {
        this.db = window.firebaseApp.db;
        this.currentTab = 'overview';
        this.stats = {
            todaySales: 0,
            todayTransactions: 0,
            totalProducts: 0,
            lowStock: 0
        };
        this.init();
    }

    init() {
        this.setupTabSwitching();
        this.loadDashboardData();
        this.setupEventListeners();
    }

    setupTabSwitching() {
        const tabButtons = document.querySelectorAll('.tab-button');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabName = button.getAttribute('data-tab');
                this.switchTab(tabName);
            });
        });
    }

    switchTab(tabName) {
        // Update button states
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update content visibility
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.add('hidden');
        });
        document.getElementById(`${tabName}-tab`).classList.remove('hidden');

        this.currentTab = tabName;

        // Load tab-specific data
        this.loadTabData(tabName);
    }

    async loadTabData(tabName) {
        switch (tabName) {
            case 'overview':
                await this.loadOverviewData();
                break;
            case 'products':
                if (window.productsManager) {
                    await window.productsManager.loadProducts();
                }
                break;
            case 'transactions':
                if (window.transactionsManager) {
                    await window.transactionsManager.loadTransactions();
                }
                break;
            case 'reports':
                // Load reports data when implemented
                break;
        }
    }

    async loadDashboardData() {
        try {
            await Promise.all([
                this.loadStats(),
                this.loadRecentTransactions()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    async loadStats() {
        try {
            const today = new Date();
            const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

            // Load today's transactions
            const transactionsSnapshot = await this.db.collection('transactions')
                .where('timestamp', '>=', todayStart)
                .where('timestamp', '<', todayEnd)
                .get();

            let todaySales = 0;
            let todayTransactions = 0;

            transactionsSnapshot.forEach(doc => {
                const transaction = doc.data();
                todaySales += transaction.total || 0;
                todayTransactions++;
            });

            // Load total products
            const productsSnapshot = await this.db.collection('products').get();
            let totalProducts = 0;
            let lowStock = 0;

            productsSnapshot.forEach(doc => {
                const product = doc.data();
                totalProducts++;
                if (product.stock <= (product.minStock || 5)) {
                    lowStock++;
                }
            });

            // Update stats
            this.stats = {
                todaySales,
                todayTransactions,
                totalProducts,
                lowStock
            };

            this.updateStatsDisplay();

        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    updateStatsDisplay() {
        document.getElementById('today-sales').textContent = this.formatCurrency(this.stats.todaySales);
        document.getElementById('today-transactions').textContent = this.stats.todayTransactions;
        document.getElementById('total-products').textContent = this.stats.totalProducts;
        document.getElementById('low-stock').textContent = this.stats.lowStock;
    }

    async loadRecentTransactions() {
        try {
            const today = new Date();
            const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

            const snapshot = await this.db.collection('transactions')
                .where('timestamp', '>=', todayStart)
                .orderBy('timestamp', 'desc')
                .limit(5)
                .get();

            const recentTransactionsContainer = document.getElementById('recent-transactions');
            
            if (snapshot.empty) {
                recentTransactionsContainer.innerHTML = `
                    <div class="text-center text-gray-500 py-8">
                        <i class="fas fa-receipt text-4xl mb-4"></i>
                        <p>Belum ada transaksi hari ini</p>
                    </div>
                `;
                return;
            }

            let transactionsHTML = '';
            snapshot.forEach(doc => {
                const transaction = doc.data();
                const time = transaction.timestamp.toDate().toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit'
                });

                transactionsHTML += `
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div class="flex items-center">
                            <div class="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
                                <i class="fas fa-receipt text-white text-xs"></i>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-gray-900">#${transaction.id || doc.id}</p>
                                <p class="text-xs text-gray-500">${time}</p>
                            </div>
                        </div>
                        <div class="text-right">
                            <p class="text-sm font-medium text-gray-900">${this.formatCurrency(transaction.total)}</p>
                            <p class="text-xs text-gray-500">${transaction.items?.length || 0} item</p>
                        </div>
                    </div>
                `;
            });

            recentTransactionsContainer.innerHTML = transactionsHTML;

        } catch (error) {
            console.error('Error loading recent transactions:', error);
            document.getElementById('recent-transactions').innerHTML = `
                <div class="text-center text-red-500 py-8">
                    <i class="fas fa-exclamation-triangle text-4xl mb-4"></i>
                    <p>Error memuat transaksi terbaru</p>
                </div>
            `;
        }
    }

    async loadOverviewData() {
        await this.loadDashboardData();
    }

    setupEventListeners() {
        // Refresh data every 30 seconds when on overview tab
        setInterval(() => {
            if (this.currentTab === 'overview') {
                this.loadOverviewData();
            }
        }, 30000);
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-md shadow-lg z-50 ${
            type === 'success' ? 'bg-green-500 text-white' :
            type === 'error' ? 'bg-red-500 text-white' :
            'bg-blue-500 text-white'
        }`;
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${
                    type === 'success' ? 'fa-check-circle' :
                    type === 'error' ? 'fa-exclamation-circle' :
                    'fa-info-circle'
                } mr-2"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    async refreshStats() {
        await this.loadStats();
    }
}

// Initialize dashboard manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for auth to be ready
    setTimeout(() => {
        if (window.authManager && window.authManager.isLoggedIn()) {
            window.dashboardManager = new DashboardManager();
        }
    }, 1000);
});

// Export dashboard manager
window.DashboardManager = DashboardManager;
