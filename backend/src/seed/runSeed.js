const mongoose = require("mongoose");
require("dotenv").config();

// Import các file seed con
const productSeed = require("./productSeed");
const userSeed = require("./userSeed");
const discountSeed = require("./discountSeed");
const orderSeed = require("./orderSeed");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/shopdb";

async function run() {
  try {
    console.log("⏳ Connecting to MongoDB...");
    // Kết nối 1 lần duy nhất tại đây
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected!");

    // 1. Chạy Product trước để có ID sản phẩm
    console.log("\n--- 1. SEEDING PRODUCTS ---");
    await productSeed();

    // 2. Chạy User để có ID người dùng
    console.log("\n--- 2. SEEDING USERS ---");
    await userSeed();

    // 3. Chạy Discount
    console.log("\n--- 3. SEEDING DISCOUNTS ---");
    await discountSeed();

    // 4. Chạy Order sau cùng (vì nó cần ID của Product và User)
    console.log("\n--- 4. SEEDING ORDERS ---");
    await orderSeed();

    console.log("\n🎉 ALL SEEDS COMPLETED SUCCESSFULLY!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed Master Error:", error);
    process.exit(1);
  }
}

run();