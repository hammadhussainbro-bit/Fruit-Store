/**
 * Update Product Prices Script
 * Updates existing products with realistic Pakistan market prices
 * 
 * Usage: node backend/scripts/updateProductPrices.js
 */

import Product from '../models/Product.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

// Product prices in Pakistani Rupees (PKR) - realistic market rates
const productPrices = {
  'Fresh Apples': { price: 303.19, unit: 'per kg' },
  'Sweet Oranges': { price: 227.09, unit: 'per kg' },
  'Fresh Strawberries': { price: 800.00, unit: 'per 250g' },
  'Ripe Bananas': { price: 220.00, unit: 'per dozen' },
  'Fresh Grapes': { price: 450.00, unit: 'per kg' },
  'Juicy Peaches': { price: 350.00, unit: 'per kg' },
  'Fresh Mangoes': { price: 150.00, unit: 'per piece' },
  'Crisp Pears': { price: 280.00, unit: 'per kg' },
  'Sweet Cherries': { price: 1200.00, unit: 'per kg' },
  'Fresh Blueberries': { price: 1500.00, unit: 'per 250g' },
  'Ripe Pineapples': { price: 200.00, unit: 'per piece' },
  'Fresh Kiwis': { price: 400.00, unit: 'per kg' },
  'Sweet Watermelons': { price: 80.00, unit: 'per kg' },
  'Fresh Lemons': { price: 150.00, unit: 'per kg' },
  'Sweet Plums': { price: 320.00, unit: 'per kg' },
  'Fresh Raspberries': { price: 1400.00, unit: 'per 250g' },
  'Ripe Avocados': { price: 500.00, unit: 'per piece' },
  'Fresh Papayas': { price: 120.00, unit: 'per kg' },
};

const updateProductPrices = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('🔄 Updating product prices...\n');

    // Get all products
    const products = await Product.find({});
    
    if (products.length === 0) {
      console.log('❌ No products found in database.');
      await mongoose.connection.close();
      process.exit(0);
    }

    let updatedCount = 0;
    let notFoundCount = 0;

    // Update each product if it matches our price list
    for (const product of products) {
      if (productPrices[product.name]) {
        const { price, unit } = productPrices[product.name];
        product.price = price;
        product.unit = unit;
        await product.save();
        console.log(`✅ Updated: ${product.name} - Rs. ${price} / ${unit}`);
        updatedCount++;
      } else {
        console.log(`⚠️  Not in price list: ${product.name} (keeping current price: Rs. ${product.price})`);
        notFoundCount++;
      }
    }

    console.log(`\n✅ Successfully updated ${updatedCount} products!`);
    if (notFoundCount > 0) {
      console.log(`ℹ️  ${notFoundCount} products were not in the price list and kept their current prices.`);
    }
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating product prices:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

updateProductPrices();

