import type { Product } from "./types";

export const demoProducts: Product[] = [
  {
    id: "archive-001",
    name: "Wool Overcoat",
    brand: "COS",
    category: "Outerwear",
    size: "M",
    condition: "Excellent",
    price: 185,
    description:
      "Structured double-faced wool coat with concealed fastening. Carefully kept, with no visible signs of wear.",
    image: "/images/coat.jpg",
    seller: "Marta S.",
    status: "active",
    isNew: true,
  },
  {
    id: "archive-002",
    name: "Tailored Blazer",
    brand: "Acne Studios",
    category: "Jackets",
    size: "S",
    condition: "Very good",
    price: 240,
    description:
      "Single-breasted blazer in dense black twill. A precise shoulder and relaxed fit give it an understated silhouette.",
    image: "/images/blazer.jpg",
    seller: "Inês R.",
    status: "active",
    isNew: true,
  },
  {
    id: "archive-003",
    name: "Leather Frame Bag",
    brand: "A.P.C.",
    category: "Accessories",
    size: "One size",
    condition: "Very good",
    price: 155,
    description:
      "Compact smooth-leather shoulder bag with a sculptural frame and adjustable strap. Light wear at the corners.",
    image: "/images/bag.jpg",
    seller: "Clara M.",
    status: "active",
  },
  {
    id: "archive-004",
    name: "Poplin Shirt",
    brand: "Totême",
    category: "Shirts",
    size: "M",
    condition: "Excellent",
    price: 98,
    description:
      "Crisp cotton poplin shirt with an elongated cuff and generous proportion. Worn twice.",
    image: "/images/shirt.jpg",
    seller: "Ana V.",
    status: "active",
  },
  {
    id: "archive-005",
    name: "Bias-Cut Dress",
    brand: "Filippa K",
    category: "Dresses",
    size: "S",
    condition: "Excellent",
    price: 128,
    description:
      "Fluid full-length dress with a bias cut and clean neckline. An effortless evening piece.",
    image: "/images/dress.jpg",
    seller: "Luísa C.",
    status: "active",
  },
  {
    id: "archive-006",
    name: "Leather Loafers",
    brand: "Hereu",
    category: "Shoes",
    size: "39",
    condition: "Good",
    price: 112,
    description:
      "Hand-finished leather loafers with a low stacked heel. Natural creasing and wear to the sole.",
    image: "/images/shoes.jpg",
    seller: "Leonor A.",
    status: "active",
  },
];

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
