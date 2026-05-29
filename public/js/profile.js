// DOM Elements
const userInfo = document.getElementById('userInfo');
const myListings = document.getElementById('myListings');
const navLogout = document.getElementById('navLogout');

// Check if user is logged in
document.addEventListener('DOMContentLoaded', () => {
    if (!isUserLoggedIn()) {
        window.location.href = '/login';
    } else {
        loadProfile();
    }
});

// Load user profile
async function loadProfile() {
    try {
        const profileData = await userAPI.getProfile();
        displayProfile(profileData);
    } catch (error) {
        console.error('Error loading profile:', error);
        userInfo.innerHTML = '<p>Error loading profile. Please try again.</p>';
    }
}

// Display profile
function displayProfile(data) {
    const { user, listings } = data;

    // Display user info
    userInfo.innerHTML = `
        <p><strong>Name:</strong> ${user.name}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Location:</strong> ${user.location || 'Not provided'}</p>
        <p><strong>Phone:</strong> ${user.phone || 'Not provided'}</p>
        <p><strong>Member Since:</strong> ${new Date(user.createdAt).toLocaleDateString()}</p>
    `;

    // Display listings
    if (listings.length === 0) {
        myListings.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">You haven\'t created any listings yet. <a href="/create-listing" style="color: var(--primary-color);">Create one now</a></p>';
        return;
    }

    myListings.innerHTML = listings.map(listing => `
        <div class="listing-item">
            <img src="${listing.image || (listing.images && listing.images[0]) || '/images/product-1.jpg'}" alt="${listing.title}" class="listing-image" onerror="this.src='/images/product-1.jpg'">
            <div class="listing-info">
                <div class="listing-title">${listing.title}</div>
                <div class="listing-price">₹${listing.price.toLocaleString('en-IN')}</div>
                <div class="listing-actions">
                    <button class="btn-edit" onclick="editListing('${listing.id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteListing('${listing.id}')">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Edit listing
function editListing(id) {
    alert('Edit functionality coming soon! Listing ID: ' + id);
    // In a full implementation, this would open an edit form
}

// Delete listing
async function deleteListing(id) {
    if (!confirm('Are you sure you want to delete this listing?')) {
        return;
    }

    try {
        const result = await productAPI.delete(id);
        
        if (result.success) {
            alert('Listing deleted successfully!');
            loadProfile();
        } else {
            throw new Error(result.message || 'Failed to delete listing');
        }
    } catch (error) {
        alert('Error deleting listing: ' + error.message);
    }
}

// Logout handler
navLogout.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
    window.location.href = '/';
});
