# ClothesHub - C2C Clothing Marketplace

A complete customer-to-customer (C2C) clothing marketplace platform similar to OLX, built with vanilla HTML, CSS, JavaScript frontend and Node.js/Express backend.

## Features

- **User Authentication**: Register and login with JWT-based authentication
- **Product Listing**: Create listings with multiple images, detailed descriptions
- **Search & Filter**: Search by title, filter by category, price, size, and condition
- **Product Details**: View full product information and seller contact
- **User Profile**: Manage your listings, view purchase history
- **Image Upload**: Upload multiple images to Cloudinary
- **Responsive Design**: Mobile-friendly interface

## Tech Stack

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript (ES6+)

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Multer for file uploads
- Cloudinary for image storage

## Folder Structure

```
Root/
│
├── public/ (Frontend)
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── api.js (API utilities)
│   │   ├── home.js (Homepage logic)
│   │   ├── login.js
│   │   ├── register.js
│   │   ├── create-listing.js
│   │   ├── product.js
│   │   └── profile.js
│   ├── images/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── profile.html
│   ├── create-listing.html
│   └── product.html
│
├── server/
│   ├── controllers/ (Route controllers - optional for expansion)
│   ├── models/
│   │   ├── User.js
│   │   └── Product.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   └── users.js
│   ├── middleware/
│   │   └── auth.js
│   ├── config/
│   │   └── cloudinary.js
│   └── server.js
│
├── .env
├── .env.example
├── package.json
└── README.md
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Cloudinary account (for image uploads)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd c2c-clothing-marketplace
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Copy `.env.example` to `.env`
   - Update the following variables:
     ```
     MONGODB_URI=your_mongodb_connection_string
     JWT_SECRET=your_secret_key
     CLOUDINARY_CLOUD_NAME=your_cloud_name
     CLOUDINARY_API_KEY=your_api_key
     CLOUDINARY_API_SECRET=your_api_secret
     ```

4. **Start MongoDB**
   ```bash
   mongod
   ```

5. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Open browser and go to `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product (requires auth)
- `PUT /api/products/:id` - Update product (owner only)
- `DELETE /api/products/:id` - Delete product (owner only)

### User
- `GET /api/users/profile` - Get user profile and listings (requires auth)

## Features in Detail

### 1. Authentication
- User registration with email and password
- Login with JWT token storage
- Password hashing with bcryptjs
- Protected routes for authenticated users

### 2. Product Management
- Create listings with title, description, price
- Upload up to 5 images per listing
- Categorize products (Men, Women, Kids, Accessories)
- Set size and condition
- Specify location

### 3. Search & Filter
- Search by product title
- Filter by:
  - Category
  - Price range
  - Size
  - Condition

### 4. User Profile
- View all your listings
- Edit listings
- Delete listings
- View profile information

## Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Protected API routes
- Authorization checks (only owner can edit/delete)
- Input validation

## Future Enhancements

- Payment integration (Stripe, PayPal)
- Messaging system between buyers and sellers
- Product reviews and ratings
- Wishlist functionality
- Advanced search with location-based results
- Email notifications
- Admin dashboard
- Seller verification system

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check connection string in `.env`

### Cloudinary Upload Error
- Verify Cloudinary credentials
- Check API keys are correct

### CORS Issues
- Ensure server is running on http://localhost:5000
- Check API calls use correct endpoints

## License

MIT License

## Support

For issues or questions, please contact the development team.
