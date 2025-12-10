# 🚀 Quick Start Guide

Get Hammad Fruit Store up and running in 5 minutes!

## Prerequisites Check

- ✅ Node.js installed (v16+)
- ✅ MongoDB running locally or MongoDB Atlas account

## Step-by-Step Setup

### 1. Backend Setup (Terminal 1)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env file with your MongoDB URI
# For local MongoDB: mongodb://localhost:27017/fruit_mstore
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/fruit_mstore

# Start the server
npm start
```

Backend will run on `http://localhost:5000`

### 2. Frontend Setup (Terminal 2)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3000`

### 3. Seed Database (Optional - Terminal 3)

```bash
# Create admin user
cd backend
node scripts/seedAdmin.js

# Create sample products
node scripts/seedProducts.js
```

**Default Admin Credentials:**
- Email: `admin@fruitstore.com`
- Password: `admin123`

## 🎉 You're Ready!

1. Open `http://localhost:3000` in your browser
2. Browse the fruit catalogue
3. Add items to cart
4. Complete checkout
5. Login as admin at `/admin/login` to manage products

## Troubleshooting

**MongoDB Connection Error:**
- Make sure MongoDB is running: `mongod` or check MongoDB service
- Verify connection string in `.env` file

**Port Already in Use:**
- Backend: Change `PORT` in `.env` file
- Frontend: Change port in `vite.config.js`

**Module Not Found:**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

---

Happy coding! 🍎

