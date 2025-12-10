# 🍎 Hammad Fruit Store - MERN Stack E-Commerce Application

A fully-featured academic-quality e-commerce application built with the MERN stack (MongoDB, Express, React, Node.js) for selling fresh fruits online.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Usage Guide](#usage-guide)

## ✨ Features

### Customer Features
- 🛒 Browse fruit catalogue with search and filter
- 🛍️ Add products to cart with quantity management
- 📦 Checkout with delivery or pickup options
- 💳 Mock payment simulation
- 📱 Fully responsive design

### Admin Features
- 🔐 Secure admin authentication (JWT)
- 📊 Product management (CRUD operations)
- 📋 Order management and viewing
- 📈 Stock availability tracking

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

## 📁 Project Structure

```
fruit-mstore/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── productController.js  # Product CRUD operations
│   │   └── orderController.js    # Order management
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication middleware
│   │   └── errorHandler.js       # Error handling
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Product.js            # Product schema
│   │   └── Order.js              # Order schema
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── productRoutes.js      # Product endpoints
│   │   └── orderRoutes.js        # Order endpoints
│   ├── utils/
│   │   └── generateToken.js      # JWT token generator
│   ├── server.js                 # Express server entry point
│   ├── package.json
│   └── .env.example              # Environment variables template
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js          # Axios configuration
│   │   │   ├── authApi.js        # Auth API calls
│   │   │   ├── productApi.js     # Product API calls
│   │   │   └── orderApi.js       # Order API calls
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Navigation bar
│   │   │   ├── ProductCard.jsx   # Product display card
│   │   │   └── LoadingSpinner.jsx # Loading indicator
│   │   ├── context/
│   │   │   └── CartContext.jsx   # Cart state management
│   │   ├── pages/
│   │   │   ├── Catalogue.jsx     # Product listing page
│   │   │   ├── Cart.jsx          # Shopping cart page
│   │   │   ├── Checkout.jsx      # Checkout page
│   │   │   ├── AdminLogin.jsx    # Admin login page
│   │   │   ├── AdminProducts.jsx # Product management
│   │   │   └── AdminOrders.jsx   # Order management
│   │   ├── App.jsx               # Main app component
│   │   ├── main.jsx              # React entry point
│   │   └── index.css             # Global styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables:**
   Edit `.env` file with your MongoDB connection string and JWT secret:
   ```env
   MONGODB_URI=mongodb://localhost:27017/fruit_mstore
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   PORT=5000
   NODE_ENV=development
   ```

5. **Start MongoDB:**
   Make sure MongoDB is running on your system. If using MongoDB Atlas, update the `MONGODB_URI` accordingly.

6. **Start the backend server:**
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

   The server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:3000`

### Creating Admin User

To create an admin user, you can use MongoDB Compass, MongoDB shell, or create a simple script:

**Using MongoDB Shell:**
```javascript
use fruit_mstore
db.users.insertOne({
  name: "Admin User",
  email: "admin@fruitstore.com",
  passwordHash: "$2a$10$YourHashedPasswordHere", // Use bcrypt to hash password
  role: "admin"
})
```

**Or create a seed script** (recommended):
Create `backend/scripts/seedAdmin.js`:
```javascript
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();
connectDB();

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@fruitstore.com' });
    
    if (adminExists) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@fruitstore.com',
      passwordHash: 'admin123', // Will be hashed automatically
      role: 'admin',
    });

    console.log('Admin user created successfully:', admin.email);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
```

Run with: `node backend/scripts/seedAdmin.js`

**Default Admin Credentials:**
- Email: `admin@fruitstore.com`
- Password: `admin123` (change this in production!)

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login

### Products
- `GET /api/products` - Get all products (with optional query params: search, category, inStock)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders (Admin only)

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  passwordHash: String (required, min 6 chars),
  role: String (enum: ['admin', 'customer'], default: 'customer'),
  createdAt: Date,
  updatedAt: Date
}
```

### Product Model
```javascript
{
  name: String (required),
  price: Number (required, min: 0),
  qtyAvailable: Number (required, min: 0),
  description: String,
  category: String (enum: ['citrus', 'berry', 'tropical', 'stone', 'pome', 'other']),
  imageUrl: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Order Model
```javascript
{
  userId: ObjectId (ref: User),
  items: [{
    productId: ObjectId (ref: Product),
    qty: Number (required, min: 1),
    price: Number (required, min: 0)
  }],
  subtotal: Number (required, min: 0),
  total: Number (required, min: 0),
  addressType: String (enum: ['delivery', 'pickup']),
  addressFields: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    phone: String
  },
  paymentStatus: String (enum: ['pending', 'completed', 'failed'], default: 'pending'),
  createdAt: Date,
  updatedAt: Date
}
```

## 📖 Usage Guide

### For Customers

1. **Browse Products:**
   - Visit the homepage to see all available fruits
   - Use the search bar to find specific products
   - Filter by category or stock availability

2. **Add to Cart:**
   - Click "Add to Cart" on any product
   - View cart by clicking the cart icon in the navbar
   - Adjust quantities or remove items

3. **Checkout:**
   - Click "Proceed to Checkout" from the cart page
   - Choose delivery or pickup option
   - If delivery, fill in address details
   - Complete the order (mock payment)

### For Admins

1. **Login:**
   - Navigate to `/admin/login`
   - Enter admin credentials

2. **Manage Products:**
   - Go to `/admin/products`
   - Add new products with details
   - Edit existing products
   - Delete products
   - View stock levels

3. **View Orders:**
   - Go to `/admin/orders`
   - View all customer orders
   - See order details, addresses, and payment status

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected admin routes
- Input validation
- CORS configuration
- Error handling middleware

## 🎨 UI/UX Features

- Modern, clean design with Tailwind CSS
- Responsive layout for all devices
- Toast notifications for user feedback
- Loading states for async operations
- Sticky navigation bar
- Elegant card-based product display
- Step-based checkout process

## 📝 Notes

- This is a demo application with mock payment
- No real payment processing is implemented
- Cart persists in localStorage
- Admin authentication is required for protected routes
- Stock is automatically updated when orders are placed

## 🐛 Troubleshooting

**Backend won't start:**
- Check if MongoDB is running
- Verify `.env` file exists and has correct values
- Check if port 5000 is available

**Frontend won't start:**
- Ensure Node.js version is 16+
- Delete `node_modules` and reinstall dependencies
- Check if port 3000 is available

**Database connection issues:**
- Verify MongoDB URI in `.env`
- Check MongoDB service status
- Ensure network connectivity for MongoDB Atlas

## 📄 License

This project is created for academic purposes.

---

**Built with ❤️ using the MERN Stack**

# Fruit-Store
# Fruit-Store
# Fruit-Store
