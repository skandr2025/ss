// Dashboard JavaScript - Complete Admin Panel
class Dashboard {
    constructor() {
        this.currentSection = 'dashboard';
        this.currentOrderFilter = 'all';
        this.currentCustomerFilter = 'all';
        this.selectedOrderID = null;
        this.editingProductID = null;
        this.editingStoreID = null;
        this.editingCategoryID = null;
        this.editingDeliveryID = null;
        
        // Data
        this.orders = [];
        this.products = [];
        this.customers = [];
        this.stores = [];
        this.categories = [];
        this.deliveryAreas = [];
        
        // API URL
        this.apiURL = window.GOOGLE_APPS_SCRIPT_CONFIG?.SCRIPT_URL;
        
        this.init();
    }

    init() {
        console.log('🚀 تهيئة لوحة التحكم...');
        this.setupEventListeners();
        this.loadAllData();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const section = item.dataset.section;
                this.showSection(section);
            });
        });

        // Mobile menu
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                document.getElementById('sidebar').classList.toggle('show');
            });
        }
    }

    async loadAllData() {
        this.showLoading(true);
        
        try {
            console.log('📥 تحميل جميع البيانات...');
            
            // Load all data in parallel
            const [ordersData, productsData, customersData, storesData, categoriesData, deliveryData] = await Promise.all([
                this.fetchData('getOrders'),
                this.fetchData('getProducts'),
                this.fetchData('getCustomers'),
                this.fetchData('getStores'),
                this.fetchData('getCategories'),
                this.fetchData('getDeliveryAreas')
            ]);
            
            this.orders = ordersData || [];
            this.products = productsData || [];
            this.customers = customersData || [];
            this.stores = storesData || [];
            this.categories = categoriesData || [];
            this.deliveryAreas = deliveryData || [];
            
            console.log('✅ تم تحميل البيانات:', {
                orders: this.orders.length,
                products: this.products.length,
                customers: this.customers.length,
                stores: this.stores.length,
                categories: this.categories.length,
                deliveryAreas: this.deliveryAreas.length
            });
            
            this.updateDashboard();
            
        } catch (error) {
            console.error('❌ خطأ في تحميل البيانات:', error);
            this.showAlert('فشل في تحميل البيانات من الخادم', 'error');
        } finally {
            this.showLoading(false);
        }
    }
    async fetchData(action, params = {}) {
        try {
            const url = new URL(this.apiURL);
            url.searchParams.append('action', action);
            
            Object.keys(params).forEach(key => {
                url.searchParams.append(key, params[key]);
            });
            
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error(`خطأ في جلب ${action}:`, error);
            return [];
        }
    }

    async postData(action, data) {
        try {
            const response = await fetch(this.apiURL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ action, ...data })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error(`خطأ في إرسال ${action}:`, error);
            throw error;
        }
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Remove active from nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected section
        document.getElementById(sectionName).classList.add('active');
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Update page title
        const titles = {
            dashboard: 'الرئيسية',
            orders: 'الطلبات',
            products: 'المنتجات',
            categories: 'المجموعات',
            customers: 'العملاء',
            stores: 'المحلات',
            delivery: 'خدمة التوصيل',
            reports: 'التقارير'
        };
        document.getElementById('pageTitle').textContent = titles[sectionName];

        this.currentSection = sectionName;
        this.renderCurrentSection();
    }

    renderCurrentSection() {
        switch(this.currentSection) {
            case 'dashboard':
                this.updateStats();
                break;
            case 'orders':
                this.renderOrders();
                break;
            case 'products':
                this.renderProducts();
                break;
            case 'categories':
                this.renderCategories();
                break;
            case 'customers':
                this.renderCustomers();
                break;
            case 'stores':
                this.renderStores();
                break;
            case 'delivery':
                this.renderDeliveryAreas();
                break;
            case 'reports':
                this.renderReports();
                break;
        }
    }

    updateDashboard() {
        this.updateStats();
        this.renderCurrentSection();
    }

    updateStats() {
        // Basic stats
        document.getElementById('totalOrders').textContent = this.orders.length;
        document.getElementById('totalProducts').textContent = this.products.length;
        document.getElementById('totalCustomers').textContent = this.customers.length;
        
        // Revenue calculation
        const totalRevenue = this.orders.reduce((sum, order) => sum + (parseFloat(order.total) || 0), 0);
        document.getElementById('totalRevenue').textContent = totalRevenue.toFixed(2) + ' ج.م';
        
        // Update order status counts
        this.updateOrderStatusCounts();
    }
    updateOrderStatusCounts() {
        const counts = {
            all: this.orders.length,
            'جديد': 0,
            'تحضير': 0,
            'تأكيد': 0,
            'توصيل': 0,
            'إلغاء': 0
        };

        this.orders.forEach(order => {
            const status = order.status || 'جديد';
            if (counts.hasOwnProperty(status)) {
                counts[status]++;
            }
        });

        // Update UI
        document.getElementById('allOrdersCount').textContent = counts.all;
        document.getElementById('newOrdersCount').textContent = counts['جديد'];
        document.getElementById('preparingOrdersCount').textContent = counts['تحضير'];
        document.getElementById('confirmedOrdersCount').textContent = counts['تأكيد'];
        document.getElementById('deliveredOrdersCount').textContent = counts['توصيل'];
        document.getElementById('cancelledOrdersCount').textContent = counts['إلغاء'];
    }

    // Orders Management
    renderOrders() {
        const tbody = document.getElementById('ordersTable');
        tbody.innerHTML = '';

        let filteredOrders = this.currentOrderFilter === 'all' 
            ? this.orders 
            : this.orders.filter(order => order.status === this.currentOrderFilter);

        // Apply search filter
        const searchQuery = document.getElementById('orderSearch')?.value?.toLowerCase() || '';
        if (searchQuery) {
            filteredOrders = filteredOrders.filter(order => 
                (order.name || '').toLowerCase().includes(searchQuery) ||
                (order.phone || '').includes(searchQuery)
            );
        }

        if (filteredOrders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">لا توجد طلبات</td></tr>';
            return;
        }

        filteredOrders.forEach(order => {
            const row = document.createElement('tr');
            const statusClass = this.getStatusClass(order.status);
            const actions = this.getOrderActions(order);
            
            row.innerHTML = `
                <td>#${order.orderID}</td>
                <td>${order.name || 'غير محدد'}</td>
                <td>${this.formatPhoneNumber(order.phone)}</td>
                <td>${order.area || 'غير محدد'}</td>
                <td>${parseFloat(order.total || 0).toFixed(2)} ج.م</td>
                <td><span class="status ${statusClass}">${order.status || 'جديد'}</span></td>
                <td>${this.formatDate(order.date)}</td>
                <td>${actions}</td>
            `;
            tbody.appendChild(row);
        });
    }

    getStatusClass(status) {
        const statusClasses = {
            'جديد': 'new',
            'تحضير': 'preparing',
            'تأكيد': 'confirmed',
            'توصيل': 'delivered',
            'إلغاء': 'cancelled'
        };
        return statusClasses[status] || 'new';
    }

    getOrderActions(order) {
        const nextActions = {
            'جديد': { text: 'تحضير', status: 'تحضير', class: 'btn-warning' },
            'تحضير': { text: 'تأكيد', status: 'تأكيد', class: 'btn-success' },
            'تأكيد': { text: 'توصيل', status: 'توصيل', class: 'btn-info' }
        };

        let actions = `<button class="btn btn-sm btn-primary" onclick="dashboard.viewOrderDetails(${order.orderID})">عرض</button>`;
        
        const nextAction = nextActions[order.status];
        if (nextAction) {
            actions += ` <button class="btn btn-sm ${nextAction.class}" onclick="dashboard.quickStatusChange(${order.orderID}, '${nextAction.status}')">${nextAction.text}</button>`;
        }
        
        if (order.status !== 'إلغاء' && order.status !== 'توصيل') {
            actions += ` <button class="btn btn-sm btn-danger" onclick="dashboard.quickStatusChange(${order.orderID}, 'إلغاء')">إلغاء</button>`;
        }

        return actions;
    }

    formatDate(dateString) {
        if (!dateString) return 'غير محدد';
        try {
            return new Date(dateString).toLocaleDateString('ar-EG');
        } catch {
            return 'غير محدد';
        }
    }
    async viewOrderDetails(orderID) {
        const order = this.orders.find(o => o.orderID == orderID);
        if (!order) {
            this.showAlert('لم يتم العثور على الطلب', 'error');
            return;
        }

        this.selectedOrderID = orderID;

        // Fill modal with order details
        document.getElementById('modalOrderID').textContent = orderID;
        document.getElementById('modalCustomerName').textContent = order.name || 'غير محدد';
        document.getElementById('modalCustomerPhone').textContent = this.formatPhoneNumber(order.phone);
        document.getElementById('modalCustomerAddress').textContent = order.address || 'غير محدد';
        document.getElementById('modalCustomerArea').textContent = order.area || 'غير محدد';

        // Parse and display products
        let products = [];
        try {
            products = typeof order.products === 'string' ? JSON.parse(order.products) : order.products || [];
        } catch (e) {
            console.error('خطأ في تحليل المنتجات:', e);
        }

        const productsContainer = document.getElementById('modalOrderProducts');
        if (products.length > 0) {
            productsContainer.innerHTML = products.map(product => `
                <div class="product-item">
                    <span>${product.name || 'منتج غير محدد'}</span>
                    <span>${product.quantity || 1} × ${product.price || 0} ج.م</span>
                    <span>${(product.quantity || 1) * (product.price || 0)} ج.م</span>
                </div>
            `).join('');
        } else {
            productsContainer.innerHTML = '<p>لا توجد منتجات</p>';
        }

        // Fill totals
        document.getElementById('modalProductsTotal').textContent = order.productsTotal || 0;
        document.getElementById('modalServiceTotal').textContent = order.service || 0;
        document.getElementById('modalOrderTotal').textContent = order.total || 0;

        // Set current status
        document.getElementById('modalOrderStatus').value = order.status || 'جديد';

        // Show modal
        document.getElementById('orderModal').style.display = 'flex';
    }

    async quickStatusChange(orderID, newStatus) {
        try {
            const result = await this.postData('updateOrderStatus', {
                orderID: orderID,
                status: newStatus
            });

            if (result.success) {
                // Update local data
                const orderIndex = this.orders.findIndex(o => o.orderID == orderID);
                if (orderIndex !== -1) {
                    this.orders[orderIndex].status = newStatus;
                }

                this.updateDashboard();
                this.showAlert(`تم تحديث حالة الطلب إلى: ${newStatus}`, 'success');
            } else {
                throw new Error('فشل في تحديث الحالة');
            }
        } catch (error) {
            console.error('خطأ في تحديث حالة الطلب:', error);
            this.showAlert('فشل في تحديث حالة الطلب', 'error');
        }
    }

    async updateOrderStatus() {
        if (!this.selectedOrderID) return;

        const newStatus = document.getElementById('modalOrderStatus').value;
        await this.quickStatusChange(this.selectedOrderID, newStatus);
        this.closeOrderModal();
    }

    printOrder() {
        if (!this.selectedOrderID) return;

        const order = this.orders.find(o => o.orderID == this.selectedOrderID);
        if (!order) return;

        // Create print window
        const printWindow = window.open('', '_blank', 'width=300,height=600');
        
        let products = [];
        try {
            products = typeof order.products === 'string' ? JSON.parse(order.products) : order.products || [];
        } catch (e) {
            products = [];
        }

        const productsHTML = products.map(product => `
            <div class="receipt-item">
                <span>${product.name || 'منتج'}</span>
                <span>${product.quantity || 1} × ${product.price || 0}</span>
                <span>${(product.quantity || 1) * (product.price || 0)} ج.م</span>
            </div>
        `).join('');

        const receiptHTML = `
            <!DOCTYPE html>
            <html dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>طباعة الطلب #${order.orderID}</title>
                <style>
                    body { font-family: 'Courier New', monospace; font-size: 12px; width: 80mm; margin: 0; padding: 10px; }
                    .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
                    .receipt-item { display: flex; justify-content: space-between; margin-bottom: 5px; }
                    .total { border-top: 1px dashed #000; padding-top: 10px; margin-top: 10px; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2>اسكندر للكبدة الاسكندراني</h2>
                    <div>طلب رقم: #${order.orderID}</div>
                    <div>${this.formatDate(order.date)}</div>
                </div>
                
                <div><strong>العميل:</strong> ${order.name || 'غير محدد'}</div>
                <div><strong>الهاتف:</strong> ${order.phone || 'غير محدد'}</div>
                <div><strong>العنوان:</strong> ${order.address || 'غير محدد'}</div>
                <div><strong>المنطقة:</strong> ${order.area || 'غير محدد'}</div>
                <br>
                
                ${productsHTML}
                
                <div class="total">
                    <div class="receipt-item">
                        <span>المنتجات:</span>
                        <span>${order.productsTotal || 0} ج.م</span>
                    </div>
                    <div class="receipt-item">
                        <span>الخدمة:</span>
                        <span>${order.service || 0} ج.م</span>
                    </div>
                    <div class="receipt-item">
                        <span>الإجمالي:</span>
                        <span>${order.total || 0} ج.م</span>
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 20px;">
                    <div>شكراً لتعاملكم معنا</div>
                </div>
            </body>
            </html>
        `;

        printWindow.document.write(receiptHTML);
        printWindow.document.close();
        printWindow.onload = function() {
            printWindow.print();
            printWindow.close();
        };
    }
    // Products Management
    renderProducts() {
        const tbody = document.getElementById('productsTable');
        tbody.innerHTML = '';

        if (this.products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد منتجات</td></tr>';
            return;
        }

        this.products.forEach(product => {
            const row = document.createElement('tr');
            const images = this.parseImages(product.images);
            const imageHTML = images.length > 0 ? `<img src="${images[0]}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">` : 'لا توجد صورة';
            
            // Calculate discounted price
            const originalPrice = parseFloat(product.price || 0);
            const discount = parseFloat(product.discount || 0);
            const discountedPrice = originalPrice - (originalPrice * discount / 100);
            
            let priceHTML = `${originalPrice.toFixed(2)} ج.م`;
            if (discount > 0) {
                priceHTML = `
                    <span style="text-decoration: line-through; color: #999; font-size: 12px;">${originalPrice.toFixed(2)} ج.م</span><br>
                    <span style="color: #28a745; font-weight: bold;">${discountedPrice.toFixed(2)} ج.م</span>
                    <span style="background: #dc3545; color: white; padding: 2px 5px; border-radius: 3px; font-size: 10px; margin-right: 5px;">-${discount}%</span>
                `;
            }
            
            row.innerHTML = `
                <td>${imageHTML}</td>
                <td>${product.name || 'غير محدد'}</td>
                <td>${priceHTML}</td>
                <td>${product.category || 'غير محدد'}</td>
                <td><span class="status ${product.visible ? 'active' : 'inactive'}">${product.visible ? 'ظاهر' : 'مخفي'}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="dashboard.editProduct(${product.id})">تعديل</button>
                    <button class="btn btn-sm ${product.visible ? 'btn-warning' : 'btn-success'}" onclick="dashboard.toggleProductVisibility(${product.id})">
                        ${product.visible ? 'إخفاء' : 'إظهار'}
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="dashboard.deleteProduct(${product.id})">حذف</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    parseImages(imagesData) {
        try {
            if (typeof imagesData === 'string') {
                return JSON.parse(imagesData);
            }
            return Array.isArray(imagesData) ? imagesData : [];
        } catch (e) {
            return [];
        }
    }

    openProductModal(productId = null) {
        this.editingProductID = productId;
        
        if (productId) {
            const product = this.products.find(p => p.id == productId);
            if (product) {
                document.getElementById('productModalTitle').textContent = 'تعديل منتج';
                document.getElementById('productName').value = product.name || '';
                document.getElementById('productPrice').value = product.price || '';
                document.getElementById('productDiscount').value = product.discount || 0;
                document.getElementById('productCategory').value = product.category || '';
                document.getElementById('productDesc').value = product.desc || '';
                document.getElementById('productVisible').checked = product.visible || false;
            }
        } else {
            document.getElementById('productModalTitle').textContent = 'إضافة منتج';
            document.getElementById('productForm').reset();
            document.getElementById('productVisible').checked = true;
        }

        document.getElementById('productModal').style.display = 'flex';
    }

    async saveProduct() {
        const productData = {
            name: document.getElementById('productName').value,
            price: parseFloat(document.getElementById('productPrice').value),
            discount: parseFloat(document.getElementById('productDiscount').value) || 0,
            category: document.getElementById('productCategory').value,
            desc: document.getElementById('productDesc').value,
            visible: document.getElementById('productVisible').checked,
            images: [] // TODO: Handle image upload
        };

        if (!productData.name || !productData.price || !productData.category) {
            this.showAlert('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        if (productData.discount < 0 || productData.discount > 100) {
            this.showAlert('الخصم يجب أن يكون بين 0 و 100%', 'error');
            return;
        }

        try {
            let result;
            if (this.editingProductID) {
                productData.id = this.editingProductID;
                result = await this.postData('updateProduct', productData);
                
                // Update local data
                const index = this.products.findIndex(p => p.id == this.editingProductID);
                if (index !== -1) {
                    this.products[index] = { ...this.products[index], ...productData };
                }
            } else {
                result = await this.postData('addProduct', productData);
                
                // Add to local data
                productData.id = result.id || Date.now();
                this.products.push(productData);
            }

            if (result.success) {
                this.closeProductModal();
                this.renderProducts();
                this.updateStats();
                this.showAlert('تم حفظ المنتج بنجاح', 'success');
            } else {
                throw new Error('فشل في حفظ المنتج');
            }
        } catch (error) {
            console.error('خطأ في حفظ المنتج:', error);
            this.showAlert('فشل في حفظ المنتج', 'error');
        }
    }

    editProduct(productId) {
        this.openProductModal(productId);
    }

    async toggleProductVisibility(productId) {
        try {
            const result = await this.postData('toggleProductVisibility', { id: productId });
            
            if (result.success) {
                // Update local data
                const product = this.products.find(p => p.id == productId);
                if (product) {
                    product.visible = !product.visible;
                }
                
                this.renderProducts();
                this.showAlert('تم تحديث حالة المنتج', 'success');
            } else {
                throw new Error('فشل في تحديث حالة المنتج');
            }
        } catch (error) {
            console.error('خطأ في تحديث حالة المنتج:', error);
            this.showAlert('فشل في تحديث حالة المنتج', 'error');
        }
    }

    async deleteProduct(productId) {
        if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;

        try {
            const result = await this.postData('deleteProduct', { id: productId });
            
            if (result.success) {
                // Remove from local data
                this.products = this.products.filter(p => p.id != productId);
                
                this.renderProducts();
                this.updateStats();
                this.showAlert('تم حذف المنتج بنجاح', 'success');
            } else {
                throw new Error('فشل في حذف المنتج');
            }
        } catch (error) {
            console.error('خطأ في حذف المنتج:', error);
            this.showAlert('فشل في حذف المنتج', 'error');
        }
    }
    // Customers Management
    renderCustomers() {
        const tbody = document.getElementById('customersTable');
        tbody.innerHTML = '';

        let filteredCustomers = this.currentCustomerFilter === 'all' 
            ? this.customers 
            : this.customers.filter(customer => customer.type === this.currentCustomerFilter);

        // Apply search filter
        const searchQuery = document.getElementById('customerSearch')?.value?.toLowerCase() || '';
        if (searchQuery) {
            filteredCustomers = filteredCustomers.filter(customer => 
                (customer.name || '').toLowerCase().includes(searchQuery) ||
                (customer.phone || '').includes(searchQuery)
            );
        }

        if (filteredCustomers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد عملاء</td></tr>';
            return;
        }

        filteredCustomers.forEach(customer => {
            const row = document.createElement('tr');
            const typeClass = this.getCustomerTypeClass(customer.type);
            
            row.innerHTML = `
                <td>${customer.name || 'غير محدد'}</td>
                <td>${this.formatPhoneNumber(customer.phone)}</td>
                <td>${customer.ordersCount || 0}</td>
                <td>${parseFloat(customer.totalSpent || 0).toFixed(2)} ج.م</td>
                <td><span class="customer-type ${typeClass}">${customer.type || 'عادي'}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="dashboard.viewCustomerOrders('${customer.phone}')">الطلبات</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    getCustomerTypeClass(type) {
        const typeClasses = {
            'جديد': 'new',
            'عادي': 'normal',
            'VIP': 'vip'
        };
        return typeClasses[type] || 'normal';
    }

    // Enhanced VIP system - customers with 10+ orders become VIP
    updateCustomerType(customer) {
        if (customer.ordersCount >= 10) {
            customer.type = 'VIP';
        } else if (customer.ordersCount === 1) {
            customer.type = 'جديد';
        } else {
            customer.type = 'عادي';
        }
        return customer;
    }

    viewCustomerOrders(phone) {
        const customerOrders = this.orders.filter(order => order.phone === phone);
        
        if (customerOrders.length === 0) {
            this.showAlert('لا توجد طلبات لهذا العميل', 'info');
            return;
        }

        // Switch to orders section and filter by customer
        this.showSection('orders');
        document.getElementById('orderSearch').value = phone;
        this.renderOrders();
    }

    // Stores Management
    renderStores() {
        const tbody = document.getElementById('storesTable');
        tbody.innerHTML = '';

        if (this.stores.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد محلات</td></tr>';
            return;
        }

        this.stores.forEach(store => {
            const row = document.createElement('tr');
            const imageHTML = store.image ? `<img src="${store.image}" alt="${store.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">` : 'لا توجد صورة';
            
            row.innerHTML = `
                <td>${imageHTML}</td>
                <td>${store.name || 'غير محدد'}</td>
                <td>${store.phone || 'غير محدد'}</td>
                <td>${store.address || 'غير محدد'}</td>
                <td><span class="status ${store.visible ? 'active' : 'inactive'}">${store.visible ? 'ظاهر' : 'مخفي'}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="dashboard.editStore(${store.id})">تعديل</button>
                    <button class="btn btn-sm btn-danger" onclick="dashboard.deleteStore(${store.id})">حذف</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    openStoreModal(storeId = null) {
        this.editingStoreID = storeId;
        
        if (storeId) {
            const store = this.stores.find(s => s.id == storeId);
            if (store) {
                document.getElementById('storeModalTitle').textContent = 'تعديل محل';
                document.getElementById('storeName').value = store.name || '';
                document.getElementById('storePhone').value = store.phone || '';
                document.getElementById('storeAddress').value = store.address || '';
                document.getElementById('storeVisible').checked = store.visible || false;
            }
        } else {
            document.getElementById('storeModalTitle').textContent = 'إضافة محل';
            document.getElementById('storeForm').reset();
            document.getElementById('storeVisible').checked = true;
        }

        document.getElementById('storeModal').style.display = 'flex';
    }

    async saveStore() {
        const storeData = {
            name: document.getElementById('storeName').value,
            phone: document.getElementById('storePhone').value,
            address: document.getElementById('storeAddress').value,
            visible: document.getElementById('storeVisible').checked,
            image: '' // TODO: Handle image upload
        };

        if (!storeData.name || !storeData.phone || !storeData.address) {
            this.showAlert('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        try {
            let result;
            if (this.editingStoreID) {
                storeData.id = this.editingStoreID;
                result = await this.postData('updateStore', storeData);
                
                // Update local data
                const index = this.stores.findIndex(s => s.id == this.editingStoreID);
                if (index !== -1) {
                    this.stores[index] = { ...this.stores[index], ...storeData };
                }
            } else {
                result = await this.postData('addStore', storeData);
                
                // Add to local data
                storeData.id = result.id || Date.now();
                this.stores.push(storeData);
            }

            if (result.success) {
                this.closeStoreModal();
                this.renderStores();
                this.showAlert('تم حفظ المحل بنجاح', 'success');
            } else {
                throw new Error('فشل في حفظ المحل');
            }
        } catch (error) {
            console.error('خطأ في حفظ المحل:', error);
            this.showAlert('فشل في حفظ المحل', 'error');
        }
    }

    editStore(storeId) {
        this.openStoreModal(storeId);
    }

    async deleteStore(storeId) {
        if (!confirm('هل أنت متأكد من حذف هذا المحل؟')) return;

        try {
            const result = await this.postData('deleteStore', { id: storeId });
            
            if (result.success) {
                // Remove from local data
                this.stores = this.stores.filter(s => s.id != storeId);
                
                this.renderStores();
                this.showAlert('تم حذف المحل بنجاح', 'success');
            } else {
                throw new Error('فشل في حذف المحل');
            }
        } catch (error) {
            console.error('خطأ في حذف المحل:', error);
            this.showAlert('فشل في حذف المحل', 'error');
        }
    }

    // Delivery Areas Management
    renderDeliveryAreas() {
        const tbody = document.getElementById('deliveryTable');
        tbody.innerHTML = '';

        if (this.deliveryAreas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">لا توجد مناطق توصيل</td></tr>';
            return;
        }

        this.deliveryAreas.forEach(area => {
            const row = document.createElement('tr');
            
            row.innerHTML = `
                <td>${area.name || 'غير محدد'}</td>
                <td>${parseFloat(area.fee || 0).toFixed(2)} ج.م</td>
                <td>${area.desc || 'لا يوجد وصف'}</td>
                <td><span class="status ${area.active ? 'active' : 'inactive'}">${area.active ? 'متاح' : 'غير متاح'}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="dashboard.editDeliveryArea(${area.id})">تعديل</button>
                    <button class="btn btn-sm ${area.active ? 'btn-warning' : 'btn-success'}" onclick="dashboard.toggleDeliveryArea(${area.id})">
                        ${area.active ? 'إيقاف' : 'تفعيل'}
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="dashboard.deleteDeliveryArea(${area.id})">حذف</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    openDeliveryModal(deliveryId = null) {
        this.editingDeliveryID = deliveryId;
        
        if (deliveryId) {
            const area = this.deliveryAreas.find(d => d.id == deliveryId);
            if (area) {
                document.getElementById('deliveryModalTitle').textContent = 'تعديل منطقة توصيل';
                document.getElementById('deliveryName').value = area.name || '';
                document.getElementById('deliveryFee').value = area.fee || '';
                document.getElementById('deliveryDesc').value = area.desc || '';
                document.getElementById('deliveryActive').checked = area.active || false;
            }
        } else {
            document.getElementById('deliveryModalTitle').textContent = 'إضافة منطقة توصيل';
            document.getElementById('deliveryForm').reset();
            document.getElementById('deliveryActive').checked = true;
        }

        document.getElementById('deliveryModal').style.display = 'flex';
    }

    async saveDeliveryArea() {
        const deliveryData = {
            name: document.getElementById('deliveryName').value,
            fee: parseFloat(document.getElementById('deliveryFee').value),
            desc: document.getElementById('deliveryDesc').value,
            active: document.getElementById('deliveryActive').checked
        };

        if (!deliveryData.name || deliveryData.fee < 0) {
            this.showAlert('يرجى ملء جميع الحقول المطلوبة بشكل صحيح', 'error');
            return;
        }

        try {
            let result;
            if (this.editingDeliveryID) {
                deliveryData.id = this.editingDeliveryID;
                result = await this.postData('updateDeliveryArea', deliveryData);
                
                // Update local data
                const index = this.deliveryAreas.findIndex(d => d.id == this.editingDeliveryID);
                if (index !== -1) {
                    this.deliveryAreas[index] = { ...this.deliveryAreas[index], ...deliveryData };
                }
            } else {
                result = await this.postData('addDeliveryArea', deliveryData);
                
                // Add to local data
                deliveryData.id = result.id || Date.now();
                this.deliveryAreas.push(deliveryData);
            }

            if (result.success) {
                this.closeDeliveryModal();
                this.renderDeliveryAreas();
                this.showAlert('تم حفظ منطقة التوصيل بنجاح', 'success');
            } else {
                throw new Error('فشل في حفظ منطقة التوصيل');
            }
        } catch (error) {
            console.error('خطأ في حفظ منطقة التوصيل:', error);
            this.showAlert('فشل في حفظ منطقة التوصيل', 'error');
        }
    }

    editDeliveryArea(deliveryId) {
        this.openDeliveryModal(deliveryId);
    }

    async toggleDeliveryArea(deliveryId) {
        try {
            const result = await this.postData('toggleDeliveryArea', { id: deliveryId });
            
            if (result.success) {
                // Update local data
                const area = this.deliveryAreas.find(d => d.id == deliveryId);
                if (area) {
                    area.active = !area.active;
                }
                
                this.renderDeliveryAreas();
                this.showAlert('تم تحديث حالة منطقة التوصيل', 'success');
            } else {
                throw new Error('فشل في تحديث حالة منطقة التوصيل');
            }
        } catch (error) {
            console.error('خطأ في تحديث حالة منطقة التوصيل:', error);
            this.showAlert('فشل في تحديث حالة منطقة التوصيل', 'error');
        }
    }

    async deleteDeliveryArea(deliveryId) {
        if (!confirm('هل أنت متأكد من حذف هذه المنطقة؟')) return;

        try {
            const result = await this.postData('deleteDeliveryArea', { id: deliveryId });
            
            if (result.success) {
                // Remove from local data
                this.deliveryAreas = this.deliveryAreas.filter(d => d.id != deliveryId);
                
                this.renderDeliveryAreas();
                this.showAlert('تم حذف منطقة التوصيل بنجاح', 'success');
            } else {
                throw new Error('فشل في حذف منطقة التوصيل');
            }
        } catch (error) {
            console.error('خطأ في حذف منطقة التوصيل:', error);
            this.showAlert('فشل في حذف منطقة التوصيل', 'error');
        }
    }

    closeDeliveryModal() {
        document.getElementById('deliveryModal').style.display = 'none';
        document.getElementById('deliveryForm').reset();
        this.editingDeliveryID = null;
    }

    // Categories Management
    renderCategories() {
        const tbody = document.getElementById('categoriesTable');
        tbody.innerHTML = '';

        if (this.categories.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">لا توجد مجموعات</td></tr>';
            return;
        }

        this.categories.forEach(category => {
            const row = document.createElement('tr');
            const productCount = this.products.filter(p => p.category === category.slug).length;
            
            row.innerHTML = `
                <td>${category.name || 'غير محدد'}</td>
                <td><code>${category.slug || 'غير محدد'}</code></td>
                <td>${category.desc || 'لا يوجد وصف'}</td>
                <td><span class="badge">${productCount}</span></td>
                <td><span class="status ${category.visible ? 'active' : 'inactive'}">${category.visible ? 'ظاهر' : 'مخفي'}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="dashboard.editCategory(${category.id})">تعديل</button>
                    <button class="btn btn-sm ${category.visible ? 'btn-warning' : 'btn-success'}" onclick="dashboard.toggleCategoryVisibility(${category.id})">
                        ${category.visible ? 'إخفاء' : 'إظهار'}
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="dashboard.deleteCategory(${category.id})">حذف</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    openCategoryModal(categoryId = null) {
        this.editingCategoryID = categoryId;
        
        if (categoryId) {
            const category = this.categories.find(c => c.id == categoryId);
            if (category) {
                document.getElementById('categoryModalTitle').textContent = 'تعديل مجموعة';
                document.getElementById('categoryName').value = category.name || '';
                document.getElementById('categorySlug').value = category.slug || '';
                document.getElementById('categoryDesc').value = category.desc || '';
                document.getElementById('categoryVisible').checked = category.visible || false;
            }
        } else {
            document.getElementById('categoryModalTitle').textContent = 'إضافة مجموعة';
            document.getElementById('categoryForm').reset();
            document.getElementById('categoryVisible').checked = true;
        }

        document.getElementById('categoryModal').style.display = 'flex';
    }

    async saveCategory() {
        const categoryData = {
            name: document.getElementById('categoryName').value,
            slug: document.getElementById('categorySlug').value,
            desc: document.getElementById('categoryDesc').value,
            visible: document.getElementById('categoryVisible').checked
        };

        if (!categoryData.name || !categoryData.slug) {
            this.showAlert('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        // Check for duplicate slug
        const existingCategory = this.categories.find(c => 
            c.slug === categoryData.slug && c.id !== this.editingCategoryID
        );
        if (existingCategory) {
            this.showAlert('الرمز موجود بالفعل، يرجى اختيار رمز آخر', 'error');
            return;
        }

        try {
            let result;
            if (this.editingCategoryID) {
                categoryData.id = this.editingCategoryID;
                result = await this.postData('updateCategory', categoryData);
                
                // Update local data
                const index = this.categories.findIndex(c => c.id == this.editingCategoryID);
                if (index !== -1) {
                    this.categories[index] = { ...this.categories[index], ...categoryData };
                }
            } else {
                result = await this.postData('addCategory', categoryData);
                
                // Add to local data
                categoryData.id = result.id || Date.now();
                this.categories.push(categoryData);
            }

            if (result.success) {
                this.closeCategoryModal();
                this.renderCategories();
                this.showAlert('تم حفظ المجموعة بنجاح', 'success');
            } else {
                throw new Error('فشل في حفظ المجموعة');
            }
        } catch (error) {
            console.error('خطأ في حفظ المجموعة:', error);
            this.showAlert('فشل في حفظ المجموعة', 'error');
        }
    }

    editCategory(categoryId) {
        this.openCategoryModal(categoryId);
    }

    async toggleCategoryVisibility(categoryId) {
        try {
            const result = await this.postData('toggleCategoryVisibility', { id: categoryId });
            
            if (result.success) {
                // Update local data
                const category = this.categories.find(c => c.id == categoryId);
                if (category) {
                    category.visible = !category.visible;
                }
                
                this.renderCategories();
                this.showAlert('تم تحديث حالة المجموعة', 'success');
            } else {
                throw new Error('فشل في تحديث حالة المجموعة');
            }
        } catch (error) {
            console.error('خطأ في تحديث حالة المجموعة:', error);
            this.showAlert('فشل في تحديث حالة المجموعة', 'error');
        }
    }

    async deleteCategory(categoryId) {
        if (!confirm('هل أنت متأكد من حذف هذه المجموعة؟')) return;

        try {
            const result = await this.postData('deleteCategory', { id: categoryId });
            
            if (result.success) {
                // Remove from local data
                this.categories = this.categories.filter(c => c.id != categoryId);
                
                this.renderCategories();
                this.showAlert('تم حذف المجموعة بنجاح', 'success');
            } else {
                throw new Error('فشل في حذف المجموعة');
            }
        } catch (error) {
            console.error('خطأ في حذف المجموعة:', error);
            this.showAlert('فشل في حذف المجموعة', 'error');
        }
    }

    closeCategoryModal() {
        document.getElementById('categoryModal').style.display = 'none';
        document.getElementById('categoryForm').reset();
        this.editingCategoryID = null;
    }

    // Reports
    renderReports() {
        this.generateReports();
    }

    generateReports() {
        const startDate = document.getElementById('startDate')?.value;
        const endDate = document.getElementById('endDate')?.value;
        
        let filteredOrders = this.orders;
        
        if (startDate || endDate) {
            filteredOrders = this.orders.filter(order => {
                const orderDate = new Date(order.date);
                const start = startDate ? new Date(startDate) : new Date('1900-01-01');
                const end = endDate ? new Date(endDate) : new Date();
                
                return orderDate >= start && orderDate <= end;
            });
        }

        // Calculate totals
        const productsRevenue = filteredOrders.reduce((sum, order) => sum + (parseFloat(order.productsTotal) || 0), 0);
        const deliveryRevenue = filteredOrders.reduce((sum, order) => sum + (parseFloat(order.service) || 0), 0);
        const totalRevenue = productsRevenue + deliveryRevenue;

        // Update UI
        document.getElementById('productsRevenue').textContent = productsRevenue.toFixed(2) + ' ج.م';
        document.getElementById('deliveryRevenue').textContent = deliveryRevenue.toFixed(2) + ' ج.م';
        document.getElementById('totalRevenueReport').textContent = totalRevenue.toFixed(2) + ' ج.م';

        // Generate products report
        this.generateProductsReport(filteredOrders);
    }

    generateProductsReport(filteredOrders) {
        const productStats = {};
        
        // Analyze products in orders
        filteredOrders.forEach(order => {
            let products = [];
            try {
                products = typeof order.products === 'string' ? JSON.parse(order.products) : order.products || [];
            } catch (e) {
                products = [];
            }
            
            products.forEach(product => {
                const productName = product.name || 'منتج غير محدد';
                if (!productStats[productName]) {
                    productStats[productName] = {
                        name: productName,
                        totalSales: 0,
                        totalRevenue: 0,
                        orderCount: 0
                    };
                }
                
                productStats[productName].totalSales += product.quantity || 1;
                productStats[productName].totalRevenue += (product.quantity || 1) * (product.price || 0);
                productStats[productName].orderCount += 1;
            });
        });

        // Sort by revenue (best selling)
        const sortedProducts = Object.values(productStats).sort((a, b) => b.totalRevenue - a.totalRevenue);

        // Render products report table
        const tbody = document.getElementById('productsReportTable');
        tbody.innerHTML = '';

        if (sortedProducts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">لا توجد بيانات مبيعات</td></tr>';
            return;
        }

        sortedProducts.forEach((product, index) => {
            const row = document.createElement('tr');
            let rating = '';
            
            if (index === 0) {
                rating = '<span class="product-rating best">🏆 الأفضل</span>';
            } else if (index < 3) {
                rating = '<span class="product-rating good">⭐ ممتاز</span>';
            } else if (index < 5) {
                rating = '<span class="product-rating average">👍 جيد</span>';
            } else {
                rating = '<span class="product-rating low">📊 عادي</span>';
            }
            
            row.innerHTML = `
                <td>${product.name}</td>
                <td><span class="sales-count">${product.totalSales}</span></td>
                <td><span class="revenue-amount">${product.totalRevenue.toFixed(2)} ج.م</span></td>
                <td>${rating}</td>
            `;
            tbody.appendChild(row);
        });
    }

    // Filter Functions
    filterOrders(status) {
        this.currentOrderFilter = status;
        
        // Update active button
        document.querySelectorAll('.status-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-status="${status}"]`).classList.add('active');
        
        this.renderOrders();
    }

    filterCustomers(type) {
        this.currentCustomerFilter = type;
        
        // Update active button
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        
        this.renderCustomers();
    }

    searchOrders() {
        this.renderOrders();
    }

    searchCustomers() {
        this.renderCustomers();
    }

    // Modal Functions
    closeOrderModal() {
        document.getElementById('orderModal').style.display = 'none';
        this.selectedOrderID = null;
    }

    closeProductModal() {
        document.getElementById('productModal').style.display = 'none';
        document.getElementById('productForm').reset();
        this.editingProductID = null;
    }

    closeStoreModal() {
        document.getElementById('storeModal').style.display = 'none';
        document.getElementById('storeForm').reset();
        this.editingStoreID = null;
    }

    // Utility function to format phone numbers
    formatPhoneNumber(phone) {
        if (!phone) return 'غير محدد';
        
        // Convert to string and remove any non-digit characters
        let cleanPhone = phone.toString().replace(/\D/g, '');
        
        // If phone starts with 2 (Egypt country code), remove it
        if (cleanPhone.startsWith('2') && cleanPhone.length === 12) {
            cleanPhone = cleanPhone.substring(1);
        }
        
        // Ensure phone starts with 0
        if (!cleanPhone.startsWith('0') && cleanPhone.length === 10) {
            cleanPhone = '0' + cleanPhone;
        }
        
        return cleanPhone;
    }
    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = show ? 'flex' : 'none';
        }
    }

    showAlert(message, type = 'info') {
        // Create alert element
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;
        
        // Add to page
        document.body.appendChild(alert);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (alert.parentElement) {
                alert.remove();
            }
        }, 5000);
    }

    async refreshData() {
        await this.loadAllData();
        this.showAlert('تم تحديث البيانات بنجاح', 'success');
    }
}

// Global Functions
function showSection(section) {
    if (window.dashboard) {
        window.dashboard.showSection(section);
    }
}

function filterOrders(status) {
    if (window.dashboard) {
        window.dashboard.filterOrders(status);
    }
}

function filterCustomers(type) {
    if (window.dashboard) {
        window.dashboard.filterCustomers(type);
    }
}

function searchOrders() {
    if (window.dashboard) {
        window.dashboard.searchOrders();
    }
}

function searchCustomers() {
    if (window.dashboard) {
        window.dashboard.searchCustomers();
    }
}

function openProductModal() {
    if (window.dashboard) {
        window.dashboard.openProductModal();
    }
}

function openCategoryModal() {
    if (window.dashboard) {
        window.dashboard.openCategoryModal();
    }
}

function saveCategory() {
    if (window.dashboard) {
        window.dashboard.saveCategory();
    }
}

function closeCategoryModal() {
    if (window.dashboard) {
        window.dashboard.closeCategoryModal();
    }
}

function openDeliveryModal() {
    if (window.dashboard) {
        window.dashboard.openDeliveryModal();
    }
}

function saveDeliveryArea() {
    if (window.dashboard) {
        window.dashboard.saveDeliveryArea();
    }
}

function closeDeliveryModal() {
    if (window.dashboard) {
        window.dashboard.closeDeliveryModal();
    }
}

function openStoreModal() {
    if (window.dashboard) {
        window.dashboard.openStoreModal();
    }
}

function saveProduct() {
    if (window.dashboard) {
        window.dashboard.saveProduct();
    }
}

function saveStore() {
    if (window.dashboard) {
        window.dashboard.saveStore();
    }
}

function closeOrderModal() {
    if (window.dashboard) {
        window.dashboard.closeOrderModal();
    }
}

function closeProductModal() {
    if (window.dashboard) {
        window.dashboard.closeProductModal();
    }
}

function closeStoreModal() {
    if (window.dashboard) {
        window.dashboard.closeStoreModal();
    }
}

function updateOrderStatus() {
    if (window.dashboard) {
        window.dashboard.updateOrderStatus();
    }
}

function printOrder() {
    if (window.dashboard) {
        window.dashboard.printOrder();
    }
}

function generateReports() {
    if (window.dashboard) {
        window.dashboard.generateReports();
    }
}

function refreshData() {
    if (window.dashboard) {
        window.dashboard.refreshData();
    }
}

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', function() {
    window.dashboard = new Dashboard();
    console.log('✅ تم تهيئة لوحة التحكم بنجاح');
});