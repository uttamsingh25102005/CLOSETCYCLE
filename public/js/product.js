// DOM Elements
const productDetail = document.getElementById('productDetail');
const navLogin = document.getElementById('navLogin');
const navProfile = document.getElementById('navProfile');
const navLogout = document.getElementById('navLogout');

// Get product ID from URL
function getProductIdFromURL() {
    const path = window.location.pathname;
    return path.split('/')[2];
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateNavigation();
    loadProductDetail();
});

// Update navigation based on login status
function updateNavigation() {
    if (isUserLoggedIn()) {
        navLogin.style.display = 'none';
        navProfile.style.display = 'block';
        navLogout.style.display = 'block';
        navProfile.href = '/profile';
    } else {
        navLogin.style.display = 'block';
        navProfile.style.display = 'none';
        navLogout.style.display = 'none';
    }
}

// Load product details
function loadProductDetail() {
    try {
        const productId = getProductIdFromURL();
        fetch('/data/products.json')
            .then(response => response.json())
            .then(products => {
                // Add user-created products from localStorage
                const userProducts = JSON.parse(localStorage.getItem('userListings')) || [];
                const allProducts = [...userProducts, ...products];
                
                const product = allProducts.find(p => p.id === parseInt(productId));
                if (product) {
                    displayProductDetail(product);
                } else {
                    productDetail.innerHTML = '<p>Product not found.</p>';
                }
            })
            .catch(error => {
                console.error('Error loading product:', error);
                productDetail.innerHTML = '<p>Error loading product details. Please try again.</p>';
            });
    } catch (error) {
        console.error('Error:', error);
        productDetail.innerHTML = '<p>Error loading product. Please try again.</p>';
    }
}

// Display product details
function displayProductDetail(product) {
    const mainImageUrl = product.image || '/images/placeholder.jpg';
    
    productDetail.innerHTML = `
        <div class="product-detail-content">
            <div class="product-detail-images">
                <img src="${mainImageUrl}" alt="${product.title}" class="main-image" id="mainImage">
            </div>

            <div class="product-detail-info">
                <h1>${product.title}</h1>
                <div class="price">₹${product.price.toLocaleString('en-IN')}</div>

                <div class="product-rating">
                    <span class="rating-stars">★★★★★</span>
                    <span class="rating-value">${product.rating} out of 5</span>
                </div>

                <div class="detail-specs">
                    <div class="spec-item">
                        <span class="spec-label">Category:</span>
                        <span class="spec-value">${product.category}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">Condition:</span>
                        <span class="spec-value">${product.condition}</span>
                    </div>
                    <div class="spec-item">
                        <span class="spec-label">Seller:</span>
                        <span class="spec-value">${product.seller} (${product.sellerEmail || 'no-email@example.in'})</span>
                    </div>
                </div>

                <div class="product-description">
                    <strong>Description:</strong><br>
                    ${product.description}
                </div>

                <div class="seller-info">
                    <h3>Seller Information</h3>
                    <p><strong>Name:</strong> ${product.seller}</p>
                    <p><strong>Email:</strong> ${product.sellerEmail || 'no-email@example.in'}</p>
                    <button class="contact-seller" onclick="contactSeller('${product.seller}')">Contact Seller</button>
                </div>
            </div>
        </div>
    `;
}

// Change main image
function changeMainImage(thumbnail) {
    const mainImage = document.getElementById('mainImage');
    mainImage.src = thumbnail.src;
    
    document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
    thumbnail.classList.add('active');
}

// Contact seller
function contactSeller(email) {
    alert(`You can contact the seller at: ${email}`);
}

// Logout handler
navLogout.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
    updateNavigation();
    window.location.reload();
});

// Login handler
if (navLogin) {
    navLogin.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = '/login';
    });
}
