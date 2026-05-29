// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const categoryFilter = document.getElementById('categoryFilter');
const minPrice = document.getElementById('minPrice');
const maxPrice = document.getElementById('maxPrice');
const sizeFilter = document.getElementById('sizeFilter');
const conditionFilter = document.getElementById('conditionFilter');
const filterBtn = document.getElementById('filterBtn');
const productsGrid = document.getElementById('productsGrid');
const navLogin = document.getElementById('navLogin');
const navRegister = document.getElementById('navRegister');
const navMessages = document.getElementById('navMessages');
const navProfile = document.getElementById('navProfile');
const navLogout = document.getElementById('navLogout');
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateNavigation();
    loadProducts();
    
    // Check if a product is being viewed
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('product');
    if (productId) {
        showProductDetail(productId);
    }
});

// Update navigation based on login status
function updateNavigation() {
    if (isUserLoggedIn()) {
        navLogin.style.display = 'none';
        navRegister.style.display = 'none';
        navMessages.style.display = 'block';
        navProfile.style.display = 'block';
        navLogout.style.display = 'block';

        navProfile.href = '/profile';
    } else {
        navLogin.style.display = 'block';
        navRegister.style.display = 'block';
        navMessages.style.display = 'none';
        navProfile.style.display = 'none';
        navLogout.style.display = 'none';
    }
}

// Load products from database
let allProducts = [];

function loadProducts(filters = {}) {
    productAPI.getAll(filters)
        .then(data => {
            allProducts = data;
            filterAndDisplayProducts(filters);
        })
        .catch(error => {
            console.error('Error loading products:', error);
            productsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">Error loading products. Please try again.</p>';
        });
}

// Filter and display products
function filterAndDisplayProducts(filters = {}) {
    let filteredProducts = allProducts;
    
    if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        filteredProducts = filteredProducts.filter(p => 
            p.title.toLowerCase().includes(searchTerm) || 
            p.description.toLowerCase().includes(searchTerm)
        );
    }
    
    if (filters.category && filters.category !== '') {
        filteredProducts = filteredProducts.filter(p => p.category === filters.category);
    }
    
    if (filters.minPrice) {
        filteredProducts = filteredProducts.filter(p => p.price >= parseInt(filters.minPrice));
    }
    
    if (filters.maxPrice) {
        filteredProducts = filteredProducts.filter(p => p.price <= parseInt(filters.maxPrice));
    }
    
    if (filters.condition && filters.condition !== '') {
        filteredProducts = filteredProducts.filter(p => p.condition === filters.condition);
    }
    
    displayProducts(filteredProducts);
}

// Display products
function displayProducts(products) {
    if (products.length === 0) {
        productsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No products found.</p>';
        return;
    }

    productsGrid.innerHTML = products.map(product => `
        <div class="product-card" onclick="goToProduct('${product.id}')">
            <img src="${product.image || '/images/product-1.jpg'}" alt="${product.title}" class="product-image" onerror="this.src='/images/product-1.jpg'">
            <div class="product-info">
                <div class="product-title">${product.title}</div>
                <div class="product-price">₹${product.price.toLocaleString('en-IN')}</div>
                <div class="product-seller">${product.seller} (${product.sellerEmail || 'no-email@example.in'})</div>
                <span class="product-category">${product.category}</span>
            </div>
        </div>
    `).join('');
}

// Go to product details
function goToProduct(id) {
    window.location.href = `/?product=${id}`;
}

// Search handler
searchBtn.addEventListener('click', () => {
    const search = searchInput.value.trim();
    filterAndDisplayProducts({ search });
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const search = searchInput.value.trim();
        filterAndDisplayProducts({ search });
    }
});

// Filter handler
filterBtn.addEventListener('click', () => {
    const filters = {
        search: searchInput.value.trim(),
        category: categoryFilter.value,
        minPrice: minPrice.value,
        maxPrice: maxPrice.value,
        condition: conditionFilter.value
    };
    filterAndDisplayProducts(filters);
});

// Modal handlers
navLogin.addEventListener('click', (e) => {
    e.preventDefault();
    loginModal.style.display = 'flex';
});

navRegister.addEventListener('click', (e) => {
    e.preventDefault();
    registerModal.style.display = 'flex';
});

// Close modals
const loginClose = document.getElementById('loginClose');
const registerClose = document.getElementById('registerClose');

loginClose.addEventListener('click', () => {
    loginModal.style.display = 'none';
});

registerClose.addEventListener('click', () => {
    registerModal.style.display = 'none';
});

// Modal login form handler
const modalLoginForm = document.getElementById('modalLoginForm');
const modalLoginMessage = document.getElementById('modalLoginMessage');

if (modalLoginForm) {
    modalLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('modalEmail').value.trim();
        const password = document.getElementById('modalPassword').value;
        
        if (!email || !password) {
            showModalMessage('Please fill in all fields', 'error', modalLoginMessage);
            return;
        }
        
        try {
            const response = await authAPI.login(email, password);
            setToken(response.token);
            setUser(response.user);
            
            showModalMessage('Login successful! Redirecting...', 'success', modalLoginMessage);
            
            setTimeout(() => {
                loginModal.style.display = 'none';
                updateNavigation();
                location.reload();
            }, 1000);
        } catch (error) {
            showModalMessage(error.message || 'Login failed', 'error', modalLoginMessage);
        }
    });
}

// Modal register form handler
const modalRegisterForm = document.getElementById('modalRegisterForm');
const modalRegisterMessage = document.getElementById('modalRegisterMessage');

if (modalRegisterForm) {
    modalRegisterForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('modalRegName').value.trim();
        const email = document.getElementById('modalRegEmail').value.trim();
        const password = document.getElementById('modalRegPassword').value;
        const phone = document.getElementById('modalRegPhone').value.trim();
        const location = document.getElementById('modalRegLocation').value.trim();
        
        if (!name || !email || !password) {
            showModalMessage('Please fill in all required fields', 'error', modalRegisterMessage);
            return;
        }
        
        if (password.length < 6) {
            showModalMessage('Password must be at least 6 characters', 'error', modalRegisterMessage);
            return;
        }
        
        try {
            const response = await authAPI.register(name, email, password, location, phone);
            setToken(response.token);
            setUser(response.user);
            
            showModalMessage('Registration successful! Redirecting...', 'success', modalRegisterMessage);
            
            setTimeout(() => {
                registerModal.style.display = 'none';
                updateNavigation();
                location.reload();
            }, 1000);
        } catch (error) {
            showModalMessage(error.message || 'Registration failed', 'error', modalRegisterMessage);
        }
    });
}

// Switch between login and register
const switchToRegister = document.getElementById('switchToRegister');
const switchToLogin = document.getElementById('switchToLogin');

if (switchToRegister) {
    switchToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        loginModal.style.display = 'none';
        registerModal.style.display = 'flex';
    });
}

if (switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        registerModal.style.display = 'none';
        loginModal.style.display = 'flex';
    });
}

// Show message helper
function showModalMessage(text, type, element) {
    element.textContent = text;
    element.className = type === 'error' ? 'error-message' : 'success-message';
    element.style.color = type === 'error' ? '#d32f2f' : '#388e3c';
}

window.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        loginModal.style.display = 'none';
    }
    if (e.target === registerModal) {
        registerModal.style.display = 'none';
    }
});

// Logout handler
navLogout.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
    updateNavigation();
    window.location.reload();
});

// Product Detail Modal
const productDetailModal = document.getElementById('productDetailModal');
const productDetailClose = document.getElementById('productDetailClose');

if (productDetailClose) {
    productDetailClose.addEventListener('click', () => {
        productDetailModal.style.display = 'none';
        // Clear URL parameter
        window.history.replaceState({}, document.title, '/');
    });
}

window.addEventListener('click', (e) => {
    if (e.target === productDetailModal) {
        productDetailModal.style.display = 'none';
        window.history.replaceState({}, document.title, '/');
    }
});

// Show product detail in modal
async function showProductDetail(productId) {
    try {
        const response = await fetch('/data/products.json');
        let products = await response.json();
        
        // Add user-created products
        const userProducts = JSON.parse(localStorage.getItem('userListings')) || [];
        products = [...products, ...userProducts];
        
        const product = products.find(p => p.id === parseInt(productId));
        
        if (!product) {
            console.log('[v0] Product not found with ID:', productId);
            alert('Product not found');
            return;
        }
        
        displayProductDetailModal(product);
        productDetailModal.style.display = 'flex';
    } catch (error) {
        console.error('Error loading product:', error);
        alert('Error loading product details');
    }
}

// Display product in modal
function displayProductDetailModal(product) {
    const productDetailContent = document.getElementById('productDetailContent');
    
    productDetailContent.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px;">
            <div>
                <img src="${product.image || '/images/product-1.jpg'}" alt="${product.title}" style="width: 100%; height: auto; border-radius: 8px; object-fit: cover;" onerror="this.src='/images/product-1.jpg'">
            </div>
            
            <div>
                <h1 style="font-size: 28px; margin: 0 0 10px 0; color: var(--text-color);">${product.title}</h1>
                
                <div style="font-size: 32px; font-weight: bold; color: var(--primary-color); margin: 15px 0;">₹${product.price.toLocaleString('en-IN')}</div>
                
                <div style="display: flex; gap: 15px; margin: 20px 0;">
                    <div style="flex: 1; padding: 12px; background: #f5f5f5; border-radius: 6px;">
                        <div style="font-size: 12px; color: #666; margin-bottom: 5px;">CATEGORY</div>
                        <div style="font-size: 14px; font-weight: 600;">${product.category}</div>
                    </div>
                    <div style="flex: 1; padding: 12px; background: #f5f5f5; border-radius: 6px;">
                        <div style="font-size: 12px; color: #666; margin-bottom: 5px;">CONDITION</div>
                        <div style="font-size: 14px; font-weight: 600;">${product.condition}</div>
                    </div>
                    <div style="flex: 1; padding: 12px; background: #f5f5f5; border-radius: 6px;">
                        <div style="font-size: 12px; color: #666; margin-bottom: 5px;">RATING</div>
                        <div style="font-size: 14px; font-weight: 600;">★ ${product.rating}/5</div>
                    </div>
                </div>
                
                <div style="margin: 25px 0; padding: 15px; background: #f9f9f9; border-radius: 6px;">
                    <h3 style="margin: 0 0 10px 0; font-size: 16px;">Description</h3>
                    <p style="margin: 0; color: #555; line-height: 1.6;">${product.description}</p>
                </div>
                
                <div style="margin: 25px 0; padding: 15px; background: #fff3e0; border-radius: 6px; border-left: 4px solid var(--primary-color);">
                    <h3 style="margin: 0 0 10px 0; font-size: 16px;">Seller Information</h3>
                    <p style="margin: 5px 0; color: #333;"><strong>Name:</strong> ${product.seller}</p>
                </div>
                
                <button onclick="openContactSellerModal(${JSON.stringify(product).replace(/"/g, '&quot;')})" style="width: 100%; padding: 14px; background-color: var(--primary-color); color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px; font-weight: 600; margin-top: 15px;">Contact Seller & Buy</button>
            </div>
        </div>
    `;
}

// Contact Seller Modal
const contactSellerModal = document.getElementById('contactSellerModal');
const contactSellerClose = document.getElementById('contactSellerClose');

if (contactSellerClose) {
    contactSellerClose.addEventListener('click', () => {
        contactSellerModal.style.display = 'none';
    });
}

window.addEventListener('click', (e) => {
    if (e.target === contactSellerModal) {
        contactSellerModal.style.display = 'none';
    }
});

// Open contact seller modal
function openContactSellerModal(product) {
    if (!isUserLoggedIn()) {
        alert('Please login to contact sellers');
        loginModal.style.display = 'flex';
        return;
    }
    
    const contactSellerContent = document.getElementById('contactSellerContent');
    const currentUser = getUser();
    
    contactSellerContent.innerHTML = `
        <div style="padding: 20px 0;">
            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <h3 style="margin: 0 0 15px 0; color: var(--text-color);">Seller Details</h3>
                <p style="margin: 8px 0;"><strong>Name:</strong> ${product.seller}</p>
                <p style="margin: 8px 0;"><strong>Product:</strong> ${product.title}</p>
                <p style="margin: 8px 0;"><strong>Price:</strong> ₹${product.price.toLocaleString('en-IN')}</p>
            </div>
            
            <form id="contactForm" style="display: flex; flex-direction: column; gap: 15px;">
                <div>
                    <label style="display: block; margin-bottom: 8px; font-weight: 500;">Your Name</label>
                    <input type="text" value="${currentUser.name}" readonly style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; background: #f9f9f9;">
                </div>
                
                <div>
                    <label style="display: block; margin-bottom: 8px; font-weight: 500;">Your Email</label>
                    <input type="email" value="${currentUser.email}" readonly style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; background: #f9f9f9;">
                </div>
                
                <div>
                    <label style="display: block; margin-bottom: 8px; font-weight: 500;">Your Message *</label>
                    <textarea id="contactMessage" placeholder="Hi, I'm interested in this product. Are you available?" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-family: inherit; min-height: 100px; resize: vertical;"></textarea>
                </div>
                
                <button type="submit" style="padding: 12px; background-color: var(--primary-color); color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px; font-weight: 600;">Send Message & Contact Seller</button>
            </form>
        </div>
    `;
    
    // Handle form submission
    const contactForm = document.getElementById('contactForm');
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const message = document.getElementById('contactMessage').value.trim();
        
        if (!message) {
            alert('Please enter a message');
            return;
        }
        
        // Save message to localStorage
        const messages = JSON.parse(localStorage.getItem('messages')) || [];
        messages.push({
            id: Date.now(),
            from: currentUser.name,
            fromEmail: currentUser.email,
            to: product.seller,
            productId: product.id,
            productTitle: product.title,
            message: message,
            timestamp: new Date().toISOString(),
            read: false
        });
        localStorage.setItem('messages', JSON.stringify(messages));
        
        alert(`Message sent to ${product.seller}! They will contact you soon at ${currentUser.email}`);
        contactSellerModal.style.display = 'none';
    });
    
    contactSellerModal.style.display = 'flex';
}
