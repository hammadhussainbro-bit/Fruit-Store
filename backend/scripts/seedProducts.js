/**
 * Seed Products Script
 * Creates sample fruit products for testing
 * 
 * Usage: node backend/scripts/seedProducts.js
 */

import Product from '../models/Product.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const sampleProducts = [
  {
    name: 'Fresh Apples',
    price: 303.19,
    unit: 'per kg',
    qtyAvailable: 50,
    description: 'Crisp and juicy red apples, perfect for snacking',
    category: 'pome',
    imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop',
  },
  {
    name: 'Sweet Oranges',
    price: 227.09,
    unit: 'per kg',
    qtyAvailable: 40,
    description: 'Sweet and tangy oranges, rich in vitamin C',
    category: 'citrus',
    imageUrl: 'https://images.unsplash.com/photo-1580052614034-c55d20bfee3b?w=400&h=400&fit=crop',
  },
  {
    name: 'Fresh Strawberries',
    price: 800.00,
    unit: 'per 250g',
    qtyAvailable: 30,
    description: 'Sweet and juicy strawberries, perfect for desserts',
    category: 'berry',
    imageUrl: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&h=400&fit=crop',
  },
  {
    name: 'Ripe Bananas',
    price: 220.00,
    unit: 'per dozen',
    qtyAvailable: 60,
    description: 'Perfectly ripe bananas, great for smoothies',
    category: 'tropical',
    imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop',
  },
  {
    name: 'Fresh Grapes',
    price: 450.00,
    unit: 'per kg',
    qtyAvailable: 25,
    description: 'Sweet seedless grapes, perfect for snacking',
    category: 'berry',
    imageUrl: 'https://images.unsplash.com/photo-1599599810769-313c8f0ec914?w=400&h=400&fit=crop',
  },
  {
    name: 'Juicy Peaches',
    price: 350.00,
    unit: 'per kg',
    qtyAvailable: 35,
    description: 'Sweet and juicy peaches, perfect for summer',
    category: 'stone',
    imageUrl: 'https://images.unsplash.com/photo-1606914469633-bd39253d5df3?w=400&h=400&fit=crop',
  },
  {
    name: 'Fresh Mangoes',
    price: 150.00,
    unit: 'per piece',
    qtyAvailable: 20,
    description: 'Tropical mangoes, sweet and flavorful',
    category: 'tropical',
    imageUrl: 'https://images.unsplash.com/photo-1605027990121-1c8e0b1d5e5a?w=400&h=400&fit=crop',
  },
  {
    name: 'Crisp Pears',
    price: 280.00,
    unit: 'per kg',
    qtyAvailable: 45,
    description: 'Crisp and sweet pears, great for salads',
    category: 'pome',
    imageUrl: 'https://images.unsplash.com/photo-1615485925511-ef3f1b3e3e3e?w=400&h=400&fit=crop',
  },
];

const seedProducts = async () => {
  try {
    // Connect to database
    await connectDB();

    // Check if products already exist
    const existingProducts = await Product.countDocuments();
    
    if (existingProducts > 0) {
      console.log(`✅ Products already exist (${existingProducts} products)`);
      console.log('To add sample products, delete existing ones first or modify this script.');
      await mongoose.connection.close();
      process.exit(0);
    }

    // Create products
    const products = await Product.insertMany(sampleProducts);

    console.log(`✅ Successfully created ${products.length} sample products!`);
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedProducts();

