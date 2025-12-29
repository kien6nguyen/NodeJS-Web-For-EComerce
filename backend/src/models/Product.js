const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, required: true, default: 0 },
  sku: { type: String, trim: true }
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    category: {
      type: String,
      enum: ["laptop", "phone", "accessory", "monitor"],
      required: true
    },

    brand: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    images: [String],
    tags: [{ type: String }],
    variants: [variantSchema],
    averageRating: { type: Number, default: 0 },
    isHotDeal: { type: Boolean, default: false },
    isNewProduct: { type: Boolean, default: false }
  },

  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
