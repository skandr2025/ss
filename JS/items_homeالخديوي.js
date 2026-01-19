// Load products from dashboard or JSON file
function loadProductsData() {
  console.log('🔄 Loading products data...');
  
  // Try to load from dashboard first
  const dashboardProducts = JSON.parse(localStorage.getItem('dashboardProducts') || '[]');
  const websiteProducts = JSON.parse(localStorage.getItem('websiteProducts') || '[]');
  const dashboardCategories = JSON.parse(localStorage.getItem('dashboardCategories') || '[]');
  const websiteCategories = JSON.parse(localStorage.getItem('websiteCategories') || '[]');
  
  console.log('📊 Data found:', {
    dashboardProducts: dashboardProducts.length,
    websiteProducts: websiteProducts.length,
    dashboardCategories: dashboardCategories.length,
    websiteCategories: websiteCategories.length
  });
  
  // Use dashboard products if available, otherwise use website products
  let productsToUse = [];
  let categoriesToUse = [];
  
  if (dashboardProducts.length > 0) {
    console.log('✅ Using dashboard products');
    productsToUse = dashboardProducts.filter(p => p.active);
    categoriesToUse = dashboardCategories.filter(c => c.active);
    
    // Also save to website storage for consistency
    localStorage.setItem('websiteProducts', JSON.stringify(productsToUse));
    localStorage.setItem('websiteCategories', JSON.stringify(categoriesToUse));
  } else if (websiteProducts.length > 0) {
    console.log('✅ Using website products');
    productsToUse = websiteProducts;
    categoriesToUse = websiteCategories;
  }
  
  if (productsToUse.length > 0) {
    console.log('🎯 Displaying products from dashboard/website:', productsToUse.length);
    displayProductsFromDashboard(productsToUse, categoriesToUse);
  } else {
    console.log('📄 Loading products from JSON file');
    loadProductsFromJSON();
  }
}

function displayProductsFromDashboard(products, categories = []) {
  console.log('🎨 Displaying products from dashboard:', products.length);
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  
  // Create dynamic category sections
  createDynamicCategorySections(categories, products);
  
  const containers = {
    swiper_items_sale: document.getElementById("swiper_items_sale"),
    swiper_kashri: document.getElementById("swiper_kashri"),
    swiper_kabida: document.getElementById("swiper_kabida"),
    swiper_mix: document.getElementById("swiper_mix"),
    swiper_sweet: document.getElementById("swiper_sweet"),
    swiper_add: document.getElementById("swiper_add"),
    swiper_top: document.getElementById("swiper_top")
  };

  // Add dynamic category containers
  categories.forEach(category => {
    if (category.active) {
      const containerId = `products_${category.slug}`;
      const container = document.getElementById(containerId);
      if (container) {
        containers[containerId] = container;
      }
    }
  });

  // Clear existing content
  Object.values(containers).forEach(container => {
    if (container) container.innerHTML = '';
  });

  console.log('📦 Processing products:', products.length);
  let productsAdded = 0;

  products.filter(product => product.active).forEach(product => {
    const isIncart = cart.some(cartItem => cartItem.id === product.id);
    const discountedPrice = product.discount > 0 ? 
      Math.round(product.price - (product.price * product.discount / 100)) : 
      product.price;
    
    const old_price_paragraph = product.discount > 0 ? 
      `<p class="old_price">LE:${product.price}</p>` : "";
    const percent_disc_div = product.discount > 0 ? 
      `<span class="sale_present">%${product.discount}</span>` : "";

    const productHTML = `
      <div class="swiper-slide product" id="product-${product.id}" data-product-id="${product.id}">
        ${percent_disc_div}
        <div class="img_product">
          <img src="${product.images[0]}" alt="${product.name}" loading="lazy">
        </div>
        <p class="name_product">${product.name}</p>
        <div class="price">
          <p><span>EGP ${discountedPrice}</span></p>
          ${old_price_paragraph}
        </div>
        <div class="icons">
          <span class="btn_add_cart ${isIncart ? 'active' : ''}" data-id="${product.id}">
            <i class="fa-solid fa-cart-shopping"></i> ${isIncart ? 'في السلة' : 'أضف للسلة'}
          </span>
        </div>
      </div>
    `;

    let productAdded = false;

    // Add to sale section if discounted
    if (product.discount > 0 && containers.swiper_items_sale) {
      containers.swiper_items_sale.innerHTML += productHTML;
      productAdded = true;
      productsAdded++;
    }
    
    // Check for dynamic categories first
    const categoryContainer = containers[`products_${product.category}`];
    if (categoryContainer) {
      categoryContainer.innerHTML += productHTML;
      productAdded = true;
      productsAdded++;
    } else {
      // Fallback to static categories
      if (product.category === "kashri" && containers.swiper_kashri) {
        containers.swiper_kashri.innerHTML += productHTML;
        productAdded = true;
        productsAdded++;
      } else if (product.category === "kabida" && containers.swiper_kabida) {
        containers.swiper_kabida.innerHTML += productHTML;
        productAdded = true;
        productsAdded++;
      } else if (product.category === "mix" && containers.swiper_mix) {
        containers.swiper_mix.innerHTML += productHTML;
        productAdded = true;
        productsAdded++;
      } else if (product.category === "sweet" && containers.swiper_sweet) {
        containers.swiper_sweet.innerHTML += productHTML;
        productAdded = true;
        productsAdded++;
      } else if (product.category === "add" && containers.swiper_add) {
        containers.swiper_add.innerHTML += productHTML;
        productAdded = true;
        productsAdded++;
      } else if (product.category === "top" && containers.swiper_top) {
        containers.swiper_top.innerHTML += productHTML;
        productAdded = true;
        productsAdded++;
      } else {
        // Default to kabida if no specific category
        if (containers.swiper_kabida) {
          containers.swiper_kabida.innerHTML += productHTML;
          productAdded = true;
          productsAdded++;
        }
      }
    }

    if (!productAdded) {
      console.warn('⚠️ Product not added to any container:', product.name, 'Category:', product.category);
    }
  });

  console.log('✅ Products added to containers:', productsAdded);

  // Track product views
  if (window.websiteIntegration) {
    window.websiteIntegration.trackProductViews();
  }
  
  // Refresh product modal data
  if (window.refreshProductData) {
    window.refreshProductData();
  }
  
  console.log('🎯 Products displayed from dashboard:', products.length);
  console.log('📂 Categories displayed:', categories.length);
  
  // Force refresh of any Swiper instances
  setTimeout(() => {
    if (window.Swiper && window.mySwiper) {
      try {
        window.mySwiper.update();
      } catch (e) {
        console.log('Swiper update not needed');
      }
    }
  }, 100);
}

function createDynamicCategorySections(categories, products) {
  const dynamicContainer = document.getElementById('dynamicCategorySections');
  if (!dynamicContainer) return;
  
  // Clear existing dynamic sections
  dynamicContainer.innerHTML = '';
  
  // Create sections for active categories that have products
  categories.filter(category => category.active).forEach(category => {
    const categoryProducts = products.filter(product => 
      product.category === category.slug && product.active
    );
    
    // Only create section if category has products
    if (categoryProducts.length > 0) {
      const sectionHTML = `
        <div class="category-section-static" data-category="${category.slug}">
          <div class="category-header">
            <h2 class="category-title">
              <i class="fa-solid fa-utensils"></i>
              ${category.name}
            </h2>
            ${category.description ? `<p class="category-description">${category.description}</p>` : ''}
          </div>
          <div class="products-grid-static" id="products_${category.slug}">
            <!-- سيتم إضافة المنتجات هنا ديناميكياً -->
          </div>
        </div>
      `;
      
      dynamicContainer.innerHTML += sectionHTML;
    }
  });
  
  console.log('Dynamic category sections created:', categories.filter(c => c.active).length);
}

function loadProductsFromJSON() {
  fetch('productsالخديوي.json')
    .then(response => response.json())
    .then(data => {
      const cart = JSON.parse(localStorage.getItem('cart')) || [];

      const swiper_items_sale = document.getElementById("swiper_items_sale");
      const swiper_kashri = document.getElementById("swiper_kashri");
      const swiper_kabida = document.getElementById("swiper_kabida");
      const swiper_mix = document.getElementById("swiper_mix");
      const swiper_sweet = document.getElementById("swiper_sweet");
      const swiper_add = document.getElementById("swiper_add");
      const swiper_top = document.getElementById("swiper_top");

      // Hot Deals
      data.forEach(product => {
        if (product.old_price) {
          const isIncart = cart.some(cartItem => cartItem.id === product.id);
          const percent_disc = Math.floor((product.old_price - product.price) / product.old_price * 100);

          swiper_items_sale.innerHTML += `
            <div class="swiper-slide product" id="product-${product.id}" data-product-id="${product.id}">
              <span class="sale_present">%${percent_disc}</span>
              <div class="img_product">
                <img src="${product.img}" alt="">
              </div>
              <p class="name_product">${product.name}</p>
              <div class="price">
                 <p><span>EGP ${product.price}</span></p>
                <p class="old_price">LE:${product.old_price}</p>
              </div>
              <div class="icons">
                <span class="btn_add_cart ${isIncart ? 'active' : ''}" data-id="${product.id}">
                  <i class="fa-solid fa-cart-shopping"></i> ${isIncart ? 'في السلة' : 'أضف للسلة'}
                </span>
              </div>
            </div>
          `;
        }
      });

      // Other categories (keeping original logic)
      const categories = [
        { name: "kashri", container: swiper_kashri },
        { name: "kabida", container: swiper_kabida },
        { name: "mix", container: swiper_mix },
        { name: "sweet", container: swiper_sweet },
        { name: "add", container: swiper_add },
        { name: "top", container: swiper_top }
      ];

      categories.forEach(({ name, container }) => {
        if (!container) return;
        
        data.forEach(product => {
          if (product.catetory == name) {
            const isIncart = cart.some(cartItem => cartItem.id === product.id);
            const old_price_pargrahp = product.old_price ? `<p class="old_price">${product.old_price}</p>` : "";
            const percent_disc_div = product.old_price ? `<span class="sale_present">%${Math.floor((product.old_price - product.price) / product.old_price * 100)}</span>` : "";

            container.innerHTML += `
              <div class="swiper-slide product" id="product-${product.id}" data-product-id="${product.id}">
                ${percent_disc_div}
                <div class="img_product">
                  <img src="${product.img}" alt="">
                </div>
                <p class="name_product">${product.name}</p>
                <div class="price">
                   <p><span>EGP ${product.price}</span></p>
                  ${old_price_pargrahp}
                </div>
                <div class="icons">
                  <span class="btn_add_cart ${isIncart ? 'active' : ''}" data-id="${product.id}">
                    <i class="fa-solid fa-cart-shopping"></i> ${isIncart ? 'في السلة' : 'أضف للسلة'}
                  </span>
                </div>
              </div>
            `;
          }
        });
      });
    })
    .catch(error => {
      console.error('Error loading products from JSON:', error);
    });
}

// Initialize products loading
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Items home script loaded');
  loadProductsData();
  
  // Listen for product updates from dashboard
  document.addEventListener('productsUpdated', (event) => {
    console.log('📢 Products updated event received - reloading...');
    setTimeout(() => {
      loadProductsData();
    }, 100);
  });
  
  // Listen for storage changes (from other tabs)
  window.addEventListener('storage', (e) => {
    if (e.key === 'websiteProducts' || e.key === 'dashboardProducts') {
      console.log('💾 Products updated in storage - reloading...');
      setTimeout(() => {
        loadProductsData();
      }, 100);
    }
  });
  
  // Refresh products every 30 seconds to sync with dashboard
  setInterval(() => {
    console.log('⏰ Auto-refresh products');
    loadProductsData();
  }, 30000);
});

// Make products data available globally
window.loadProductsData = loadProductsData;

// Function to manually refresh products (can be called from dashboard)
window.refreshWebsiteProducts = function() {
  console.log('🔄 Manual refresh triggered');
  loadProductsData();
};

// Function to force sync from dashboard
window.forceSyncProducts = function() {
  console.log('🔄 Force sync from dashboard');
  const dashboardProducts = JSON.parse(localStorage.getItem('dashboardProducts') || '[]');
  const activeProducts = dashboardProducts.filter(p => p.active);
  
  localStorage.setItem('websiteProducts', JSON.stringify(activeProducts));
  
  // Trigger events
  window.dispatchEvent(new StorageEvent('storage', {
    key: 'websiteProducts',
    newValue: JSON.stringify(activeProducts)
  }));
  
  document.dispatchEvent(new CustomEvent('productsUpdated', {
    detail: { products: activeProducts }
  }));
  
  loadProductsData();
  
  console.log('✅ Force sync completed:', activeProducts.length, 'products');
};
  



  

// Listen for category updates from dashboard
document.addEventListener('categoriesUpdated', function(event) {
  console.log('Categories updated, refreshing display');
  loadProductsData();
});

// Listen for storage changes (from other tabs/windows)
window.addEventListener('storage', function(event) {
  if (event.key === 'websiteCategories' || event.key === 'websiteProducts') {
    console.log('Storage updated, refreshing display');
    loadProductsData();
  }
});

// Global function to refresh website products (called from dashboard)
window.loadProductsData = loadProductsData;

// Function to refresh categories display
function refreshCategoriesDisplay() {
  loadProductsData();
}

// Make refresh function globally available
window.refreshCategoriesDisplay = refreshCategoriesDisplay;