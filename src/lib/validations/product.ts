import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(150, "Product name is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(3000, "Description is too long"),
  price: z.coerce
    .number()
    .positive("Price must be greater than 0")
    .max(1000000, "Price is too high"),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  category: z.string().trim().min(1, "Category is required"),
  subCategory: z.string().trim().min(1, "Subcategory is required"),
  brand: z.string().trim().min(1, "Brand is required"),
  images: z
    .array(z.string().trim().url("Each image must be a valid URL"))
    .min(1, "At least one product image URL is required"),
  variants: z.array(z.string().trim().min(1)).default([]),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export type ProductFormInput = z.infer<typeof productSchema>;
export type ProductFormValues = z.input<typeof productSchema>;
