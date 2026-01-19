// Google Apps Script API - Complete Backend - FIXED VERSION
// Copy this ENTIRE code to Google Apps Script

const SHEET_PRODUCTS = "Products";
const SHEET_ORDERS = "Orders"; 
const SHEET_CUSTOMERS = "Customers";
const SHEET_STORES = "Stores";
const SHEET_CATEGORIES = "Categories";
const SHEET_DELIVERY_AREAS = "DeliveryAreas";

// Email Configuration
const NOTIFICATION_EMAIL = "skandr424@gmail.com";
const BUSINESS_NAME = "اسكندر للكبدة الاسكندراني";

// Simple test function that can be called without parameters
function testAPI() {
  return output({ 
    status: "success", 
    message: "Google Apps Script API is working correctly",
    timestamp: new Date().toISOString(),
    sheets: [SHEET_PRODUCTS, SHEET_ORDERS, SHEET_CUSTOMERS, SHEET_STORES, SHEET_CATEGORIES, SHEET_DELIVERY_AREAS]
  });
}

// Test email notification function
function testEmailNotification() {
  try {
    const testOrderData = {
      orderID: "TEST-" + new Date().getTime(),
      date: new Date().toISOString(),
      name: "عميل تجريبي",
      phone: "01234567890",
      area: "الإسكندرية",
      address: "شارع التجربة، الإسكندرية",
      products: [
        { name: "كبدة اسكندراني", quantity: 2, price: 25 },
        { name: "سجق", quantity: 1, price: 15 }
      ],
      productsTotal: 65,
      service: 10,
      total: 75,
      notes: "هذا طلب تجريبي لاختبار النظام"
    };

    const emailSent = sendNewOrderEmail(testOrderData);
    
    return output({
      success: emailSent,
      message: emailSent ? "تم إرسال الإيميل التجريبي بنجاح" : "فشل في إرسال الإيميل التجريبي",
      testOrderData: testOrderData,
      emailTo: NOTIFICATION_EMAIL
    });
  } catch (error) {
    return output({
      success: false,
      error: error.toString(),
      message: "خطأ في اختبار الإيميل"
    });
  }
}

// Test POST data handling
function testPostData() {
  return output({
    success: true,
    message: "POST endpoint is working",
    timestamp: new Date().toISOString(),
    info: "This confirms that POST requests are being received and processed"
  });
}

// Debug function to inspect POST data
function debugPostData(e) {
  try {
    const debugInfo = {
      hasE: !!e,
      eType: typeof e,
      eKeys: e ? Object.keys(e) : null,
      hasPostData: !!(e && e.postData),
      hasContents: !!(e && e.postData && e.postData.contents),
      rawContents: e && e.postData ? e.postData.contents : null,
      contentType: e && e.postData ? e.postData.type : null,
      parameters: e && e.parameter ? e.parameter : null,
      timestamp: new Date().toISOString()
    };
    
    if (e && e.postData && e.postData.contents) {
      try {
        debugInfo.parsedData = JSON.parse(e.postData.contents);
      } catch (parseError) {
        debugInfo.parseError = parseError.toString();
      }
    }
    
    console.log('🔍 Debug POST data:', debugInfo);
    return output({
      success: true,
      debugInfo: debugInfo,
      message: "Debug information collected successfully"
    });
  } catch (error) {
    return output({
      success: false,
      error: error.toString(),
      message: "Error in debug function",
      hasE: !!e
    });
  }
}

// GET Requests Handler
function doGet(e) {
  try {
    // Handle case where e is undefined or e.parameter is undefined
    if (!e || !e.parameter) {
      return output({ error: "No parameters provided", status: "error" });
    }
    
    const action = e.parameter.action;
    
    if (!action) {
      return output({ error: "No action specified", status: "error" });
    }
    
    if (action === "test") return output({ status: "success", message: "API Working" });
    if (action === "testAPI") return testAPI();
    if (action === "testEmail") return testEmailNotification();
    if (action === "testPost") return testPostData();
    if (action === "debugPost") return debugPostData(e);
    if (action === "getProducts") return getProducts();
    if (action === "getOrders") return getOrders(e);
    if (action === "getCustomers") return getCustomers(e);
    if (action === "getStores") return getStores();
    if (action === "getCategories") return getCategories();
    if (action === "getDeliveryAreas") return getDeliveryAreas();
    
    return output({ error: "Invalid Action: " + action, status: "error" });
  } catch (error) {
    return output({ error: error.toString(), status: "error" });
  }
}

// POST Requests Handler - FIXED VERSION
function doPost(e) {
  try {
    console.log('📥 POST request received');
    
    // التحقق من وجود e أولاً
    if (!e) {
      console.error('❌ Parameter e is undefined');
      return output({ 
        error: "Request parameter is undefined - Check web app deployment settings", 
        status: "error",
        solution: "Ensure web app is deployed with 'Execute as: Me' and 'Access: Anyone'"
      });
    }
    
    console.log('📊 e object keys:', Object.keys(e));
    
    let data = {};
    let action = '';
    
    // طريقة 1: محاولة قراءة JSON من postData (الطريقة الصحيحة)
    if (e.postData && e.postData.contents) {
      try {
        const jsonData = JSON.parse(e.postData.contents);
        console.log('✅ JSON parsed successfully:', jsonData);
        data = jsonData;
        action = jsonData.action;
      } catch (jsonError) {
        console.log('⚠️ JSON parsing failed:', jsonError);
        console.log('📄 Raw contents:', e.postData.contents);
      }
    }
    
    // طريقة 2: محاولة قراءة من parameters إذا فشل JSON
    if (!action && e.parameter) {
      console.log('📋 Using form parameters:', e.parameter);
      data = { ...e.parameter };
      action = e.parameter.action;
      
      // تحويل JSON strings إلى objects
      Object.keys(data).forEach(key => {
        if (typeof data[key] === 'string' && (data[key].startsWith('{') || data[key].startsWith('['))) {
          try {
            data[key] = JSON.parse(data[key]);
          } catch (parseError) {
            console.log(`⚠️ Could not parse ${key}:`, parseError);
          }
        }
      });
    }
    
    // طريقة 3: إذا لم نجد action، نحاول البحث في أي مكان
    if (!action) {
      console.log('🔍 Searching for action in all available data...');
      
      // البحث في postData.contents مباشرة
      if (e.postData && e.postData.contents) {
        console.log('📄 Raw postData contents:', e.postData.contents);
        
        // محاولة البحث عن action في النص
        if (e.postData.contents.includes('action')) {
          try {
            // محاولة تحليل كـ URL encoded
            const urlParams = new URLSearchParams(e.postData.contents);
            if (urlParams.has('action')) {
              action = urlParams.get('action');
              console.log('✅ Found action in URL params:', action);
              
              // جمع باقي البيانات
              for (const [key, value] of urlParams.entries()) {
                data[key] = value;
              }
            }
          } catch (urlError) {
            console.log('⚠️ URL parsing failed:', urlError);
          }
        }
      }
    }
    
    if (!action) {
      return output({ 
        error: "No action found in request", 
        status: "error", 
        debug: {
          hasE: !!e,
          hasPostData: !!(e && e.postData),
          hasContents: !!(e && e.postData && e.postData.contents),
          hasParameter: !!(e && e.parameter),
          postDataContents: e && e.postData ? e.postData.contents : null,
          parameters: e && e.parameter ? e.parameter : null,
          contentType: e && e.postData ? e.postData.type : null
        },
        solution: "Make sure to send JSON data with 'action' field in POST body"
      });
    }
    
    console.log('🎯 Final Action:', action);
    console.log('📦 Final Data:', data);
    
    // Test actions
    if (action === "testPost") return testPostData();
    if (action === "debugPost") return debugPostData(e);
    
    // Product actions
    if (action === "addProduct") return addProduct(data);
    if (action === "updateProduct") return updateProduct(data);
    if (action === "deleteProduct") return deleteProduct(data);
    if (action === "toggleProductVisibility") return toggleProductVisibility(data);
    
    // Order actions
    if (action === "addOrder") return addOrder(data);
    if (action === "updateOrderStatus") return updateOrderStatus(data);
    
    // Store actions
    if (action === "addStore") return addStore(data);
    if (action === "updateStore") return updateStore(data);
    if (action === "deleteStore") return deleteStore(data);
    
    // Category actions
    if (action === "addCategory") return addCategory(data);
    if (action === "updateCategory") return updateCategory(data);
    if (action === "deleteCategory") return deleteCategory(data);
    if (action === "toggleCategoryVisibility") return toggleCategoryVisibility(data);
    
    // Delivery area actions
    if (action === "addDeliveryArea") return addDeliveryArea(data);
    if (action === "updateDeliveryArea") return updateDeliveryArea(data);
    if (action === "deleteDeliveryArea") return deleteDeliveryArea(data);
    if (action === "toggleDeliveryArea") return toggleDeliveryArea(data);
    
    return output({ 
      error: "Invalid Action: " + action, 
      status: "error",
      availableActions: [
        "addProduct", "updateProduct", "deleteProduct", "toggleProductVisibility",
        "addOrder", "updateOrderStatus",
        "addStore", "updateStore", "deleteStore",
        "addCategory", "updateCategory", "deleteCategory", "toggleCategoryVisibility",
        "addDeliveryArea", "updateDeliveryArea", "deleteDeliveryArea", "toggleDeliveryArea"
      ]
    });
  } catch (error) {
    console.error('❌ doPost Error:', error);
    return output({ 
      error: error.toString(), 
      status: "error", 
      stack: error.stack,
      debug: {
        hasE: !!e,
        eType: typeof e,
        eKeys: e ? Object.keys(e) : null
      }
    });
  }
}

// Helper Functions
function getSheet(name) {
  let sheet = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sheet) {
    sheet = SpreadsheetApp.getActive().insertSheet(name);
    initializeSheet(sheet, name);
  }
  return sheet;
}

function initializeSheet(sheet, name) {
  if (name === SHEET_PRODUCTS) {
    sheet.getRange(1, 1, 1, 8).setValues([["id", "name", "price", "discount", "category", "visible", "images", "desc"]]);
  } else if (name === SHEET_ORDERS) {
    sheet.getRange(1, 1, 1, 12).setValues([["orderID", "date", "status", "name", "phone", "area", "address", "products", "productsTotal", "service", "total", "notes"]]);
  } else if (name === SHEET_CUSTOMERS) {
    sheet.getRange(1, 1, 1, 7).setValues([["customerID", "phone", "name", "address", "ordersCount", "totalSpent", "type"]]);
  } else if (name === SHEET_STORES) {
    sheet.getRange(1, 1, 1, 6).setValues([["id", "name", "phone", "address", "image", "visible"]]);
  } else if (name === SHEET_CATEGORIES) {
    sheet.getRange(1, 1, 1, 5).setValues([["id", "name", "slug", "desc", "visible"]]);
  } else if (name === SHEET_DELIVERY_AREAS) {
    sheet.getRange(1, 1, 1, 5).setValues([["id", "name", "fee", "desc", "active"]]);
  }
}

function output(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// Email Notification Function
function sendNewOrderEmail(orderData) {
  try {
    console.log('📧 إرسال إيميل للطلب:', orderData.orderID);
    
    // تحقق من وجود البيانات المطلوبة
    if (!orderData || !orderData.orderID) {
      console.error('❌ بيانات الطلب غير مكتملة:', orderData);
      return false;
    }
    
    // Parse products if it's a string
    let products = [];
    try {
      products = typeof orderData.products === 'string' ? JSON.parse(orderData.products) : orderData.products || [];
    } catch (e) {
      console.error('❌ خطأ في تحليل المنتجات:', e);
      products = [];
    }

    // Create products list for email
    let productsHTML = '';
    let productsText = '';
    
    if (products.length > 0) {
      productsHTML = products.map(product => `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${product.name || 'منتج غير محدد'}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${product.quantity || 1}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${product.price || 0} ج.م</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${(product.quantity || 1) * (product.price || 0)} ج.م</td>
        </tr>
      `).join('');
      
      productsText = products.map(product => 
        `- ${product.name || 'منتج غير محدد'} × ${product.quantity || 1} = ${(product.quantity || 1) * (product.price || 0)} ج.م`
      ).join('\n');
    } else {
      productsHTML = '<tr><td colspan="4" style="padding: 8px; text-align: center;">لا توجد منتجات</td></tr>';
      productsText = 'لا توجد منتجات';
    }

    // Email subject
    const subject = `🔔 طلب جديد #${orderData.orderID} - ${BUSINESS_NAME}`;

    // HTML Email Body
    const htmlBody = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Arial', sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .order-info { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .customer-info { background: #e3f2fd; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .products-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          .products-table th { background: #007bff; color: white; padding: 10px; text-align: center; }
          .products-table td { padding: 8px; border: 1px solid #ddd; }
          .total-section { background: #d4edda; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { background: #6c757d; color: white; padding: 15px; text-align: center; font-size: 12px; }
          .status-badge { background: #dc3545; color: white; padding: 5px 10px; border-radius: 15px; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🍽️ ${BUSINESS_NAME}</h1>
            <h2>طلب جديد وارد!</h2>
          </div>
          
          <div class="content">
            <div class="order-info">
              <h3>📋 معلومات الطلب</h3>
              <p><strong>رقم الطلب:</strong> #${orderData.orderID}</p>
              <p><strong>التاريخ:</strong> ${new Date(orderData.date).toLocaleString('ar-EG')}</p>
              <p><strong>الحالة:</strong> <span class="status-badge">🔴 جديد</span></p>
            </div>

            <div class="customer-info">
              <h3>👤 بيانات العميل</h3>
              <p><strong>الاسم:</strong> ${orderData.name || 'غير محدد'}</p>
              <p><strong>الهاتف:</strong> ${orderData.phone || 'غير محدد'}</p>
              <p><strong>المنطقة:</strong> ${orderData.area || 'غير محدد'}</p>
              <p><strong>العنوان:</strong> ${orderData.address || 'غير محدد'}</p>
            </div>

            <h3>🛒 تفاصيل الطلب</h3>
            <table class="products-table">
              <thead>
                <tr>
                  <th>المنتج</th>
                  <th>الكمية</th>
                  <th>السعر</th>
                  <th>الإجمالي</th>
                </tr>
              </thead>
              <tbody>
                ${productsHTML}
              </tbody>
            </table>

            <div class="total-section">
              <h3>💰 ملخص المبالغ</h3>
              <p><strong>إجمالي المنتجات:</strong> ${orderData.productsTotal || 0} ج.م</p>
              <p><strong>رسوم الخدمة:</strong> ${orderData.service || 0} ج.م</p>
              <p><strong>الإجمالي النهائي:</strong> <span style="font-size: 18px; color: #28a745;">${orderData.total || 0} ج.م</span></p>
            </div>

            ${orderData.notes ? `
            <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;">
              <h3>📝 ملاحظات</h3>
              <p>${orderData.notes}</p>
            </div>
            ` : ''}
          </div>

          <div class="footer">
            <p>تم إرسال هذا الإشعار تلقائياً من نظام ${BUSINESS_NAME}</p>
            <p>الوقت: ${new Date().toLocaleString('ar-EG')}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Plain text version for email clients that don't support HTML
    const textBody = `
🍽️ ${BUSINESS_NAME}
طلب جديد وارد!

📋 معلومات الطلب:
رقم الطلب: #${orderData.orderID}
التاريخ: ${new Date(orderData.date).toLocaleString('ar-EG')}
الحالة: 🔴 جديد

👤 بيانات العميل:
الاسم: ${orderData.name || 'غير محدد'}
الهاتف: ${orderData.phone || 'غير محدد'}
المنطقة: ${orderData.area || 'غير محدد'}
العنوان: ${orderData.address || 'غير محدد'}

🛒 تفاصيل الطلب:
${productsText}

💰 ملخص المبالغ:
إجمالي المنتجات: ${orderData.productsTotal || 0} ج.م
رسوم الخدمة: ${orderData.service || 0} ج.م
الإجمالي النهائي: ${orderData.total || 0} ج.م

${orderData.notes ? `📝 ملاحظات: ${orderData.notes}` : ''}

---
تم إرسال هذا الإشعار تلقائياً من نظام ${BUSINESS_NAME}
الوقت: ${new Date().toLocaleString('ar-EG')}
    `;

    // Send email
    MailApp.sendEmail({
      to: NOTIFICATION_EMAIL,
      subject: subject,
      htmlBody: htmlBody,
      body: textBody
    });

    console.log(`✅ تم إرسال إشعار الطلب الجديد #${orderData.orderID} إلى ${NOTIFICATION_EMAIL}`);
    return true;

  } catch (error) {
    console.error('❌ خطأ في إرسال الإيميل:', error);
    return false;
  }
}

// Products Functions
function getProducts() {
  const sheet = getSheet(SHEET_PRODUCTS);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return output([]);
  
  const headers = rows.shift();
  const result = rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
  
  return output(result);
}

function addProduct(data) {
  try {
    console.log('📦 Adding product with data:', data);
    
    if (!data || !data.name || !data.price || !data.category) {
      return output({ 
        success: false, 
        error: "Missing required fields: name, price, category",
        receivedData: data
      });
    }
    
    const sheet = getSheet(SHEET_PRODUCTS);
    const id = new Date().getTime();
    
    sheet.appendRow([
      id,
      data.name,
      data.price,
      data.discount || 0,
      data.category,
      data.visible || true,
      JSON.stringify(data.images || []),
      data.desc || ""
    ]);
    
    console.log('✅ Product added successfully with ID:', id);
    return output({ success: true, id: id });
  } catch (error) {
    console.error('❌ Error in addProduct:', error);
    return output({ success: false, error: error.toString() });
  }
}

function updateProduct(data) {
  const sheet = getSheet(SHEET_PRODUCTS);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.getRange(i + 1, 2).setValue(data.name);
      sheet.getRange(i + 1, 3).setValue(data.price);
      sheet.getRange(i + 1, 4).setValue(data.discount || 0);
      sheet.getRange(i + 1, 5).setValue(data.category);
      sheet.getRange(i + 1, 6).setValue(data.visible);
      sheet.getRange(i + 1, 7).setValue(JSON.stringify(data.images || []));
      sheet.getRange(i + 1, 8).setValue(data.desc || "");
      break;
    }
  }
  
  return output({ success: true });
}

function deleteProduct(data) {
  const sheet = getSheet(SHEET_PRODUCTS);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
  
  return output({ success: true });
}

function toggleProductVisibility(data) {
  const sheet = getSheet(SHEET_PRODUCTS);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.getRange(i + 1, 6).setValue(!rows[i][5]);
      break;
    }
  }
  
  return output({ success: true });
}

// Orders Functions
function getOrders(e) {
  const status = e && e.parameter ? e.parameter.status : null;
  const sheet = getSheet(SHEET_ORDERS);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return output([]);
  
  const headers = rows.shift();
  let result = rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
  
  if (status && status !== "all") {
    result = result.filter(order => order.status === status);
  }
  
  return output(result);
}

function addOrder(data) {
  try {
    console.log('📋 Adding order with data:', data);
    
    if (!data || !data.name || !data.phone) {
      return output({ 
        success: false, 
        error: "Missing required fields: name, phone",
        receivedData: data
      });
    }
    
    const sheet = getSheet(SHEET_ORDERS);
    const orderID = new Date().getTime();
    const orderDate = new Date().toISOString();
    
    // Prepare order data
    const orderData = {
      orderID: orderID,
      date: orderDate,
      status: "جديد",
      name: data.name,
      phone: data.phone,
      area: data.area || "",
      address: data.address || "",
      products: data.products || [],
      productsTotal: data.productsTotal || 0,
      service: data.service || 0,
      total: data.total || 0,
      notes: data.notes || ""
    };
    
    // Add to sheet
    sheet.appendRow([
      orderData.orderID,
      orderData.date,
      orderData.status,
      orderData.name,
      orderData.phone,
      orderData.area,
      orderData.address,
      JSON.stringify(orderData.products),
      orderData.productsTotal,
      orderData.service,
      orderData.total,
      orderData.notes
    ]);
    
    // Update or create customer
    updateCustomer(data.phone, data.name, data.address, data.total);
    
    // Send email notification
    try {
      const emailSent = sendNewOrderEmail(orderData);
      console.log(emailSent ? '✅ تم إرسال الإيميل بنجاح' : '⚠️ فشل في إرسال الإيميل');
    } catch (emailError) {
      console.error('❌ خطأ في إرسال الإيميل:', emailError);
    }
    
    console.log('✅ Order added successfully with ID:', orderID);
    return output({ 
      success: true, 
      orderID: orderID,
      message: "تم إضافة الطلب وإرسال الإشعار بنجاح"
    });
  } catch (error) {
    console.error('❌ Error in addOrder:', error);
    return output({ success: false, error: error.toString() });
  }
}

function updateOrderStatus(data) {
  const sheet = getSheet(SHEET_ORDERS);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.orderID) {
      sheet.getRange(i + 1, 3).setValue(data.status);
      break;
    }
  }
  
  return output({ success: true });
}

// Customers Functions
function getCustomers(e) {
  const sheet = getSheet(SHEET_CUSTOMERS);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return output([]);
  
  const headers = rows.shift();
  const result = rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
  
  return output(result);
}

function updateCustomer(phone, name, address, orderTotal) {
  const sheet = getSheet(SHEET_CUSTOMERS);
  const rows = sheet.getDataRange().getValues();
  let found = false;
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][1] === phone) {
      // Update existing customer
      sheet.getRange(i + 1, 3).setValue(name);
      sheet.getRange(i + 1, 4).setValue(address);
      sheet.getRange(i + 1, 5).setValue(rows[i][4] + 1); // ordersCount
      sheet.getRange(i + 1, 6).setValue(rows[i][5] + orderTotal); // totalSpent
      
      // Update type based on orders count
      const ordersCount = rows[i][4] + 1;
      let type = "عادي";
      if (ordersCount === 1) type = "جديد";
      else if (ordersCount >= 10) type = "VIP";
      sheet.getRange(i + 1, 7).setValue(type);
      
      found = true;
      break;
    }
  }
  
  if (!found) {
    // Add new customer
    const customerID = new Date().getTime();
    sheet.appendRow([
      customerID,
      phone,
      name,
      address,
      1, // ordersCount
      orderTotal, // totalSpent
      "جديد" // type
    ]);
  }
}

// Stores Functions
function getStores() {
  const sheet = getSheet(SHEET_STORES);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return output([]);
  
  const headers = rows.shift();
  const result = rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
  
  return output(result);
}

function addStore(data) {
  try {
    console.log('🏪 Adding store with data:', data);
    
    if (!data || !data.name || !data.phone || !data.address) {
      return output({ 
        success: false, 
        error: "Missing required fields: name, phone, address",
        receivedData: data
      });
    }
    
    const sheet = getSheet(SHEET_STORES);
    const id = new Date().getTime();
    
    sheet.appendRow([
      id,
      data.name,
      data.phone,
      data.address,
      data.image || "",
      data.visible || true
    ]);
    
    console.log('✅ Store added successfully with ID:', id);
    return output({ success: true, id: id });
  } catch (error) {
    console.error('❌ Error in addStore:', error);
    return output({ success: false, error: error.toString() });
  }
}

function updateStore(data) {
  const sheet = getSheet(SHEET_STORES);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.getRange(i + 1, 2).setValue(data.name);
      sheet.getRange(i + 1, 3).setValue(data.phone);
      sheet.getRange(i + 1, 4).setValue(data.address);
      sheet.getRange(i + 1, 5).setValue(data.image || "");
      sheet.getRange(i + 1, 6).setValue(data.visible);
      break;
    }
  }
  
  return output({ success: true });
}

function deleteStore(data) {
  const sheet = getSheet(SHEET_STORES);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
  
  return output({ success: true });
}

// Categories Functions
function getCategories() {
  const sheet = getSheet(SHEET_CATEGORIES);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return output([]);
  
  const headers = rows.shift();
  const result = rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
  
  return output(result);
}

function addCategory(data) {
  try {
    console.log('📂 Adding category with data:', data);
    
    if (!data || !data.name || !data.slug) {
      return output({ 
        success: false, 
        error: "Missing required fields: name, slug",
        receivedData: data
      });
    }
    
    const sheet = getSheet(SHEET_CATEGORIES);
    const id = new Date().getTime();
    
    sheet.appendRow([
      id,
      data.name,
      data.slug,
      data.desc || "",
      data.visible || true
    ]);
    
    console.log('✅ Category added successfully with ID:', id);
    return output({ success: true, id: id });
  } catch (error) {
    console.error('❌ Error in addCategory:', error);
    return output({ success: false, error: error.toString() });
  }
}

function updateCategory(data) {
  const sheet = getSheet(SHEET_CATEGORIES);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.getRange(i + 1, 2).setValue(data.name);
      sheet.getRange(i + 1, 3).setValue(data.slug);
      sheet.getRange(i + 1, 4).setValue(data.desc || "");
      sheet.getRange(i + 1, 5).setValue(data.visible);
      break;
    }
  }
  
  return output({ success: true });
}

function deleteCategory(data) {
  const sheet = getSheet(SHEET_CATEGORIES);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
  
  return output({ success: true });
}

function toggleCategoryVisibility(data) {
  const sheet = getSheet(SHEET_CATEGORIES);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.getRange(i + 1, 5).setValue(!rows[i][4]);
      break;
    }
  }
  
  return output({ success: true });
}

// Delivery Areas Functions
function getDeliveryAreas() {
  const sheet = getSheet(SHEET_DELIVERY_AREAS);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return output([]);
  
  const headers = rows.shift();
  const result = rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
  
  return output(result);
}

function addDeliveryArea(data) {
  try {
    console.log('🚚 Adding delivery area with data:', data);
    
    if (!data || !data.name || data.fee === undefined) {
      return output({ 
        success: false, 
        error: "Missing required fields: name, fee",
        receivedData: data
      });
    }
    
    const sheet = getSheet(SHEET_DELIVERY_AREAS);
    const id = new Date().getTime();
    
    sheet.appendRow([
      id,
      data.name,
      data.fee || 0,
      data.desc || "",
      data.active || true
    ]);
    
    console.log('✅ Delivery area added successfully with ID:', id);
    return output({ success: true, id: id });
  } catch (error) {
    console.error('❌ Error in addDeliveryArea:', error);
    return output({ success: false, error: error.toString() });
  }
}

function updateDeliveryArea(data) {
  const sheet = getSheet(SHEET_DELIVERY_AREAS);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.getRange(i + 1, 2).setValue(data.name);
      sheet.getRange(i + 1, 3).setValue(data.fee || 0);
      sheet.getRange(i + 1, 4).setValue(data.desc || "");
      sheet.getRange(i + 1, 5).setValue(data.active);
      break;
    }
  }
  
  return output({ success: true });
}

function deleteDeliveryArea(data) {
  const sheet = getSheet(SHEET_DELIVERY_AREAS);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
  
  return output({ success: true });
}

function toggleDeliveryArea(data) {
  const sheet = getSheet(SHEET_DELIVERY_AREAS);
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.getRange(i + 1, 5).setValue(!rows[i][4]);
      break;
    }
  }
  
  return output({ success: true });
}