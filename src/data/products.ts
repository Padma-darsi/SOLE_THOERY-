
export type ProductCategory = "Running" | "Casual" | "Lifestyle" | "Training";

export type ShoeSize = "UK 6" | "UK 7" | "UK 8" | "UK 9" | "UK 10";

export interface Product {
  id: number;
  brand: string;
  name: string;
  category: ProductCategory;
  price: number;
  mrp: number;
  image: string;
  sizes: ShoeSize[];
}

export const products: Product[] = [
  {
    id: 1,
    brand: "Nike",
    name: "Air Max Pulse",
    category: "Running",
    price: 7499,
    mrp: 9999,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
  },
  {
    id: 2,
    brand: "Adidas",
    name: "Ultraboost Light",
    category: "Running",
    price: 8999,
    mrp: 11999,
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
  },
  {
    id: 3,
    brand: "Puma",
    name: "RS-X Heritage",
    category: "Lifestyle",
    price: 5499,
    mrp: 7999,
    image: "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
  },
  {
    id: 4,
    brand: "New Balance",
    name: "574 Classic",
    category: "Casual",
    price: 6299,
    mrp: 8999,
    image: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
  },
  {
    id: 5,
    brand: "Nike",
    name: "Air Force 1",
    category: "Casual",
    price: 6999,
    mrp: 9999,
    image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
  },
  {
    id: 6,
    brand: "Adidas",
    name: "Forum Low",
    category: "Lifestyle",
    price: 4999,
    mrp: 7499,
    image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
  },
  {
    id: 7,
    brand: "Puma",
    name: "Velocity Nitro",
    category: "Running",
    price: 5999,
    mrp: 8499,
    image: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
  },
  {
    id: 8,
    brand: "Reebok",
    name: "Classic Leather",
    category: "Casual",
    price: 3999,
    mrp: 5999,
    image: "https://images.unsplash.com/photo-1520256862855-398228c41684?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
  },
  {
    id: 9,
    brand: "Nike",
    name: "Metcon Training",
    category: "Training",
    price: 7999,
    mrp: 10999,
    image: "https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
  },
  {
    id: 10,
    brand: "Adidas",
    name: "Superstar Original",
    category: "Lifestyle",
    price: 5999,
    mrp: 8999,
    image: "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
  },
  {
    id: 11,
    brand: "New Balance",
    name: "Fresh Foam X",
    category: "Running",
    price: 8499,
    mrp: 11999,
    image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
  },
  {
    id: 12,
    brand: "Reebok",
    name: "Nano X Training",
    category: "Training",
    price: 6499,
    mrp: 9499,
    image: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=700",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
  },
];
