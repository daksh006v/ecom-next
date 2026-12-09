export type ProductType = {
	id: number;
	name: string;
	slug: string;
	description: string;
	price: number;
	stock: number;
	category: string;
	subcategory: string;
	brand: string;
	image: string;
	rating: number;
	reviewCount: number;
	isFeatured: boolean;
	isActive: boolean;
};