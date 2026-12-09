"use server";

import { z } from "zod";

const schema = z.object({
	email: z.email("Enter a valid email"),
	password: z.string().min(8, "Minimum 8 characters"),
});

export async function createUser(
	_prevState: {
		success: boolean;
		message: string;
		errors: Record<string, string[] | undefined>;
	},
	formData: FormData,
) {
	const result = schema.safeParse({
		email: formData.get("email"),
		password: formData.get("password"),
	});

	if (!result.success) {
		return {
			success: false,
			message: "Validation failed",
			errors: result.error.flatten().fieldErrors,
		};
	}

	// Save the validated user to your database.

	return {
		success: true,
		message: "Account created successfully",
		errors: {},
	};
}

// export async function createUser(data: FormData) {
// 	console.log("------------- Form Submitted --------")
// 	console.log(data)


// 	const email  = data.get("email")
// 	console.log(email)
	


// 	//  db call and validation
// }