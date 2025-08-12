// Transactions Manager
class TransactionsManager {
    constructor() {
        this.db = window.firebaseApp.db;
        this.transactions = [];
        this.cart = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // New transaction button
        document.getElementById('new-transaction-btn').addEventListener('click', () => {
            this.showNewTransactionModal();
        });
    }

    async loadTransactions() {
        try {
            const snapshot = await this.db.collection('transactions')
                .orderBy('timestamp', 'desc')
                .limit(50)
                .get();
            
            this.transactions = [];
            
            snapshot.forEach(doc => {
                this.transactions.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            this.renderTransactions();
        } catch (error) {
            console.error('Error loading transactions:', error);
            this.showError('Error memuat transaksi');
        }
    }

    renderTransactions() {
        const transactionsContainer = document.getElementById('transactions-list');
        
        if (this.transactions.length === 0) {
            transactionsContainer.innerHTML = `
                <div class="text-center text-gray-500 py-8">
                    <i class="fas fa-receipt text-4xl mb-4"></i>
                    <p>Belum ada transaksi</p>
                </div>
            `;
            return;
        }

        let transactionsHTML = `
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID Transaksi</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
        `;

        this.transactions.forEach(transaction => {
            const date = transaction.timestamp.toDate();
            const formattedDate = date.toLocaleDateString('id-ID');
            const formattedTime = date.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit'
            });

            transactionsHTML += `
                <tr>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #${transaction.id || 'N/A'}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>${formattedDate}</div>
                        <div class="text-xs text-gray-500">${formattedTime}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${transaction.items?.length || 0} item(s)
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        ${this.formatCurrency(transaction.total)}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button onclick="window.transactionsManager.viewTransaction('${transaction.id}')" class="text-blue-600 hover:text-blue-900 mr-3">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button onclick="window.transactionsManager.printReceipt('${transaction.id}')" class="text-green-600 hover:text-green-900">
                            <i class="fas fa-print"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        transactionsHTML += `
                    </tbody>
                </table>
            </div>
        `;

        transactionsContainer.innerHTML = transactionsHTML;
    }

    showNewTransactionModal() {
        const modal = this.createTransactionModal();
        document.getElementById('modals-container').appendChild(modal);
        this.loadProductsForTransaction();
    }

    createTransactionModal() {
        const modalId = 'transaction-modal';

        const modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-10 mx-auto p-5 border w-4/5 max-w-4xl shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Transaksi Baru</h3>
                    
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <!-- Products Selection -->
                        <div>
                            <h4 class="text-md font-medium text-gray-700 mb-3">Pilih Produk</h4>
                            <div class="border rounded-lg p-4 max-h-96 overflow-y-auto">
                                <div id="products-selection" class="space-y-2">
                                    <div class="text-center text-gray-500 py-4">
                                        <i class="fas fa-spinner fa-spin text-2xl mb-2"></i>
                                        <p>Memuat produk...</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Cart -->
                        <div>
                            <h4 class="text-md font-medium text-gray-700 mb-3">Keranjang</h4>
                            <div class="border rounded-lg p-4 max-h-96 overflow-y-auto">
                                <div id="cart-items" class="space-y-2">
                                    <div class="text-center text-gray-500 py-4">
                                        <i class="fas fa-shopping-cart text-2xl mb-2"></i>
                                        <p>Keranjang kosong</p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Total -->
                            <div class="mt-4 p-4 bg-gray-50 rounded-lg">
                                <div class="flex justify-between items-center text-lg font-medium">
                                    <span>Total:</span>
                                    <span id="cart-total">Rp 0</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="flex justify-end space-x-3 mt-6">
                        <button type="button" onclick="document.getElementById('${modalId}').remove()"
                                class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                            Batal
                        </button>
                        <button type="button" onclick="window.transactionsManager.processTransaction()"
                                class="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">
                            <i class="fas fa-credit-card mr-2"></i>
                            Proses Transaksi
                        </button>
                    </div>
                </div>
            </div>
        `;

        return modal;
    }

    async loadProductsForTransaction() {
        try {
            const snapshot = await this.db.collection('products')
                .where('stock', '>', 0)
                .orderBy('name')
                .get();

            const productsContainer = document.getElementById('products-selection');
            
            if (snapshot.empty) {
                productsContainer.innerHTML = `
                    <div class="text-center text-gray-500 py-4">
                        <i class="fas fa-box text-2xl mb-2"></i>
                        <p>Tidak ada produk tersedia</p>
                    </div>
                `;
                return;
            }

            let productsHTML = '';
            snapshot.forEach(doc => {
                const product = { id: doc.id, ...doc.data() };
                productsHTML += `
                    <div class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                        <div class="flex-1">
                            <div class="font-medium text-gray-900">${product.name}</div>
                            <div class="text-sm text-gray-500">Stok: ${product.stock} | ${this.formatCurrency(product.price)}</div>
                        </div>
                        <button onclick="window.transactionsManager.addToCart('${product.id}')"
                                class="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                `;
            });

            productsContainer.innerHTML = productsHTML;
        } catch (error) {
            console.error('Error loading products for transaction:', error);
            document.getElementById('products-selection').innerHTML = `
                <div class="text-center text-red-500 py-4">
                    <i class="fas fa-exclamation-triangle text-2xl mb-2"></i>
                    <p>Error memuat produk</p>
                </div>
            `;
        }
    }

    async addToCart(productId) {
        try {
            const productDoc = await this.db.collection('products').doc(productId).get();
            if (!productDoc.exists) return;

            const product = { id: productDoc.id, ...productDoc.data() };
            
            // Check if product already in cart
            const existingItem = this.cart.find(item => item.id === productId);
            
            if (existingItem) {
                if (existingItem.quantity < product.stock) {
                    existingItem.quantity++;
                } else {
                    this.showError('Stok tidak mencukupi');
                    return;
                }
            } else {
                this.cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    quantity: 1,
                    maxStock: product.stock
                });
            }

            this.renderCart();
        } catch (error) {
            console.error('Error adding to cart:', error);
            this.showError('Error menambahkan ke keranjang');
        }
    }

    renderCart() {
        const cartContainer = document.getElementById('cart-items');
        const cartTotalElement = document.getElementById('cart-total');

        if (this.cart.length === 0) {
            cartContainer.innerHTML = `
                <div class="text-center text-gray-500 py-4">
                    <i class="fas fa-shopping-cart text-2xl mb-2"></i>
                    <p>Keranjang kosong</p>
                </div>
            `;
            cartTotalElement.textContent = 'Rp 0';
            return;
        }

        let cartHTML = '';
        let total = 0;

        this.cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;

            cartHTML += `
                <div class="flex items-center justify-between p-3 border rounded-lg">
                    <div class="flex-1">
                        <div class="font-medium text-gray-900">${item.name}</div>
                        <div class="text-sm text-gray-500">${this.formatCurrency(item.price)} x ${item.quantity}</div>
                    </div>
                    <div class="flex items-center space-x-2">
                        <button onclick="window.transactionsManager.updateCartQuantity(${index}, -1)"
                                class="px-2 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="px-2">${item.quantity}</span>
                        <button onclick="window.transactionsManager.updateCartQuantity(${index}, 1)"
                                class="px-2 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300">
                            <i class="fas fa-plus"></i>
                        </button>
                        <button onclick="window.transactionsManager.removeFromCart(${index})"
                                class="px-2 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        cartContainer.innerHTML = cartHTML;
        cartTotalElement.textContent = this.formatCurrency(total);
    }

    updateCartQuantity(index, change) {
        const item = this.cart[index];
        const newQuantity = item.quantity + change;

        if (newQuantity <= 0) {
            this.removeFromCart(index);
            return;
        }

        if (newQuantity > item.maxStock) {
            this.showError('Stok tidak mencukupi');
            return;
        }

        item.quantity = newQuantity;
        this.renderCart();
    }

    removeFromCart(index) {
        this.cart.splice(index, 1);
        this.renderCart();
    }

    async processTransaction() {
        if (this.cart.length === 0) {
            this.showError('Keranjang kosong');
            return;
        }

        try {
            const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const transactionId = this.generateTransactionId();

            // Create transaction document
            const transactionData = {
                id: transactionId,
                items: this.cart.map(item => ({
                    productId: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    subtotal: item.price * item.quantity
                })),
                total: total,
                timestamp: new Date(),
                status: 'completed'
            };

            // Save transaction
            await this.db.collection('transactions').add(transactionData);

            // Update product stocks
            const batch = this.db.batch();
            for (const item of this.cart) {
                const productRef = this.db.collection('products').doc(item.id);
                const productDoc = await productRef.get();
                const currentStock = productDoc.data().stock;
                batch.update(productRef, { 
                    stock: currentStock - item.quantity,
                    updatedAt: new Date()
                });
            }
            await batch.commit();

            this.showSuccess('Transaksi berhasil diproses');
            
            // Clear cart and close modal
            this.cart = [];
            document.getElementById('transaction-modal').remove();
            
            // Refresh data
            await this.loadTransactions();
            if (window.dashboardManager) {
                await window.dashboardManager.refreshStats();
            }
            if (window.productsManager) {
                await window.productsManager.loadProducts();
            }

        } catch (error) {
            console.error('Error processing transaction:', error);
            this.showError('Error memproses transaksi');
        }
    }

    generateTransactionId() {
        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
        const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `TRX${dateStr}${timeStr}${random}`;
    }

    viewTransaction(transactionId) {
        const transaction = this.transactions.find(t => t.id === transactionId);
        if (!transaction) return;

        const modal = this.createTransactionDetailModal(transaction);
        document.getElementById('modals-container').appendChild(modal);
    }

    createTransactionDetailModal(transaction) {
        const modalId = 'transaction-detail-modal';
        const date = transaction.timestamp.toDate();

        const modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Detail Transaksi</h3>
                    
                    <div class="space-y-3">
                        <div>
                            <span class="text-sm font-medium text-gray-500">ID Transaksi:</span>
                            <p class="text-sm text-gray-900">#${transaction.id}</p>
                        </div>
                        <div>
                            <span class="text-sm font-medium text-gray-500">Tanggal:</span>
                            <p class="text-sm text-gray-900">${date.toLocaleString('id-ID')}</p>
                        </div>
                        <div>
                            <span class="text-sm font-medium text-gray-500">Items:</span>
                            <div class="mt-2 space-y-2">
                                ${transaction.items.map(item => `
                                    <div class="flex justify-between text-sm">
                                        <span>${item.name} x${item.quantity}</span>
                                        <span>${this.formatCurrency(item.subtotal)}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="border-t pt-3">
                            <div class="flex justify-between font-medium">
                                <span>Total:</span>
                                <span>${this.formatCurrency(transaction.total)}</span>
                            </div>
                        </div>
                    </div>

                    <div class="flex justify-end space-x-3 mt-6">
                        <button type="button" onclick="document.getElementById('${modalId}').remove()"
                                class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                            Tutup
                        </button>
                        <button type="button" onclick="window.transactionsManager.printReceipt('${transaction.id}')"
                                class="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">
                            <i class="fas fa-print mr-2"></i>
                            Print
                        </button>
                    </div>
                </div>
            </div>
        `;

        return modal;
    }

    printReceipt(transactionId) {
        const transaction = this.transactions.find(t => t.id === transactionId);
        if (!transaction) return;

        // Create a simple receipt format
        const receiptWindow = window.open('', '_blank');
        const date = transaction.timestamp.toDate();
        
        receiptWindow.document.write(`
            <html>
                <head>
                    <title>Receipt - ${transaction.id}</title>
                    <style>
                        body { font-family: monospace; font-size: 12px; margin: 20px; }
                        .header { text-align: center; margin-bottom: 20px; }
                        .line { border-bottom: 1px dashed #000; margin: 10px 0; }
                        .total { font-weight: bold; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h2>SATPOS</h2>
                        <p>Receipt</p>
                    </div>
                    
                    <p>Transaction ID: #${transaction.id}</p>
                    <p>Date: ${date.toLocaleString('id-ID')}</p>
                    
                    <div class="line"></div>
                    
                    ${transaction.items.map(item => `
                        <div style="display: flex; justify-content: space-between;">
                            <span>${item.name} x${item.quantity}</span>
                            <span>${this.formatCurrency(item.subtotal)}</span>
                        </div>
                    `).join('')}
                    
                    <div class="line"></div>
                    
                    <div class="total" style="display: flex; justify-content: space-between;">
                        <span>TOTAL:</span>
                        <span>${this.formatCurrency(transaction.total)}</span>
                    </div>
                    
                    <div class="line"></div>
                    
                    <p style="text-align: center; margin-top: 20px;">
                        Terima kasih atas kunjungan Anda!
                    </p>
                </body>
            </html>
        `);
        
        receiptWindow.document.close();
        receiptWindow.print();
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    showSuccess(message) {
        if (window.dashboardManager) {
            window.dashboardManager.showNotification(message, 'success');
        }
    }

    showError(message) {
        if (window.dashboardManager) {
            window.dashboardManager.showNotification(message, 'error');
        }
    }
}

// Initialize transactions manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.transactionsManager = new TransactionsManager();
});
