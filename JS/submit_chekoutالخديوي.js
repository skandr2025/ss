document.addEventListener("DOMContentLoaded", function () {
    // Google Apps Script URL
    const scriptURL = window.GOOGLE_APPS_SCRIPT_CONFIG?.SCRIPT_URL || "https://script.google.com/macros/s/AKfycbxm85swSwXVmX8LKIhWgWrXcRgQnHPNzBR6naCenRGjz26BCaXN6hK16cmxrBNOz7UIrA/exec";
    
    const form = document.getElementById("form_contact");
    const addressInput = document.getElementById("Address");
    const areaSelect = document.getElementById("Area");
    const subtotalPriceElement = document.querySelector(".subtotal_chekout");
    const servicePriceElement = document.querySelector(".service_price");
    const finalTotalPriceElement = document.querySelector(".total_chekout");

    // الحقول المخفية
    const serviceChargeInput = document.getElementById("service_charge_input");
    const productsInput = document.getElementById("products_input");
    const totalPriceInput = document.getElementById("total_price_input");

    // Load delivery areas from dashboard
    loadDeliveryAreasFromDashboard();

    function loadDeliveryAreasFromDashboard() {
        const deliveryAreas = JSON.parse(localStorage.getItem('deliveryAreas') || '[]');
        
        if (deliveryAreas.length > 0) {
            // Clear existing options except the first one
            const firstOption = areaSelect.options[0];
            areaSelect.innerHTML = '';
            areaSelect.appendChild(firstOption);
            
            // Add areas from dashboard
            deliveryAreas.filter(area => area.active).forEach(area => {
                const option = document.createElement('option');
                option.value = area.name;
                option.textContent = `${area.name} – ${area.price} LE`;
                option.dataset.fee = area.price;
                areaSelect.appendChild(option);
            });
        }
    }

    function getDeliveryFee() {
        const selectedOption = areaSelect.options[areaSelect.selectedIndex];
        return selectedOption ? parseFloat(selectedOption.dataset.fee || 0) : 0;
    }

    function updateFinalPrice() {
        const subtotalText = subtotalPriceElement.textContent.replace('LE:', '').replace('$', '').trim();
        const subtotal = parseFloat(subtotalText) || 0;

        const deliveryFee = getDeliveryFee();
        servicePriceElement.textContent = `LE:${deliveryFee.toFixed(2)}`;

        const finalTotal = subtotal + deliveryFee;
        finalTotalPriceElement.textContent = `LE:${finalTotal.toFixed(2)}`;

        if (serviceChargeInput) serviceChargeInput.value = deliveryFee.toFixed(2);
        if (totalPriceInput) totalPriceInput.value = finalTotal.toFixed(2);
    }

    // تحديث عند تغيير المنطقة
    areaSelect.addEventListener('change', updateFinalPrice);
    updateFinalPrice();

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
        const productsData = JSON.stringify(cartItems);

        productsInput.value = productsData;
        serviceChargeInput.value = getDeliveryFee();
        
        const subtotal = parseFloat(subtotalPriceElement.textContent.replace('LE:', '').replace('$', '')) || 0;
        const finalTotal = subtotal + getDeliveryFee();
        totalPriceInput.value = finalTotal.toFixed(2);

        // إعداد بيانات الطلب للإرسال إلى Google Apps Script
        const orderData = {
            action: 'addOrder',
            name: document.getElementById('Name').value,
            phone: document.getElementById('Phone').value,
            address: document.getElementById('Address').value,
            area: document.getElementById('Area').value,
            products: cartItems,
            productsTotal: subtotal,
            service: getDeliveryFee(),
            total: finalTotal,
            notes: ''
        };

        console.log('📤 إرسال الطلب إلى Google Apps Script...', orderData);

        try {
            const response = await fetch(scriptURL, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log('📊 بيانات الاستجابة:', data);
                
                if (data.success) {
                    alert("✅ تم إرسال طلبك بنجاح!\nرقم الطلب: #" + (data.orderID || Date.now()) + "\nسيتم التواصل معك قريباً.");
                    
                    // مسح النموذج والعربة
                    form.reset();
                    localStorage.removeItem('cart');
                    
                    // تحديث عدادات العربة
                    document.querySelectorAll('.count_item_cart, .count_item_heater').forEach(el => {
                        el.textContent = '0';
                    });
                    
                    // إعادة توجيه للصفحة الرئيسية
                    setTimeout(() => {
                        window.location.href = "index.html";
                    }, 2000);
                    
                } else {
                    throw new Error(data.error || 'خطأ غير معروف');
                }
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
        } catch (error) {
            console.error("❌ خطأ في الإرسال:", error);
            alert("⚠️ حدث خطأ في إرسال الطلب. يرجى المحاولة مرة أخرى.");
        }
    });

    // Refresh delivery areas every 30 seconds
    setInterval(() => {
        loadDeliveryAreasFromDashboard();
    }, 30000);
});