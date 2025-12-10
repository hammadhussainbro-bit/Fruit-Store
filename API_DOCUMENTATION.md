# 📡 API Documentation

Complete API endpoint reference for Hammad Fruit Store backend.

## Base URL
```
http://localhost:5000/api
```

## Authentication

All admin endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### POST /api/auth/login
Admin login endpoint.

**Request Body:**
```json
{
  "email": "admin@fruitstore.com",
  "password": "admin123"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Admin User",
      "email": "admin@fruitstore.com",
      "role": "admin"
    }
  }
}
```

**Response (Error - 401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

## 🍎 Product Endpoints

### GET /api/products
Get all products with optional filters.

**Query Parameters:**
- `search` (string, optional) - Search in name and description
- `category` (string, optional) - Filter by category (citrus, berry, tropical, stone, pome, other)
- `inStock` (boolean, optional) - Filter by stock availability (true/false)

**Example:**
```
GET /api/products?search=apple&category=pome&inStock=true
```

**Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Fresh Apples",
      "price": 2.99,
      "qtyAvailable": 50,
      "description": "Crisp and juicy red apples",
      "category": "pome",
      "imageUrl": "https://example.com/apple.jpg",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### GET /api/products/:id
Get single product by ID.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Fresh Apples",
    "price": 2.99,
    "qtyAvailable": 50,
    "description": "Crisp and juicy red apples",
    "category": "pome",
    "imageUrl": "https://example.com/apple.jpg"
  }
}
```

**Response (404):**
```json
{
  "success": false,
  "message": "Product not found"
}
```

### POST /api/products
Create new product. **Admin only.**

**Request Body:**
```json
{
  "name": "Fresh Apples",
  "price": 2.99,
  "qtyAvailable": 50,
  "description": "Crisp and juicy red apples",
  "category": "pome",
  "imageUrl": "https://example.com/apple.jpg"
}
```

**Required Fields:**
- `name` (string)
- `price` (number, min: 0)
- `qtyAvailable` (number, min: 0)

**Optional Fields:**
- `description` (string)
- `category` (string, enum: citrus, berry, tropical, stone, pome, other)
- `imageUrl` (string)

**Response (201):**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Fresh Apples",
    "price": 2.99,
    "qtyAvailable": 50,
    "description": "Crisp and juicy red apples",
    "category": "pome",
    "imageUrl": "https://example.com/apple.jpg"
  }
}
```

### PUT /api/products/:id
Update product. **Admin only.**

**Request Body:** (All fields optional)
```json
{
  "name": "Updated Apple Name",
  "price": 3.49,
  "qtyAvailable": 45
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Updated Apple Name",
    "price": 3.49,
    "qtyAvailable": 45
  }
}
```

### DELETE /api/products/:id
Delete product. **Admin only.**

**Response (200):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

## 📦 Order Endpoints

### POST /api/orders
Create new order.

**Request Body:**
```json
{
  "items": [
    {
      "productId": "507f1f77bcf86cd799439011",
      "qty": 2,
      "price": 2.99
    }
  ],
  "addressType": "delivery",
  "addressFields": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "phone": "555-1234"
  }
}
```

**Required Fields:**
- `items` (array) - At least one item required
  - `productId` (string) - Valid MongoDB ObjectId
  - `qty` (number, min: 1)
  - `price` (number, min: 0)
- `addressType` (string, enum: "delivery" | "pickup")

**Conditional Fields:**
- If `addressType` is "delivery", `addressFields` is required:
  - `street` (string)
  - `city` (string)
  - `state` (string)
  - `zipCode` (string)
  - `phone` (string)

**Response (201):**
```json
{
  "success": true,
  "message": "Order created successfully. Payment completed.",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "userId": null,
    "items": [
      {
        "productId": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "Fresh Apples",
          "imageUrl": "https://example.com/apple.jpg"
        },
        "qty": 2,
        "price": 2.99
      }
    ],
    "subtotal": 5.98,
    "total": 5.98,
    "addressType": "delivery",
    "addressFields": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "phone": "555-1234"
    },
    "paymentStatus": "completed",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Response (400 - Insufficient Stock):**
```json
{
  "success": false,
  "message": "Insufficient stock for Fresh Apples. Available: 10, Requested: 20"
}
```

### GET /api/orders
Get all orders. **Admin only.**

**Response (200):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "userId": {
        "_id": "507f1f77bcf86cd799439013",
        "name": "Customer Name",
        "email": "customer@example.com"
      },
      "items": [
        {
          "productId": {
            "_id": "507f1f77bcf86cd799439011",
            "name": "Fresh Apples",
            "imageUrl": "https://example.com/apple.jpg"
          },
          "qty": 2,
          "price": 2.99
        }
      ],
      "subtotal": 5.98,
      "total": 5.98,
      "addressType": "delivery",
      "addressFields": {
        "street": "123 Main St",
        "city": "New York",
        "state": "NY",
        "zipCode": "10001",
        "phone": "555-1234"
      },
      "paymentStatus": "completed",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

## ❌ Error Responses

All endpoints may return these error responses:

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "No token provided. Access denied."
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. Admin privileges required."
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (development only)"
}
```

---

## 🔄 Status Codes Summary

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## 📝 Notes

- All timestamps are in ISO 8601 format
- Product prices are in USD (numbers, not strings)
- Stock quantities are automatically decremented when orders are placed
- Payment is always simulated as successful (mock payment)
- JWT tokens expire after 7 days

