import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Load .env.local manually for standalone script execution
function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

import { connectToDatabase } from "../src/lib/mongodb";
import { User } from "../src/models/User";
import { Product } from "../src/models/Product";

interface RawProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number | boolean;
  stock: number;
  category: string;
  subcategory?: string;
  subCategory?: string;
  brand: string;
  image?: string;
  images?: string[];
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isActive?: boolean;
}

function getVariantsForCategory(category: string, id: number): string[] {
  const cat = category.toLowerCase();
  if (cat.includes("cloth") || cat.includes("apparel") || cat.includes("fashion")) {
    return ["S", "M", "L", "XL"];
  }
  if (cat.includes("electron") || cat.includes("mobile") || cat.includes("tech")) {
    return ["Standard", "Pro"];
  }
  if (id % 3 === 0) {
    return ["Standard", "Pack of 2"];
  }
  return ["Standard"];
}

function computePrice(rawPrice: number | boolean, id: number): number {
  if (typeof rawPrice === "number" && Number.isFinite(rawPrice) && rawPrice > 0) {
    return Number(rawPrice.toFixed(2));
  }
  const base = 14.99 + ((id * 29) % 385);
  return Number(base.toFixed(2));
}

async function seed() {
  console.log("Connecting to MongoDB...");
  await connectToDatabase();

  // 1. Seed Admin and Demo Customer
  const adminEmail = "admin@novamart.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("Admin@123", 12);
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    });
    console.log("Created admin user: admin@novamart.com / Admin@123");
  } else {
    console.log("Admin user already exists.");
  }

  const demoUserEmail = "user@novamart.com";
  const existingUser = await User.findOne({ email: demoUserEmail });
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash("User@123", 12);
    await User.create({
      name: "Demo Customer",
      email: demoUserEmail,
      password: hashedPassword,
      role: "USER",
    });
    console.log("Created demo user: user@novamart.com / User@123");
  } else {
    console.log("Demo user already exists.");
  }

  // 2. Seed Products from products.json
  const existingCount = await Product.countDocuments();
  if (existingCount > 0) {
    console.log(`Products collection already has ${existingCount} documents. Skipping product seed.`);
  } else {
    const jsonPath = path.resolve(process.cwd(), "products.json");
    if (!fs.existsSync(jsonPath)) {
      throw new Error("products.json not found in project root");
    }

    const rawData: RawProduct[] = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    console.log(`Loaded ${rawData.length} products from products.json`);

    // Seed up to 1000 products or all of them in batches
    const docs = rawData.map((item) => {
      const subCat = item.subCategory || item.subcategory || "general";
      const imgs =
        item.images && item.images.length > 0
          ? item.images
          : item.image
          ? [item.image]
          : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format&q=80"];

      return {
        name: item.name,
        slug: item.slug || `product-${item.id}`,
        description: item.description || `${item.name} by ${item.brand}`,
        price: computePrice(item.price, item.id),
        stock: typeof item.stock === "number" ? item.stock : 25,
        category: item.category || "General",
        subCategory: subCat,
        brand: item.brand || "Generic",
        images: imgs,
        variants: getVariantsForCategory(item.category || "", item.id),
        rating: typeof item.rating === "number" ? Math.min(5, Math.max(0, item.rating)) : 0,
        numReviews: typeof item.reviewCount === "number" ? item.reviewCount : 0,
        isFeatured: Boolean(item.isFeatured),
        isActive: item.isActive !== false,
      };
    });

    const BATCH_SIZE = 500;
    for (let i = 0; i < docs.length; i += BATCH_SIZE) {
      const batch = docs.slice(i, i + BATCH_SIZE);
      await Product.insertMany(batch, { ordered: false });
      console.log(`Inserted ${Math.min(i + BATCH_SIZE, docs.length)} / ${docs.length} products`);
    }
  }

  await mongoose.disconnect();
  console.log("Seed completed successfully.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
