/**
 * Update Products Script
 * Fixes image URLs and adds more fruits
 * 
 * Usage: node backend/scripts/updateProducts.js
 */

import Product from '../models/Product.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

// Better image URLs using reliable sources
const imageUrls = {
  'Juicy Peaches': 'https://images.unsplash.com/photo-1584270354949-c26b0d85b8a1?w=400&h=400&fit=crop&auto=format',
  'Fresh Mangoes': 'https://images.unsplash.com/photo-1605027990121-1c8e0b1d5e5a?w=400&h=400&fit=crop&auto=format',
  'Crisp Pears': 'https://images.unsplash.com/photo-1615485925511-ef3f1b3e3e3e?w=400&h=400&fit=crop&auto=format',
};

// Additional fruits to add
const newProducts = [
  {
    name: 'Sweet Cherries',
    price: 6.99,
    qtyAvailable: 30,
    description: 'Fresh and sweet cherries, perfect for snacking',
    category: 'stone',
    imageUrl: 'https://images.unsplash.com/photo-1594282417922-7c8e2e2b8a3c?w=400&h=400&fit=crop&auto=format',
  },
  {
    name: 'Fresh Blueberries',
    price: 5.49,
    qtyAvailable: 40,
    description: 'Plump and juicy blueberries, packed with antioxidants',
    category: 'berry',
    imageUrl: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=400&h=400&fit=crop&auto=format',
  },
  {
    name: 'Ripe Pineapples',
    price: 4.99,
    qtyAvailable: 25,
    description: 'Sweet tropical pineapples, perfect for desserts',
    category: 'tropical',
    imageUrl: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&h=400&fit=crop&auto=format',
  },
  {
    name: 'Fresh Kiwis',
    price: 3.99,
    qtyAvailable: 35,
    description: 'Tart and sweet kiwis, rich in vitamin C',
    category: 'tropical',
    imageUrl: 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=400&h=400&fit=crop&auto=format',
  },
  {
    name: 'Sweet Watermelons',
    price: 7.99,
    qtyAvailable: 15,
    description: 'Juicy and refreshing watermelons, perfect for summer',
    category: 'other',
    imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=400&fit=crop&auto=format',
  },
  {
    name: 'Fresh Lemons',
    price: 2.49,
    qtyAvailable: 50,
    description: 'Tangy and fresh lemons, great for drinks and cooking',
    category: 'citrus',
    imageUrl: 'https://images.unsplash.com/photo-1589820296156-2454bb8a6ad1?w=400&h=400&fit=crop&auto=format',
  },
  {
    name: 'Sweet Plums',
    price: 4.29,
    qtyAvailable: 30,
    description: 'Sweet and juicy plums, perfect for snacking',
    category: 'stone',
    imageUrl: 'https://images.unsplash.com/photo-1584270354949-c26b0d85b8a1?w=400&h=400&fit=crop&auto=format',
  },
  {
    name: 'Fresh Raspberries',
    price: 5.99,
    qtyAvailable: 25,
    description: 'Tart and sweet raspberries, perfect for desserts',
    category: 'berry',
    imageUrl: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400&h=400&fit=crop&auto=format',
  },
  {
    name: 'Ripe Avocados',
    price: 3.79,
    qtyAvailable: 40,
    description: 'Creamy and nutritious avocados, perfect for salads',
    category: 'other',
    imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&h=400&fit=crop&auto=format',
  },
  {
    name: 'Fresh Papayas',
    price: 4.79,
    qtyAvailable: 20,
    description: 'Sweet tropical papayas, rich in vitamins',
    category: 'tropical',
    imageUrl: 'https://images.unsplash.com/photo-1605027990121-1c8e0b1d5e5a?w=400&h=400&fit=crop&auto=format',
  },
];

const updateProducts = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('🔄 Updating product images...');
    
    // Update existing products with better image URLs
    for (const [productName, imageUrl] of Object.entries(imageUrls)) {
      const result = await Product.updateOne(
        { name: productName },
        { $set: { imageUrl } }
      );
      
      if (result.matchedCount > 0) {
        console.log(`✅ Updated image for: ${productName}`);
      } else {
        console.log(`⚠️  Product not found: ${productName}`);
      }
    }

    console.log('\n🔄 Adding new fruits...');
    
    // Check which products already exist
    const existingProductNames = await Product.find({}, { name: 1 }).lean();
    const existingNames = new Set(existingProductNames.map(p => p.name));
    
    // Filter out products that already exist
    const productsToAdd = newProducts.filter(p => !existingNames.has(p.name));
    
    if (productsToAdd.length > 0) {
      const addedProducts = await Product.insertMany(productsToAdd);
      console.log(`✅ Successfully added ${addedProducts.length} new products!`);
      addedProducts.forEach(p => console.log(`   - ${p.name}`));
    } else {
      console.log('ℹ️  All products already exist in database');
    }

    // Show summary
    const totalProducts = await Product.countDocuments();
    console.log(`\n📊 Total products in database: ${totalProducts}`);
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating products:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

updateProducts();

