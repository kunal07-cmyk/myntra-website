// ============================================
// CONFIGURATION
// ============================================
const USE_API = false; // Set to true if backend API is running
const API_URL = 'http://localhost:1110/api';

// ============================================
// SAMPLE PRODUCTS DATABASE
// ============================================


// ============================================
// STORAGE UTILITIES
// ============================================
let cart = [];
let wishlist = [];

function loadCartFromStorage() {
  const stored = localStorage.getItem('myntraCart');
  cart = stored ? JSON.parse(stored) : [];
}

function saveCartToStorage() {
  localStorage.setItem('myntraCart', JSON.stringify(cart));
  updateBagCount();
}

function loadWishlistFromStorage() {
  const stored = localStorage.getItem('myntraWishlist');
  wishlist = stored ? JSON.parse(stored) : [];
}

function saveWishlistToStorage() {
  localStorage.setItem('myntraWishlist', JSON.stringify(wishlist));
}

// ============================================
// AUTHENTICATION - LOCAL STORAGE BASED
// ============================================

function handleLogin(event) {
  event.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  // Get registered users from storage
  const users = JSON.parse(localStorage.getItem('myntraUsers')) || [];
  
  // Find user with matching credentials
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    // Store logged-in user info
    localStorage.setItem('myntraCurrentUser', JSON.stringify({
      email: user.email,
      name: user.name
    }));
    
    alert('Login successful! Welcome back, ' + user.name);
    window.location.href = 'index.html';
  } else {
    alert('Invalid email or password. Please try again or register a new account.');
  }
}

function handleRegister(event) {
  event.preventDefault();
  
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  
  // Validation
  if (!name || !email || !password) {
    alert('Please fill all fields');
    return;
  }
  
  if (password.length < 6) {
    alert('Password must be at least 6 characters');
    return;
  }
  
  // Get existing users
  const users = JSON.parse(localStorage.getItem('myntraUsers')) || [];
  
  // Check if email already exists
  if (users.some(u => u.email === email)) {
    alert('Email already registered. Please login instead.');
    return;
  }
  
  // Add new user
  users.push({ name, email, password });
  localStorage.setItem('myntraUsers', JSON.stringify(users));
  
  alert('Registration successful! Please login with your credentials.');
  window.location.href = 'login.html';
}

function checkLoginStatus() {
  const user = localStorage.getItem('myntraCurrentUser');
  const profileName = document.getElementById('profileName');
  
  if (user && profileName) {
    const userData = JSON.parse(user);
    profileName.textContent = userData.name.split(' ')[0];
  }
}

function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('myntraCurrentUser');
    alert('Logged out successfully!');
    window.location.href = 'index.html';
  }
}

function getCurrentUser() {
  const user = localStorage.getItem('myntraCurrentUser');
  return user ? JSON.parse(user) : null;
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

function handleSearchEnter(event) {
  if (event.key === 'Enter') {
    performSearch();
  }
}

function performSearch() {
  const searchInput = document.getElementById('searchInput') || document.querySelector('.inputSearchBar');
  const searchTerm = searchInput.value.trim();
  
  if (searchTerm) {
    window.location.href = `products.html?search=${encodeURIComponent(searchTerm)}`;
  } else {
    alert('Please enter a search term');
  }
}

// ============================================
// PRODUCTS PAGE
// ============================================

function loadProductsPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const category = urlParams.get('category');
  const brand = urlParams.get('brand');
  const search = urlParams.get('search');
  
  let filteredProducts = [...allProducts];
  let pageTitle = 'All Products';
  
  // Filter by category
  if (category) {
    filteredProducts = filteredProducts.filter(p => 
      p.category.toLowerCase() === category.toLowerCase()
    );
    pageTitle = `${category}'s Collection`;
  }
  
  // Filter by brand
  if (brand) {
    filteredProducts = filteredProducts.filter(p => 
      p.brand.toLowerCase() === brand.toLowerCase()
    );
    pageTitle = `${brand} Products`;
  }
  
  // Filter by search
  if (search) {
    const searchLower = search.toLowerCase();
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(searchLower) ||
      p.brand.toLowerCase().includes(searchLower) ||
      p.category.toLowerCase().includes(searchLower)
    );
    pageTitle = `Search Results for "${search}"`;
    
    // Update search input
    const searchInput = document.getElementById('searchInput') || document.querySelector('.inputSearchBar');
    if (searchInput) {
      searchInput.value = search;
    }
  }
  
  // Update page title
  const pageTitleElement = document.getElementById('categoryTitle') || document.getElementById('pageTitle');
  if (pageTitleElement) {
    pageTitleElement.textContent = pageTitle;
  }
  
  // Display products
  const container = document.getElementById('productsContainer');
  
  if (!container) return;
  
  if (filteredProducts.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align:center; padding:50px;">
        <span class="material-symbols-outlined" style="font-size:80px;color:#ccc;">search_off</span>
        <h3 style="color:#888;margin-top:20px;">No products found</h3>
        <p style="color:#aaa;">Try different keywords or browse our categories</p>
        <button onclick="window.location.href='products.html'" style="margin-top:20px;padding:12px 30px;background:#ff3f6c;color:white;border:none;border-radius:5px;cursor:pointer;font-weight:600;">View All Products</button>
      </div>
    `;
  } else {
    container.innerHTML = filteredProducts.map(product => createProductCard(product)).join('');
  }
}

function createProductCard(product) {
  return `
    <div class="productCard" onclick="viewProduct(${product.id})">
      <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x400/f0f0f0/666666?text=No+Image'">
      <div class="productInfo">
        <h3>${product.brand}</h3>
        <p class="productName">${product.name}</p>
        <div class="priceSection">
          <span class="price">₹${product.price}</span>
          <span class="originalPrice">₹${product.originalPrice}</span>
          <span class="discount">(${product.discount}% OFF)</span>
        </div>
        <div class="rating">${product.rating} ★ | ${product.reviews} reviews</div>
      </div>
    </div>
  `;
}

function loadFeaturedProducts() {
  const container = document.getElementById('featuredProductsContainer');
  const featuredProducts = allProducts.slice(0, 8);
  
  if (container) {
    container.innerHTML = featuredProducts.map(product => createProductCard(product)).join('');
  }
}

function viewProduct(productId) {
  window.location.href = `product.html?id=${productId}`;
}

// ============================================
// PRODUCT DETAIL PAGE
// ============================================

function loadProductDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get('id'));
  
  const product = allProducts.find(p => p.id === productId);
  
  if (!product) {
    document.body.innerHTML = '<div style="text-align:center;padding:100px;">Product not found</div>';
    return;
  }
  
  const container = document.getElementById('productDetails') || document.querySelector('main');
  
  container.innerHTML = `
    <div style="max-width:1200px;margin:120px auto;padding:20px;display:grid;grid-template-columns:1fr 1fr;gap:40px;">
      <div>
        <img src="${product.image}" alt="${product.name}" style="width:100%;border-radius:10px;">
      </div>
      <div>
        <h1 style="font-size:24px;color:#282c3f;font-weight:700;">${product.brand}</h1>
        <h2 style="font-size:20px;color:#535766;margin:10px 0;">${product.name}</h2>
        
        <div style="display:flex;align-items:center;gap:15px;margin:20px 0;">
          <span style="font-size:28px;font-weight:700;color:#282c3f;">₹${product.price}</span>
          <span style="font-size:20px;color:#94969f;text-decoration:line-through;">₹${product.originalPrice}</span>
          <span style="font-size:16px;color:#ff905a;font-weight:600;">(${product.discount}% OFF)</span>
        </div>
        
        ${product.rating ? `<div style="margin:10px 0;color:#535766;">★ ${product.rating} | ${product.reviews} reviews</div>` : ''}
        
        ${product.sizes ? `
          <div style="margin:30px 0;">
            <h3 style="font-size:16px;font-weight:600;margin-bottom:10px;">Select Size</h3>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              ${product.sizes.map(size => `
                <button onclick="selectSize('${size}')" class="sizeBtn" style="padding:10px 20px;border:1px solid #d4d5d9;background:white;border-radius:50px;cursor:pointer;font-weight:600;">
                  ${size}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
        
        ${product.colors ? `
          <div style="margin:30px 0;">
            <h3 style="font-size:16px;font-weight:600;margin-bottom:10px;">Select Color</h3>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              ${product.colors.map(color => `
                <button onclick="selectColor('${color}')" class="colorBtn" style="padding:10px 20px;border:1px solid #d4d5d9;background:white;border-radius:50px;cursor:pointer;font-weight:600;">
                  ${color}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
        
        <div style="display:flex;gap:15px;margin-top:40px;">
          <button onclick="addToCart(${product.id})" style="flex:1;padding:16px;background:#ff3f6c;color:white;border:none;border-radius:5px;font-size:16px;font-weight:600;cursor:pointer;">
            🛍️ ADD TO BAG
          </button>
          <button onclick="addToWishlist(${product.id})" style="padding:16px 24px;background:white;color:#282c3f;border:1px solid #d4d5d9;border-radius:5px;font-size:16px;font-weight:600;cursor:pointer;">
            ❤️ WISHLIST
          </button>
        </div>
        
        <div style="margin-top:40px;padding:20px;background:#f5f5f6;border-radius:8px;">
          <h3 style="font-size:16px;font-weight:600;margin-bottom:10px;">Product Details</h3>
          <p style="color:#535766;line-height:1.6;">
            This ${product.name} from ${product.brand} is perfect for any occasion. 
            Made with premium quality materials ensuring durability and comfort.
          </p>
        </div>
      </div>
    </div>
  `;
}

let selectedSize = '';
let selectedColor = '';

function selectSize(size) {
  selectedSize = size;
  document.querySelectorAll('.sizeBtn').forEach(btn => {
    btn.style.background = 'white';
    btn.style.borderColor = '#d4d5d9';
  });
  event.target.style.background = '#ff3f6c';
  event.target.style.color = 'white';
  event.target.style.borderColor = '#ff3f6c';
}

function selectColor(color) {
  selectedColor = color;
  document.querySelectorAll('.colorBtn').forEach(btn => {
    btn.style.background = 'white';
    btn.style.borderColor = '#d4d5d9';
  });
  event.target.style.background = '#ff3f6c';
  event.target.style.color = 'white';
  event.target.style.borderColor = '#ff3f6c';
}

// ============================================
// CART FUNCTIONS
// ============================================

function addToCart(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;
  
  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity++;
    alert(`✅ ${product.name} quantity increased to ${existingItem.quantity}!`);
  } else {
    cart.push({ 
      ...product, 
      quantity: 1,
      selectedSize: selectedSize || 'Not Selected',
      selectedColor: selectedColor || 'Not Selected'
    });
    alert(`✅ ${product.name} added to cart!`);
  }
  
  saveCartToStorage();
  
  // Reset selections
  selectedSize = '';
  selectedColor = '';
}

function removeFromCart(productId) {
  const product = cart.find(item => item.id === productId);
  if (product && confirm(`Remove ${product.name} from cart?`)) {
    cart = cart.filter(item => item.id !== productId);
    saveCartToStorage();
    displayCartItems();
  }
}

function updateQuantity(productId, change) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;
  
  item.quantity += change;
  
  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }
  
  saveCartToStorage();
  displayCartItems();
}

function updateBagCount() {
  const bagCountElement = document.getElementById('bagCount') || document.querySelector('.actionName');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  if (bagCountElement && totalItems > 0) {
    bagCountElement.textContent = `Bag (${totalItems})`;
  } else if (bagCountElement) {
    bagCountElement.textContent = 'Bag';
  }
}

function displayCartItems() {
  const container = document.getElementById('cartItems');
  
  if (!container) return;
  
  if (cart.length === 0) {
    container.innerHTML = '<div class="emptyCart" style="text-align:center;padding:50px;color:#535766;font-size:18px;">Your bag is empty. <a href="products.html" style="color:#ff3f6c;text-decoration:none;font-weight:600;">Start shopping!</a></div>';
    
    const totalElement = document.getElementById('cartTotal');
    const finalTotalElement = document.getElementById('finalTotal');
    if (totalElement) totalElement.textContent = '₹0';
    if (finalTotalElement) finalTotalElement.textContent = '₹99';
    return;
  }
  
  let totalMRP = 0;
  let totalPrice = 0;
  
  container.innerHTML = cart.map(item => {
    totalMRP += item.originalPrice * item.quantity;
    totalPrice += item.price * item.quantity;
    return `
      <div class="cartItem" style="display:grid;grid-template-columns:120px 1fr auto;gap:20px;padding:20px;background:white;border:1px solid #f0f0f0;border-radius:8px;margin-bottom:15px;">
        <img src="${item.image}" alt="${item.name}" style="width:100%;height:150px;object-fit:cover;border-radius:5px;">
        <div class="cartItemInfo">
          <h3 style="font-size:16px;color:#282c3f;margin-bottom:5px;">${item.brand}</h3>
          <p style="font-size:14px;color:#535766;margin-bottom:5px;">${item.name}</p>
          <p style="font-size:12px;color:#94969f;margin-bottom:5px;">Size: ${item.selectedSize} | Color: ${item.selectedColor}</p>
          
          <div style="display:flex;align-items:center;gap:15px;margin:10px 0;">
            <div style="display:flex;align-items:center;gap:10px;border:1px solid #d4d5d9;border-radius:5px;padding:5px;">
              <button onclick="updateQuantity(${item.id}, -1)" style="width:30px;height:30px;border:none;background:#f5f5f6;cursor:pointer;border-radius:3px;font-weight:600;">-</button>
              <span style="min-width:30px;text-align:center;font-weight:600;">${item.quantity}</span>
              <button onclick="updateQuantity(${item.id}, 1)" style="width:30px;height:30px;border:none;background:#f5f5f6;cursor:pointer;border-radius:3px;font-weight:600;">+</button>
            </div>
            <div class="price" style="font-size:18px;font-weight:700;color:#282c3f;">₹${item.price * item.quantity}</div>
          </div>
        </div>
        <button class="removeBtn" onclick="removeFromCart(${item.id})" style="padding:8px 16px;background:white;border:1px solid #ff3f6c;color:#ff3f6c;border-radius:5px;cursor:pointer;font-weight:600;height:fit-content;">Remove</button>
      </div>
    `;
  }).join('');
  
  const discount = totalMRP - totalPrice;
  const finalTotal = totalPrice + 99;
  
  const totalElement = document.getElementById('cartTotal');
  const finalTotalElement = document.getElementById('finalTotal');
  const discountElement = document.querySelector('.summaryRow:nth-child(2) span:last-child');
  
  if (totalElement) totalElement.textContent = `₹${totalMRP}`;
  if (discountElement) discountElement.textContent = `- ₹${discount}`;
  if (finalTotalElement) finalTotalElement.textContent = `₹${finalTotal}`;
}

// ============================================
// WISHLIST FUNCTIONS
// ============================================

function addToWishlist(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;
  
  const exists = wishlist.find(item => item.id === productId);
  if (exists) {
    alert('❤️ Product already in wishlist!');
    return;
  }
  
  wishlist.push(product);
  saveWishlistToStorage();
  alert(`❤️ ${product.name} added to wishlist!`);
}

function removeFromWishlist(productId) {
  const product = wishlist.find(item => item.id === productId);
  if (product && confirm(`Remove ${product.name} from wishlist?`)) {
    wishlist = wishlist.filter(item => item.id !== productId);
    saveWishlistToStorage();
    displayWishlistItems();
  }
}

function moveToCart(productId) {
  addToCart(productId);
  removeFromWishlist(productId);
}

function displayWishlistItems() {
  const container = document.getElementById('wishlistItems');
  
  if (!container) return;
  
  if (wishlist.length === 0) {
    container.innerHTML = '<div class="emptyWishlist" style="text-align:center;padding:100px 20px;color:#535766;font-size:18px;">Your wishlist is empty. <a href="products.html" style="color:#ff3f6c;text-decoration:none;font-weight:600;">Start adding!</a></div>';
    return;
  }
  
  container.innerHTML = wishlist.map(item => `
    <div class="wishlistItem" style="background:white;border:1px solid #f0f0f0;border-radius:8px;overflow:hidden;">
      <img src="${item.image}" alt="${item.name}" onclick="viewProduct(${item.id})" style="width:100%;height:350px;object-fit:cover;cursor:pointer;">
      <div class="wishlistItemInfo" style="padding:15px;">
        <h3 style="font-size:16px;color:#282c3f;margin-bottom:5px;font-weight:600;">${item.brand}</h3>
        <p style="font-size:14px;color:#535766;margin-bottom:10px;">${item.name}</p>
        <div class="price" style="font-size:18px;font-weight:700;color:#282c3f;margin-bottom:15px;">₹${item.price}</div>
        <button onclick="moveToCart(${item.id})" style="width:100%;padding:12px;margin-bottom:10px;background:#ff3f6c;color:white;border:none;border-radius:5px;font-size:14px;font-weight:600;cursor:pointer;">
          Move to Bag
        </button>
        <button onclick="removeFromWishlist(${item.id})" style="width:100%;padding:12px;background:white;color:#282c3f;border:1px solid #d4d5d9;border-radius:5px;font-size:14px;font-weight:600;cursor:pointer;">
          Remove
        </button>
      </div>
    </div>
  `).join('');
}

// ============================================
// CHECKOUT
// ============================================

function checkout() {
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }
  
  const user = getCurrentUser();
  if (!user) {
    if (confirm('Please login to continue. Go to login page?')) {
      window.location.href = 'login.html';
    }
    return;
  }
  
  const totalAmount = document.getElementById('finalTotal')?.textContent || '₹0';
  
  if (confirm(`Place order of ${totalAmount}?\n\nDelivery Address: To be added\nPayment: Cash on Delivery`)) {
    alert(`🎉 Order placed successfully!\n\nThank you for shopping with us, ${user.name}!\n\nOrder Total: ${totalAmount}\n\nYour order will be delivered in 5-7 business days.`);
    cart = [];
    saveCartToStorage();
    window.location.href = 'index.html';
  }
}

// ============================================
// CONTACT FORM
// ============================================

function handleContact(event) {
  event.preventDefault();
  
  const name = document.getElementById('contactName').value;
  const email = document.getElementById('contactEmail').value;
  const message = document.getElementById('contactMessage').value;
  
  if (name && email && message) {
    alert('✅ Thank you for contacting us! We will get back to you soon.');
    event.target.reset();
  }
}

// ============================================
// MOBILE MENU
// ============================================

function toggleMobileMenu() {
  const navBar = document.querySelector('.navBar') || document.getElementById('navBar');
  if (!navBar) return;
  
  if (navBar.style.display === 'flex' && navBar.style.position === 'absolute') {
    navBar.style.display = '';
    navBar.style.position = '';
    navBar.style.flexDirection = '';
    navBar.style.top = '';
    navBar.style.left = '';
    navBar.style.width = '';
    navBar.style.background = '';
    navBar.style.padding = '';
    navBar.style.boxShadow = '';
  } else {
    navBar.style.display = 'flex';
    navBar.style.flexDirection = 'column';
    navBar.style.position = 'absolute';
    navBar.style.top = '80px';
    navBar.style.left = '0';
    navBar.style.width = '100%';
    navBar.style.background = 'white';
    navBar.style.padding = '20px';
    navBar.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    navBar.style.zIndex = '999';
  }
}

// ============================================
// CATEGORY NAVIGATION
// ============================================

function navigateToCategory(category) {
  window.location.href = `products.html?category=${category}`;
}

// ============================================
// PAGE INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Load data from storage
  loadCartFromStorage();
  loadWishlistFromStorage();
  updateBagCount();
  checkLoginStatus();
  
  // Detect current page
  const page = window.location.pathname.split('/').pop();
  
  // Home page
  if (page === 'index.html' || page === '') {
    if (document.getElementById('featuredProductsContainer')) {
      loadFeaturedProducts();
    }
  }
  
  // Products page
  if (page === 'products.html') {
    if (document.getElementById('productsContainer')) {
      loadProductsPage();
    }
  }
  
  // Product detail page
  if (page === 'product.html') {
    loadProductDetails();
  }
  
  // Cart page
  if (page === 'cart.html') {
    if (document.getElementById('cartItems')) {
      displayCartItems();
    }
  }
  
  // Wishlist page
  if (page === 'wishlist.html') {
    if (document.getElementById('wishlistItems')) {
      displayWishlistItems();
    }
  }
  
  // Add search icon click handler
  const searchIcon = document.querySelector('.searchIcon');
  if (searchIcon) {
    searchIcon.style.cursor = 'pointer';
    searchIcon.addEventListener('click', performSearch);
  }
  
  // Add search input enter key handler
  const searchInputs = document.querySelectorAll('.inputSearchBar, #searchInput');
  searchInputs.forEach(input => {
    input.addEventListener('keypress', handleSearchEnter);
  });
  
  // Add menu icon click handler
  const menuIcon = document.querySelector('.menuIcon');
  if (menuIcon) {
    menuIcon.style.cursor = 'pointer';
    menuIcon.addEventListener('click', toggleMobileMenu);
  }
  
  // Add category navigation
  const menNav = document.getElementById('menNav');
  const womenNav = document.getElementById('womenNav');
  const kidsNav = document.getElementById('kidsNav');
  
  if (menNav) menNav.addEventListener('click', (e) => { e.preventDefault(); navigateToCategory('Men'); });
  if (womenNav) womenNav.addEventListener('click', (e) => { e.preventDefault(); navigateToCategory('Women'); });
  if (kidsNav) kidsNav.addEventListener('click', (e) => { e.preventDefault(); navigateToCategory('Kids'); });
  
  // Profile action - show logout if logged in
  const profileAction = document.getElementById('profileAction');
  if (profileAction) {
    profileAction.style.cursor = 'pointer';
    profileAction.addEventListener('click', () => {
      const user = getCurrentUser();
      if (user) {
        if (confirm(`Logged in as ${user.name}\n\nDo you want to logout?`)) {
          logout();
        }
      } else {
        window.location.href = 'login.html';
      }
    });
  }
});

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Format currency
function formatCurrency(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

// Debounce search
let searchTimeout;
function debounceSearch(func, delay = 300) {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(func, delay);
}

// Show notification
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 90px;
    right: 20px;
    padding: 15px 25px;
    background: ${type === 'success' ? '#03a685' : '#ff3f6c'};
    color: white;
    border-radius: 5px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    z-index: 10000;
    font-weight: 600;
    animation: slideIn 0.3s ease-out;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
  
  .sizeBtn:hover, .colorBtn:hover {
    background: #fff0f4 !important;
    border-color: #ff3f6c !important;
  }
  
  .removeBtn:hover {
    background: #fff0f4 !important;
  }
  
  .productCard {
    transition: transform 0.2s, box-shadow 0.2s;
  }
  
  .productCard:hover {
    transform: translateY(-5px);
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  }
`;
document.head.appendChild(style);

console.log('🛍️ Myntra Clone - App Loaded Successfully!');


// Load products from localStorage (uploaded via admin page)
function getAllProducts() {
  const stored = localStorage.getItem('myntraProducts');
  return stored ? JSON.parse(stored) : [];
}

let allProducts = getAllProducts();

// Refresh products from storage
function refreshProducts() {
  allProducts = getAllProducts();
}