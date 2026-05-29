// DOM Elements
const createListingForm = document.getElementById('createListingForm');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const priceInput = document.getElementById('price');
const categoryInput = document.getElementById('category');
const sizeInput = document.getElementById('size');
const conditionInput = document.getElementById('condition');
const locationInput = document.getElementById('location');
const imagesInput = document.getElementById('images');
const imagePreview = document.getElementById('imagePreview');
const previewImg = imagePreview ? imagePreview.querySelector('img') : null;
const createMessage = document.getElementById('createMessage');
const navLogout = document.getElementById('navLogout');

// Image preview handler
if (imagesInput && imagePreview && previewImg) {
    imagesInput.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImg.src = e.target.result;
                imagePreview.style.display = 'block';
            }
            reader.readAsDataURL(file);
        } else {
            imagePreview.style.display = 'none';
        }
    });
}

// Check if user is logged in
document.addEventListener('DOMContentLoaded', () => {
    if (!isUserLoggedIn()) {
        window.location.href = '/login';
    }
});

// Create listing form handler
createListingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validation
    if (!titleInput.value.trim() || !descriptionInput.value.trim() || !priceInput.value ||
        !categoryInput.value || !conditionInput.value || !locationInput.value.trim()) {
        showMessage('Please fill in all required fields', 'error');
        return;
    }

    try {
        // Get current user
        const user = getUser();
        
        if (!user) {
            showMessage('Please login to create a listing', 'error');
            return;
        }
        
        let imageUrl = '';
        const imageFile = imagesInput.files[0];
        
        if (imageFile) {
            showMessage('Uploading image...', 'info');
            const uploadResult = await productAPI.uploadImage(imageFile);
            if (uploadResult.success) {
                imageUrl = uploadResult.imageUrl;
            } else {
                throw new Error(uploadResult.message || 'Image upload failed');
            }
        } else {
            // Default image based on category if no image is uploaded
            const defaultImages = {
                'Men': '/images/product-1.jpg',
                'Women': '/images/product-2.jpg',
                'Kids': '/images/product-3.jpg',
                'Accessories': '/images/product-5.jpg'
            };
            imageUrl = defaultImages[categoryInput.value] || '/images/product-1.jpg';
        }
        
        const newProduct = {
            title: titleInput.value.trim(),
            description: descriptionInput.value.trim(),
            price: parseFloat(priceInput.value),
            category: categoryInput.value,
            size: sizeInput.value,
            condition: conditionInput.value,
            location: locationInput.value.trim(),
            seller: user.name,
            sellerEmail: user.email,
            sellerId: user.id,
            rating: 5,
            image: imageUrl
        };

        // Save to backend database
        const result = await productAPI.create(newProduct);
        
        if (result.success) {
            showMessage('Listing created successfully! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 1500);
        } else {
            throw new Error(result.message || 'Failed to create listing');
        }
    } catch (error) {
        showMessage(error.message || 'Error creating listing', 'error');
    }
});

// Logout handler
navLogout.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
    window.location.href = '/';
});

// Show message
function showMessage(text, type) {
    createMessage.textContent = text;
    createMessage.className = `message ${type}`;
    createMessage.style.display = 'block';
    
    // Auto-hide after 5 seconds unless it's a success/uploading message
    if (type === 'error') {
        setTimeout(() => {
            if (createMessage.textContent === text) {
                createMessage.style.display = 'none';
            }
        }, 5000);
    }
}
