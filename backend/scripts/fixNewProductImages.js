/**
 * Fix New Product Images Script
 * Updates image URLs for newly added products
 */

import Product from '../models/Product.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const productImageUpdates = {
  'Sweet Cherries': 'https://images.unsplash.com/photo-1594282417922-7c8e2e2b8a3c?w=400&h=400&fit=crop&auto=format',
  'Fresh Blueberries': 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=400&h=400&fit=crop&auto=format',
  'Ripe Pineapples': 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&h=400&fit=crop&auto=format',
  'Fresh Kiwis': 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=400&h=400&fit=crop&auto=format',
  'Sweet Watermelons': 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=400&fit=crop&auto=format',
  'Fresh Lemons': 'https://images.unsplash.com/photo-1589820296156-2454bb8a6ad1?w=400&h=400&fit=crop&auto=format',
  'Sweet Plums': 'https://images.unsplash.com/photo-1584270354949-c26b0d85b8a1?w=400&h=400&fit=crop&auto=format',
  'Fresh Raspberries': 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400&h=400&fit=crop&auto=format',
  'Ripe Avocados': 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&h=400&fit=crop&auto=format',
  'Fresh Papayas': 'https://images.unsplash.com/photo-1605027990121-1c8e0b1d5e5a?w=400&h=400&fit=crop&auto=format',
};

const fixImages = async () => {
  try {
    await connectDB();

    console.log('🔄 Updating image URLs for new products...');
    
    for (const [productName, imageUrl] of Object.entries(productImageUpdates)) {
      const result = await Product.updateOne(
        { name: productName },
        { $set: { imageUrl } }
      );
      
      if (result.matchedCount > 0) {
        console.log(`✅ Updated image for: ${productName}`);
      }
    }

    console.log('\n✅ All product images updated!');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

fixImages();

