"use server"

import { z } from "zod";

const productSchema = z.object({
    name: z.string("Enter a valid name"),
    price: z.number(),
});

const productData = [];

export async function formDemo(
    _prevState: {
        success: boolean;
        message: string;
        errors: Record<string, string[] | undefined>;
    },
    formData: FormData,
) {
    const result = productSchema.safeParse({
        name: formData.get("name"),
        price: formData.get("price"),
    });

    if (!result.success) {
        return {
            success: false,
            message: "validation failed!",
            errors: result.error,
        };
    }


    return {
        success: true,
        message: "success",
        error: {}
    }
}