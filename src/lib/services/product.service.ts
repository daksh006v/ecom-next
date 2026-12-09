import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { ProductFormInput } from "@/lib/validations/product";

export interface SerializedProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  rating: number;
  numReviews: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export function serializeProduct(doc: Record<string, unknown>): SerializedProduct {
  return {
    id: String(doc._id),
    name: String(doc.name ?? ""),
    slug: String(doc.slug ?? ""),
    description: String(doc.description ?? ""),
    price: Number(doc.price ?? 0),
    stock: Number(doc.stock ?? 0),
    category: String(doc.category ?? ""),
    subCategory: String(doc.subCategory ?? ""),
    brand: String(doc.brand ?? ""),
    images: Array.isArray(doc.images) ? (doc.images as string[]) : [],
    variants: Array.isArray(doc.variants) ? (doc.variants as string[]) : [],
    rating: Number(doc.rating ?? 0),
    numReviews: Number(doc.numReviews ?? 0),
    isFeatured: Boolean(doc.isFeatured),
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : new Date().toISOString(),
  };
}

export async function getProducts(params: ProductQueryParams = {}) {
  await connectToDatabase();

  const {
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 12,
    includeInactive = false,
  } = params;

  const filter: Record<string, unknown> = {};
  if (!includeInactive) {
    filter.isActive = true;
  }

  if (category) {
    filter.category = { $regex: new RegExp(`^${escapeRegex(category)}$`, "i") };
  }
  if (subCategory) {
    filter.subCategory = { $regex: new RegExp(`^${escapeRegex(subCategory)}$`, "i") };
  }
  if (brand) {
    filter.brand = { $regex: new RegExp(`^${escapeRegex(brand)}$`, "i") };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined && !Number.isNaN(minPrice)) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) priceFilter.$lte = maxPrice;
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ name: regex }, { description: regex }, { brand: regex }, { category: regex }];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (sort) {
    case "price_asc":
      sortObj = { price: 1 };
      break;
    case "price_desc":
      sortObj = { price: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, numReviews: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1 };
      break;
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(48, Math.max(1, Number(limit) || 12));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(safeLimit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>)),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getProductById(
  id: string,
  includeInactive = false
): Promise<SerializedProduct | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();
  const filter: Record<string, unknown> = { _id: id };
  if (!includeInactive) filter.isActive = true;
  const doc = await Product.findOne(filter).lean();
  if (!doc) return null;
  return serializeProduct(doc as unknown as Record<string, unknown>);
}

export async function getFeaturedProducts(limit = 8): Promise<SerializedProduct[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true, isFeatured: true })
    .sort({ rating: -1 })
    .limit(limit)
    .lean();
  return docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>));
}

export async function getNewArrivals(limit = 8): Promise<SerializedProduct[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>));
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<SerializedProduct[]> {
  await connectToDatabase();
  const docs = await Product.find({
    isActive: true,
    category,
    _id: { $ne: productId },
  })
    .sort({ rating: -1 })
    .limit(limit)
    .lean();
  return docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>));
}

export async function getFilterOptions() {
  await connectToDatabase();
  const [categories, subCategories, brands] = await Promise.all([
    Product.distinct("category", { isActive: true }),
    Product.distinct("subCategory", { isActive: true }),
    Product.distinct("brand", { isActive: true }),
  ]);

  return {
    categories: (categories as string[]).filter(Boolean).sort(),
    subCategories: (subCategories as string[]).filter(Boolean).sort(),
    brands: (brands as string[]).filter(Boolean).sort().slice(0, 40),
  };
}

export async function getCategoriesWithCounts() {
  await connectToDatabase();
  const results = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
        subCategories: { $addToSet: "$subCategory" },
        sampleImage: { $first: { $arrayElemAt: ["$images", 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return results.map((r) => ({
    name: String(r._id),
    slug: encodeURIComponent(String(r._id).toLowerCase()),
    count: Number(r.count),
    subCategories: (r.subCategories as string[]).filter(Boolean).sort(),
    image: String(r.sampleImage || ""),
  }));
}

export async function createProduct(input: ProductFormInput): Promise<SerializedProduct> {
  await connectToDatabase();
  const baseSlug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = `${baseSlug}-${Date.now().toString(36)}`;

  const created = await Product.create({
    ...input,
    slug,
    variants: input.variants.length > 0 ? input.variants : ["Standard"],
  });

  return serializeProduct(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductFormInput>
): Promise<SerializedProduct | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) return null;
  return serializeProduct(updated as unknown as Record<string, unknown>);
}

export async function deleteProduct(
  id: string
): Promise<{ deleted: boolean; softDeleted: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { deleted: false, softDeleted: false };
  }
  await connectToDatabase();

  const hasOrders = await Order.exists({ "items.product": id });
  if (hasOrders) {
    const res = await Product.findByIdAndUpdate(id, { isActive: false });
    return { deleted: Boolean(res), softDeleted: true };
  }

  const res = await Product.findByIdAndDelete(id);
  return { deleted: Boolean(res), softDeleted: false };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
