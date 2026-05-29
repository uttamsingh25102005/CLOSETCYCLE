// Utility function to check if user is logged in
function isUserLoggedIn() {
    return localStorage.getItem('token') !== null;
}

// Get stored token
function getToken() {
    return localStorage.getItem('token');
}

// Store token
function setToken(token) {
    localStorage.setItem('token', token);
}

// Store user info
function setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
}

// Get stored user info
function getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

// Auth APIs - Server-side implementation
const authAPI = {
    register: async (name, email, password, location, phone) => {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password, location, phone })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Registration failed');
            return result;
        } catch (error) {
            console.error('Error during registration:', error);
            throw error;
        }
    },

    login: async (email, password) => {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Login failed');
            return result;
        } catch (error) {
            console.error('Error during login:', error);
            throw error;
        }
    }
};

// Admin APIs
const adminAPI = {
    getAllUsers: async () => {
        try {
            const response = await fetch('/api/admin/users');
            if (!response.ok) throw new Error('Failed to fetch users');
            return await response.json();
        } catch (error) {
            console.error('Error fetching users:', error);
            throw error;
        }
    },

    deleteUser: async (id) => {
        try {
            const response = await fetch(`/api/admin/users/${id}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Failed to delete user');
            return result;
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }
};

// Product APIs - Working with local JSON database
const productAPI = {
    getAll: async (filters = {}) => {
        try {
            const response = await fetch('/api/products');
            let products = await response.json();
            
            let filtered = products;
            
            if (filters.search) {
                const searchTerm = filters.search.toLowerCase();
                filtered = filtered.filter(p => 
                    p.title.toLowerCase().includes(searchTerm) ||
                    p.description.toLowerCase().includes(searchTerm)
                );
            }
            
            if (filters.category && filters.category !== '') {
                filtered = filtered.filter(p => p.category === filters.category);
            }
            
            if (filters.minPrice) {
                filtered = filtered.filter(p => p.price >= parseInt(filters.minPrice));
            }
            
            if (filters.maxPrice) {
                filtered = filtered.filter(p => p.price <= parseInt(filters.maxPrice));
            }
            
            if (filters.condition && filters.condition !== '') {
                filtered = filtered.filter(p => p.condition === filters.condition);
            }
            
            return filtered;
        } catch (error) {
            console.error('Error fetching products:', error);
            throw new Error('Failed to load products');
        }
    },

    getById: async (id) => {
        try {
            const response = await fetch(`/api/products/${id}`);
            if (!response.ok) throw new Error('Product not found');
            return await response.json();
        } catch (error) {
            console.error('Error fetching product:', error);
            throw error;
        }
    },

    create: async (productData) => {
        try {
            const response = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating product:', error);
            throw error;
        }
    },

    delete: async (id) => {
        try {
            const response = await fetch(`/api/products/${id}`, {
                method: 'DELETE'
            });
            return await response.json();
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error;
        }
    },

    uploadImage: async (file) => {
        try {
            const formData = new FormData();
            formData.append('image', file);
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });
            return await response.json();
        } catch (error) {
            console.error('Error uploading image:', error);
            throw error;
        }
    }
};

// User APIs
const userAPI = {
    getProfile: async () => {
        const user = getUser();
        if (!user) return { user: null, listings: [] };
        
        try {
            const response = await fetch('/api/products');
            const allListings = await response.json();
            const userListings = allListings.filter(l => l.sellerId === user.id);
            
            return {
                user: user,
                listings: userListings
            };
        } catch (error) {
            console.error('Error fetching user profile listings:', error);
            return { user, listings: [] };
        }
    }
};
