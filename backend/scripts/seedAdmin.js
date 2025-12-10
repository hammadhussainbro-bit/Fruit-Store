/**
 * Seed Admin User Script
 * Creates a default admin user for testing
 * 
 * Usage: node backend/scripts/seedAdmin.js
 */

import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const seedAdmin = async () => {
  try {
    // Connect to database
    await connectDB();

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@fruitstore.com' });
    
    if (adminExists) {
      console.log('✅ Admin user already exists');
      console.log('Email: admin@fruitstore.com');
      await mongoose.connection.close();
      process.exit(0);
    }

    // Create admin user
    // Password will be hashed automatically by the User model pre-save hook
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@fruitstore.com',
      passwordHash: 'admin123', // This will be hashed automatically
      role: 'admin',
    });

    console.log('✅ Admin user created successfully!');
    console.log('Email: admin@fruitstore.com');
    console.log('Password: admin123');
    console.log('⚠️  Please change the password after first login!');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedAdmin();

