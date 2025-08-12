// Products Manager
class ProductsManager {
    constructor() {
        this.db = window.firebaseApp.db;
        this.products = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Add product button
        document.getElementById('add-product-btn').addEventListener('click', () => {
            this.showAddProductModal();
        });
    }

    async loadProducts() {
        try {
            const snapshot = await this.db.collection('products').orderBy('name').get();
            this.products = [];
            
            snapshot.forEach(doc => {
                this.products.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            this.renderProducts();
        } catch (error) {
            console.error('Error loading products:', error);
            this.showError('Error memuat produk');
        }
    }

    renderProducts() {
        const productsContainer = document.getElementById('products-list');
        
        if (this.products.length === 0) {
            productsContainer.innerHTML = `
                <div class="text-center text-gray-500 py-8">
                    <i class="fas fa-box text-4xl mb-4"></i>
                    <p>Belum ada produk. Tambahkan produk pertama Anda!</p>
                </div>
            `;
            return;
        }

        let productsHTML = `
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produk</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Harga</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stok</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
        `;

        this.products.forEach(product => {
            const isLowStock = product.stock <= (product.minStock || 5);
            const statusClass = isLowStock ? 'status-inactive' : 'status-active';
            const statusText = isLowStock ? 'Stok Menipis' : 'Tersedia';

            productsHTML += `
                <tr>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="flex items-center">
                            <div class="flex-shrink-0 h-10 w-10">
                                <div class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                    <i class="fas fa-box text-gray-600"></i>
                                </div>
                            </div>
                            <div class="ml-4">
                                <div class="text-sm font-medium text-gray-900">${product.name}</div>
                                <div class="text-sm text-gray-500">${product.sku || '-'}</div>
                            </div>
                        </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.category || '-'}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${this.formatCurrency(product.price)}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.stock}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="${statusClass}">${statusText}</span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button onclick="window.productsManager.editProduct('${product.id}')" class="text-indigo-600 hover:text-indigo-900 mr-3">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="window.productsManager.deleteProduct('${product.id}')" class="text-red-600 hover:text-red-900">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        productsHTML += `
                    </tbody>
                </table>
            </div>
        `;

        productsContainer.innerHTML = productsHTML;
    }

    showAddProductModal() {
        const modal = this.createProductModal();
        document.getElementById('modals-container').appendChild(modal);
    }

    showEditProductModal(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const modal = this.createProductModal(product);
        document.getElementById('modals-container').appendChild(modal);
    }

    createProductModal(product = null) {
        const isEdit = product !== null;
        const modalId = 'product-modal';

        const modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">
                        ${isEdit ? 'Edit Produk' : 'Tambah Produk Baru'}
                    </h3>
                    <form id="product-form">
                        <div class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">Nama Produk</label>
                                <input type="text" id="product-name" required
                                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                       value="${product?.name || ''}" placeholder="Masukkan nama produk">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">SKU</label>
                                <input type="text" id="product-sku"
                                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                       value="${product?.sku || ''}" placeholder="Kode produk (opsional)">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">Kategori</label>
                                <input type="text" id="product-category"
                                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                       value="${product?.category || ''}" placeholder="Kategori produk">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">Harga</label>
                                <input type="number" id="product-price" required min="0"
                                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                       value="${product?.price || ''}" placeholder="Harga produk">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">Stok</label>
                                <input type="number" id="product-stock" required min="0"
                                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                       value="${product?.stock || ''}" placeholder="Jumlah stok">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">Stok Minimum</label>
                                <input type="number" id="product-min-stock" min="0"
                                       class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                       value="${product?.minStock || 5}" placeholder="Batas minimum stok">
                            </div>
                        </div>
                        <div class="flex justify-end space-x-3 mt-6">
                            <button type="button" onclick="document.getElementById('${modalId}').remove()"
                                    class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                                Batal
                            </button>
                            <button type="submit"
                                    class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                                ${isEdit ? 'Update' : 'Simpan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Add form submit handler
        modal.querySelector('#product-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('product-name').value,
                sku: document.getElementById('product-sku').value,
                category: document.getElementById('product-category').value,
                price: parseFloat(document.getElementById('product-price').value),
                stock: parseInt(document.getElementById('product-stock').value),
                minStock: parseInt(document.getElementById('product-min-stock').value) || 5
            };

            try {
                if (isEdit) {
                    await this.updateProduct(product.id, formData);
                } else {
                    await this.addProduct(formData);
                }
                modal.remove();
            } catch (error) {
                console.error('Error saving product:', error);
                this.showError('Error menyimpan produk');
            }
        });

        return modal;
    }

    async addProduct(productData) {
        try {
            const docRef = await this.db.collection('products').add({
                ...productData,
                createdAt: new Date(),
                updatedAt: new Date()
            });

            this.showSuccess('Produk berhasil ditambahkan');
            await this.loadProducts();
            
            // Refresh dashboard stats
            if (window.dashboardManager) {
                await window.dashboardManager.refreshStats();
            }
        } catch (error) {
            console.error('Error adding product:', error);
            throw error;
        }
    }

    async updateProduct(productId, productData) {
        try {
            await this.db.collection('products').doc(productId).update({
                ...productData,
                updatedAt: new Date()
            });

            this.showSuccess('Produk berhasil diupdate');
            await this.loadProducts();
            
            // Refresh dashboard stats
            if (window.dashboardManager) {
                await window.dashboardManager.refreshStats();
            }
        } catch (error) {
            console.error('Error updating product:', error);
            throw error;
        }
    }

    async deleteProduct(productId) {
        if (!confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
            return;
        }

        try {
            await this.db.collection('products').doc(productId).delete();
            this.showSuccess('Produk berhasil dihapus');
            await this.loadProducts();
            
            // Refresh dashboard stats
            if (window.dashboardManager) {
                await window.dashboardManager.refreshStats();
            }
        } catch (error) {
            console.error('Error deleting product:', error);
            this.showError('Error menghapus produk');
        }
    }

    editProduct(productId) {
        this.showEditProductModal(productId);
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

// Initialize products manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.productsManager = new ProductsManager();
});
