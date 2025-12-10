/**
 * Product Model
 * Defines the schema for fruit products in the store
 */

import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    unit: {
      type: String,
      required: [true, 'Price unit is required'],
      enum: ['per kg', 'per 250g', 'per 500g', 'per dozen', 'per piece', 'per pack', 'per box'],
      default: 'per kg',
      trim: true,
    },
    qtyAvailable: {
      type: Number,
      required: [true, 'Quantity available is required'],
      min: [0, 'Quantity cannot be negative'],
      default: 0,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: ['citrus', 'berry', 'tropical', 'stone', 'pome', 'other'],
      default: 'other',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: 'https://via.placeholder.com/300x300?text=Fruit',
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Virtual to check if product is in stock
 */
productSchema.virtual('inStock').get(function () {
  return this.qtyAvailable > 0;
});

const Product = mongoose.model('Product', productSchema);

export default Product;

