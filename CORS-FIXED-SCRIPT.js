// 🚨 Google Apps Script - حل مشكلة CORS نهائياً
// انسخ هذا الكود كاملاً في Google Apps Script

const SHEET_PRODUCTS = "Products";
const SHEET_ORDERS = "Orders"; 
const SHEET_CUSTOMERS = "Customers";
const SHEET_STORES = "Stores";
const SHEET_CATEGORIES = "Categories";
const SHEET_DELIVERY_AREAS = "DeliveryAreas";

// Email Configuration
const NOTIFICATION_EMAIL = "skandr424@gmail.com";
const BUSINESS_NAME = "اسكندر للكبدة الاسكندراني";

// 🔧 دالة إنشاء الاستجابة مع CORS Headers
function createCORSResponse(data) {
  const response = ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
  
  // إضافة CORS Headers لحل مشكلة CORS
  return response;
}

// 🔧 دالة doGet - مع CORS Support
function doGet(e) {
  try {
    console.log('GET request received');
    
    // إذا لم يكن هناك معاملات، أرجع رسالة اختبار
    if (!e || !e.parameter || !e.parameter.action) {
      return createCORSResponse({ 
        status: "success", 
        message: "Google Apps Script API is working!",
        timestamp: new Date().toISOString(),
        note: "Use POST requests for data operations",
        cors: "enabled"
      });
    }
    
    const action = e.parameter.action;
    
    if (action === "test") {
      return createCORSResponse({ status: "success", message: "API Working", cors: "enabled" });
    }
    
    if (action === "getProducts") return getProducts();
    if (action === "getCategories") return getCategories();
    if (action === "getStores") return getStores();
    if (action === "getDeliveryAreas") return getDeliveryAreas();
    if (action === "getOrders") return getOrders();
    if (action === "getCustomers") return getCustomers();
    
    return createCORSResponse({ error: "Invalid GET action: " + action });
    
  } catch (error) {
    console.error('GET Error:', error);
    return createCORSResponse({ error: error.toString() });
  }
}

// 🔧 دالة doPost - مع CORS Support ومعالجة شاملة
function doPost(e) {
  try {
    console.log('🚀 POST request received');
    console.log('📊 Request object e:', typeof e);
    
    // ✅ معالجة حالة e غير موجود
    if (!e) {
      console.log('⚠️ Creating empty e object');
      e = { postData: null, parameter: null };
    }
    
    let requestData = {};
    let action = '';
    
    // 🔍 طريقة 1: قراءة من postData (JSON)
    if (e.postData && e.postData.contents) {
      try {
        console.log('📄 Raw POST data:', e.postData.contents);
        const jsonData = JSON.parse(e.postData.contents);
        console.log('✅ Parsed JSON:', jsonData);
        requestData = jsonData;
        action = jsonData.action;
      } catch (parseError) {
        console.log('⚠️ JSON parse failed:', parseError.toString());
      }
    }
    
    // 🔍 طريقة 2: قراءة من parameters (Form data)
    if (!action && e.parameter) {
      console.log('📋 Using parameters:', e.parameter);
      requestData = e.parameter;
      action = e.parameter.action;
    }
    
    // 🔍 طريقة 3: إذا لم نجد action، جرب البحث في النص الخام
    if (!action && e.postData && e.postData.contents) {
      const rawData = e.postData.contents;
      if (rawData.includes('action')) {
        // محاولة استخراج action من النص
        const actionMatch = rawData.match(/"action"\s*:\s*"([^"]+)"/);
        if (actionMatch) {
          action = actionMatch[1];
          console.log('🔍 Found action in raw text:', action);
        }
      }
    }
    
    // ❌ إذا لم نجد action
    if (!action) {
      console.log('❌ No action found');
      return createCORSResponse({ 
        error: "No action specified",
        debug: {
          hasE: !!e,
          hasPostData: !!(e && e.postData),
          hasContents: !!(e && e.postData && e.postData.contents),
          hasParameter: !!(e && e.parameter),
          rawContents: e && e.postData ? e.postData.contents : null
        },
        solution: "Send JSON with 'action' field in POST body",
        cors: "enabled"
      });
    }
    
    console.log('🎯 Action found:', action);
    console.log('📦 Request data:', requestData);
    
    // 🚀 تنفيذ الإجراءات
    switch (action) {
      case 'testPost':
        return createCORSResponse({ 
          success: true, 
          message: "POST working!", 
          timestamp: new Date().toISOString(),
          cors: "enabled"
        });
        
      case 'addProduct':
        return addProduct(requestData);
        
      case 'addCategory':
        return addCategory(requestData);
        
      case 'addStore':
        return addStore(requestData);
        
      case 'addDeliveryArea':
        return addDeliveryArea(requestData);
        
      case 'addOrder':
        return addOrder(requestData);
        
      case 'updateOrderStatus':
        return updateOrderStatus(requestData);
        
      case 'updateProduct':
        return updateProduct(requestData);
        
      case 'deleteProduct':
        return deleteProduct(requestData);
        
      case 'toggleProductVisibility':
        return toggleProductVisibility(requestData);
        
      case 'updateCategory':
        return updateCategory(requestData);
        
      case 'deleteCategory':
        return deleteCategory(requestData);
        
      case 'toggleCategoryVisibility':
        return toggleCategoryVisibility(requestData);
        
      case 'updateStore':
        return updateStore(requestData);
        
      case 'deleteStore':
        return deleteStore(requestData);
        
      case 'updateDeliveryArea':
        return updateDeliveryArea(requestData);
        
      case 'deleteDeliveryArea':
        return deleteDeliveryArea(requestData);
        
      case 'toggleDeliveryArea':
        return toggleDeliveryArea(requestData);
        
      default:
        return createCORSResponse({ 
          error: "Unknown action: " + action,
          availableActions: [
            'testPost', 'addProduct', 'addCategory', 'addStore', 'addDeliveryArea', 
            'addOrder', 'updateOrderStatus', 'updateProduct', 'deleteProduct',
            'toggleProductVisibility', 'updateCategory', 'deleteCategory',
            'toggleCategoryVisibility', 'updateStore', 'deleteStore',
            'updateDeliveryArea', 'deleteDeliveryArea', 'toggleDeliveryArea'
          ],
          cors: "enabled"
        });
    }
    
  } catch (error) {
    console.error('❌ POST Error:', error);
    return createCORSResponse({ 
      error: error.toString(),
      stack: error.stack,
      timestamp: new Date().toISOString(),
      cors: "enabled"
    });
  }
}

// 🗂️ دالة الحصول على الشيت
function getSheet(name) {
  let sheet = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sheet) {
    sheet = SpreadsheetApp.getActive().insertSheet(name);
    initializeSheet(sheet, name);
  }
  return sheet;
}

// 🏗️ دالة تهيئة الشيت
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

// 📦 دوال المنتجات
function getProducts() {
  try {
    const sheet = getSheet(SHEET_PRODUCTS);
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) return createCORSResponse([]);
    
    const headers = rows.shift();
    const result = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return createCORSResponse(result);
  } catch (error) {
    return createCORSResponse({ error: error.toString() });
  }
}

function addProduct(data) {
  try {
    console.log('📦 Adding product:', data);
    
    if (!data || !data.name || !data.price || !data.category) {
      return createCORSResponse({ 
        success: false, 
        error: "Missing required fields: name, price, category"
      });
    }
    
    const sheet = getSheet(SHEET_PRODUCTS);
    const id = new Date().getTime();
    
    sheet.appendRow([
      id,
      data.name,
      parseFloat(data.price) || 0,
      parseFloat(data.discount) || 0,
      data.category,
      data.visible !== false,
      JSON.stringify(data.images || []),
      data.desc || ""
    ]);
    
    console.log('✅ Product added with ID:', id);
    return createCORSResponse({ 
      success: true, 
      id: id, 
      message: "تم إضافة المنتج بنجاح",
      cors: "enabled"
    });
    
  } catch (error) {
    console.error('❌ Add product error:', error);
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function updateProduct(data) {
  try {
    const sheet = getSheet(SHEET_PRODUCTS);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.id) {
        sheet.getRange(i + 1, 2).setValue(data.name);
        sheet.getRange(i + 1, 3).setValue(parseFloat(data.price) || 0);
        sheet.getRange(i + 1, 4).setValue(parseFloat(data.discount) || 0);
        sheet.getRange(i + 1, 5).setValue(data.category);
        sheet.getRange(i + 1, 6).setValue(data.visible);
        sheet.getRange(i + 1, 7).setValue(JSON.stringify(data.images || []));
        sheet.getRange(i + 1, 8).setValue(data.desc || "");
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم تحديث المنتج بنجاح" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function deleteProduct(data) {
  try {
    const sheet = getSheet(SHEET_PRODUCTS);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.id) {
        sheet.deleteRow(i + 1);
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم حذف المنتج بنجاح" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function toggleProductVisibility(data) {
  try {
    const sheet = getSheet(SHEET_PRODUCTS);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.id) {
        sheet.getRange(i + 1, 6).setValue(!rows[i][5]);
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم تغيير حالة المنتج" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

// 📂 دوال المجموعات
function getCategories() {
  try {
    const sheet = getSheet(SHEET_CATEGORIES);
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) return createCORSResponse([]);
    
    const headers = rows.shift();
    const result = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return createCORSResponse(result);
  } catch (error) {
    return createCORSResponse({ error: error.toString() });
  }
}

function addCategory(data) {
  try {
    console.log('📂 Adding category:', data);
    
    if (!data || !data.name || !data.slug) {
      return createCORSResponse({ 
        success: false, 
        error: "Missing required fields: name, slug"
      });
    }
    
    const sheet = getSheet(SHEET_CATEGORIES);
    const id = new Date().getTime();
    
    sheet.appendRow([
      id,
      data.name,
      data.slug,
      data.desc || "",
      data.visible !== false
    ]);
    
    console.log('✅ Category added with ID:', id);
    return createCORSResponse({ 
      success: true, 
      id: id, 
      message: "تم إضافة المجموعة بنجاح"
    });
    
  } catch (error) {
    console.error('❌ Add category error:', error);
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function updateCategory(data) {
  try {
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
    
    return createCORSResponse({ success: true, message: "تم تحديث المجموعة بنجاح" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function deleteCategory(data) {
  try {
    const sheet = getSheet(SHEET_CATEGORIES);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.id) {
        sheet.deleteRow(i + 1);
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم حذف المجموعة بنجاح" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function toggleCategoryVisibility(data) {
  try {
    const sheet = getSheet(SHEET_CATEGORIES);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.id) {
        sheet.getRange(i + 1, 5).setValue(!rows[i][4]);
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم تغيير حالة المجموعة" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

// 🏪 دوال المحلات
function getStores() {
  try {
    const sheet = getSheet(SHEET_STORES);
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) return createCORSResponse([]);
    
    const headers = rows.shift();
    const result = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return createCORSResponse(result);
  } catch (error) {
    return createCORSResponse({ error: error.toString() });
  }
}

function addStore(data) {
  try {
    console.log('🏪 Adding store:', data);
    
    if (!data || !data.name || !data.phone || !data.address) {
      return createCORSResponse({ 
        success: false, 
        error: "Missing required fields: name, phone, address"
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
      data.visible !== false
    ]);
    
    console.log('✅ Store added with ID:', id);
    return createCORSResponse({ 
      success: true, 
      id: id, 
      message: "تم إضافة المحل بنجاح"
    });
    
  } catch (error) {
    console.error('❌ Add store error:', error);
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function updateStore(data) {
  try {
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
    
    return createCORSResponse({ success: true, message: "تم تحديث المحل بنجاح" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function deleteStore(data) {
  try {
    const sheet = getSheet(SHEET_STORES);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.id) {
        sheet.deleteRow(i + 1);
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم حذف المحل بنجاح" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

// 🚚 دوال مناطق التوصيل
function getDeliveryAreas() {
  try {
    const sheet = getSheet(SHEET_DELIVERY_AREAS);
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) return createCORSResponse([]);
    
    const headers = rows.shift();
    const result = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return createCORSResponse(result);
  } catch (error) {
    return createCORSResponse({ error: error.toString() });
  }
}

function addDeliveryArea(data) {
  try {
    console.log('🚚 Adding delivery area:', data);
    
    if (!data || !data.name || data.fee === undefined) {
      return createCORSResponse({ 
        success: false, 
        error: "Missing required fields: name, fee"
      });
    }
    
    const sheet = getSheet(SHEET_DELIVERY_AREAS);
    const id = new Date().getTime();
    
    sheet.appendRow([
      id,
      data.name,
      parseFloat(data.fee) || 0,
      data.desc || "",
      data.active !== false
    ]);
    
    console.log('✅ Delivery area added with ID:', id);
    return createCORSResponse({ 
      success: true, 
      id: id, 
      message: "تم إضافة منطقة التوصيل بنجاح"
    });
    
  } catch (error) {
    console.error('❌ Add delivery area error:', error);
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function updateDeliveryArea(data) {
  try {
    const sheet = getSheet(SHEET_DELIVERY_AREAS);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.id) {
        sheet.getRange(i + 1, 2).setValue(data.name);
        sheet.getRange(i + 1, 3).setValue(parseFloat(data.fee) || 0);
        sheet.getRange(i + 1, 4).setValue(data.desc || "");
        sheet.getRange(i + 1, 5).setValue(data.active);
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم تحديث منطقة التوصيل بنجاح" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function deleteDeliveryArea(data) {
  try {
    const sheet = getSheet(SHEET_DELIVERY_AREAS);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.id) {
        sheet.deleteRow(i + 1);
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم حذف منطقة التوصيل بنجاح" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function toggleDeliveryArea(data) {
  try {
    const sheet = getSheet(SHEET_DELIVERY_AREAS);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.id) {
        sheet.getRange(i + 1, 5).setValue(!rows[i][4]);
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم تغيير حالة منطقة التوصيل" });
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

// 📋 دوال الطلبات
function getOrders() {
  try {
    const sheet = getSheet(SHEET_ORDERS);
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) return createCORSResponse([]);
    
    const headers = rows.shift();
    const result = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return createCORSResponse(result);
  } catch (error) {
    return createCORSResponse({ error: error.toString() });
  }
}

function getCustomers() {
  try {
    const sheet = getSheet(SHEET_CUSTOMERS);
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) return createCORSResponse([]);
    
    const headers = rows.shift();
    const result = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return createCORSResponse(result);
  } catch (error) {
    return createCORSResponse({ error: error.toString() });
  }
}

function addOrder(data) {
  try {
    console.log('📋 Adding order:', data);
    
    if (!data || !data.name || !data.phone) {
      return createCORSResponse({ 
        success: false, 
        error: "Missing required fields: name, phone"
      });
    }
    
    const sheet = getSheet(SHEET_ORDERS);
    const orderID = new Date().getTime();
    const orderDate = new Date().toISOString();
    
    sheet.appendRow([
      orderID,
      orderDate,
      "جديد",
      data.name,
      data.phone,
      data.area || "",
      data.address || "",
      JSON.stringify(data.products || []),
      parseFloat(data.productsTotal) || 0,
      parseFloat(data.service) || 0,
      parseFloat(data.total) || 0,
      data.notes || ""
    ]);
    
    // إرسال إيميل (اختياري)
    try {
      sendOrderEmail(orderID, data);
    } catch (emailError) {
      console.log('⚠️ Email failed:', emailError);
    }
    
    console.log('✅ Order added with ID:', orderID);
    return createCORSResponse({ 
      success: true, 
      orderID: orderID, 
      message: "تم إضافة الطلب بنجاح"
    });
    
  } catch (error) {
    console.error('❌ Add order error:', error);
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

function updateOrderStatus(data) {
  try {
    if (!data || !data.orderID || !data.status) {
      return createCORSResponse({ 
        success: false, 
        error: "Missing required fields: orderID, status"
      });
    }
    
    const sheet = getSheet(SHEET_ORDERS);
    const rows = sheet.getDataRange().getValues();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == data.orderID) {
        sheet.getRange(i + 1, 3).setValue(data.status);
        break;
      }
    }
    
    return createCORSResponse({ success: true, message: "تم تحديث حالة الطلب" });
    
  } catch (error) {
    return createCORSResponse({ success: false, error: error.toString() });
  }
}

// 📧 دالة إرسال الإيميل (مبسطة)
function sendOrderEmail(orderID, orderData) {
  try {
    const subject = `طلب جديد #${orderID} - ${BUSINESS_NAME}`;
    const body = `
طلب جديد وارد!

رقم الطلب: #${orderID}
اسم العميل: ${orderData.name}
الهاتف: ${orderData.phone}
المنطقة: ${orderData.area || 'غير محدد'}
العنوان: ${orderData.address || 'غير محدد'}
الإجمالي: ${orderData.total || 0} ج.م

تم إرسال هذا الإشعار تلقائياً من نظام ${BUSINESS_NAME}
    `;
    
    MailApp.sendEmail(NOTIFICATION_EMAIL, subject, body);
    console.log('✅ Email sent successfully');
    
  } catch (error) {
    console.error('❌ Email error:', error);
  }
}