export type ProductStatus = "draft" | "active" | "sold" | "inactive";

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  size: string;
  condition: string;
  price: number;
  description: string;
  image: string;
  seller: string;
  status: ProductStatus;
  isNew?: boolean;
};

export type Notice = {
  tone: "success" | "error" | "info";
  message: string;
};
