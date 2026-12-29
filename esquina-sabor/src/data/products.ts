
import type { Brand, ProductCategory } from "../types";

// Productos que forman parte de una promoción
export type IncludedProduct = {
  id: string;
  name: string;
  category: ProductCategory;
  flavorOptions?: string[];
};

// Estructura general del catálogo
export type CatalogProduct = {
  id: string;
  name: string;
  brand: Brand;
  category: ProductCategory;
  price: number;
  description?: string;
  flavorOptions?: string[];
  includedItems?: IncludedProduct[];
  extraOptions?: {
    id: string;
    name: string;
    extraPrice: number;
  }[];
  pickupOnly?: boolean;
};

// SABORES DE PIZZA
export const PIZZA_FLAVORS = [
  "Peperoni",
  "Vegetariana",
  "Carnes frías",
  "Mexicana",
  "Hawaiana",
  "Cubana",
  "Burguer",
  "Italiana",
  "Popeye",
  "Alambre",
  "Verde",
  "Cherry Mia",
  "Pastor",
  "Oreo",
  "Al gusto",
  "3 ingredientes",
  "Mitad y mitad",
  "Otros",
];

// SABORES DE ALITAS
export const WING_FLAVORS = [
  "BBQ",
  "Mango/Habanero",
  "Búfalo",
];

// SABORES DE MAKIS
export const MAKI_FLAVORS = [
  "Camarón",
  "Arrachera",
  "Pollo",
  "Surimi",
];

// OPCIONES DE YAKIMESHI
export const YAKIMESHI_OPTIONS = [
  "Verduras",
  "Arrachera",
  "Pollo",
  "Surimi",
  "2 carnes",
  "Camarón",
];

// CATÁLOGO DE PIZZA MÍA
export const PIZZA_MIA_PRODUCTS: CatalogProduct[] = [
  // PIZZAS
  {
    id: "pizza-mini",
    name: "Pizza Mini",
    brand: "pizza-mia",
    category: "pizzas",
    price: 70,
    description: "4 rebanadas",
    flavorOptions: PIZZA_FLAVORS,
  },
  {
    id: "pizza-mediana",
    name: "Pizza Mediana",
    brand: "pizza-mia",
    category: "pizzas",
    price: 105,
    description: "6 rebanadas",
    flavorOptions: PIZZA_FLAVORS,
  },
  {
    id: "pizza-grande",
    name: "Pizza Grande",
    brand: "pizza-mia",
    category: "pizzas",
    price: 140,
    description: "8 rebanadas",
    flavorOptions: PIZZA_FLAVORS,
  },
  {
    id: "pizza-familiar",
    name: "Pizza Familiar",
    brand: "pizza-mia",
    category: "pizzas",
    price: 170,
    description: "10 rebanadas",
    flavorOptions: PIZZA_FLAVORS,
  },
  {
    id: "pizza-mega",
    name: "Pizza Mega",
    brand: "pizza-mia",
    category: "pizzas",
    price: 210,
    description: "12 rebanadas",
    flavorOptions: PIZZA_FLAVORS,
  },

  // ALITAS
  {
    id: "alitas-10",
    name: "Alitas 10 piezas",
    brand: "pizza-mia",
    category: "alitas",
    price: 90,
    flavorOptions: WING_FLAVORS,
  },
  {
    id: "alitas-20",
    name: "Alitas 20 piezas",
    brand: "pizza-mia",
    category: "alitas",
    price: 175,
    flavorOptions: WING_FLAVORS,
  },

  // MAKIS
  {
    id: "maki",
    name: "Orden de Maki",
    brand: "pizza-mia",
    category: "makis",
    price: 75,
    flavorOptions: MAKI_FLAVORS,
  },

  // YAKIMESHI
  {
    id: "yakimeshi-verduras",
    name: "Yakimeshi de verduras",
    brand: "pizza-mia",
    category: "yakimeshi",
    price: 65,
  },
  {
    id: "yakimeshi-arrachera",
    name: "Yakimeshi de arrachera",
    brand: "pizza-mia",
    category: "yakimeshi",
    price: 70,
  },
  {
    id: "yakimeshi-pollo",
    name: "Yakimeshi de pollo",
    brand: "pizza-mia",
    category: "yakimeshi",
    price: 70,
  },
  {
    id: "yakimeshi-surimi",
    name: "Yakimeshi de surimi",
    brand: "pizza-mia",
    category: "yakimeshi",
    price: 70,
  },
  {
    id: "yakimeshi-2-carnes",
    name: "Yakimeshi de 2 carnes",
    brand: "pizza-mia",
    category: "yakimeshi",
    price: 75,
    description: "Arrachera, pollo o surimi",
  },
  {
    id: "yakimeshi-camaron",
    name: "Yakimeshi de camarón",
    brand: "pizza-mia",
    category: "yakimeshi",
    price: 75,
  },

  // PROMOCIÓN: 2 MAKIS
  {
    id: "promo-2-makis",
    name: "Promoción 2 Makis",
    brand: "pizza-mia",
    category: "promotions",
    price: 135,
    description: "2 makis con sabores a elegir",
    includedItems: [
      {
        id: "maki-1",
        name: "Maki 1",
        category: "makis",
        flavorOptions: MAKI_FLAVORS,
      },
      {
        id: "maki-2",
        name: "Maki 2",
        category: "makis",
        flavorOptions: MAKI_FLAVORS,
      },
    ],
  },

  // PROMOCIÓN: 2 PIZZAS GRANDES
  {
    id: "promo-2-grandes",
    name: "Promoción 2 Pizzas Grandes",
    brand: "pizza-mia",
    category: "promotions",
    price: 260,
    description: "2 pizzas grandes con sabores a elegir",
    includedItems: [
      {
        id: "pizza-1",
        name: "Pizza Grande 1",
        category: "pizzas",
        flavorOptions: PIZZA_FLAVORS,
      },
      {
        id: "pizza-2",
        name: "Pizza Grande 2",
        category: "pizzas",
        flavorOptions: PIZZA_FLAVORS,
      },
    ],
  },

  // PROMOCIÓN: 3 PIZZAS GRANDES
  {
    id: "promo-3-grandes",
    name: "Promoción 3 Pizzas Grandes",
    brand: "pizza-mia",
    category: "promotions",
    price: 370,
    description: "3 pizzas grandes con sabores a elegir",
    includedItems: [
      {
        id: "pizza-1",
        name: "Pizza Grande 1",
        category: "pizzas",
        flavorOptions: PIZZA_FLAVORS,
      },
      {
        id: "pizza-2",
        name: "Pizza Grande 2",
        category: "pizzas",
        flavorOptions: PIZZA_FLAVORS,
      },
      {
        id: "pizza-3",
        name: "Pizza Grande 3",
        category: "pizzas",
        flavorOptions: PIZZA_FLAVORS,
      },
    ],
  },

  // PROMOCIÓN: GRANDE + MEGA
  {
    id: "promo-grande-mega",
    name: "Promoción Grande + Mega",
    brand: "pizza-mia",
    category: "promotions",
    price: 325,
    description: "1 pizza grande y 1 pizza Mega",
    includedItems: [
      {
        id: "pizza-grande",
        name: "Pizza Grande",
        category: "pizzas",
        flavorOptions: PIZZA_FLAVORS,
      },
      {
        id: "pizza-mega",
        name: "Pizza Mega",
        category: "pizzas",
        flavorOptions: PIZZA_FLAVORS,
      },
    ],
  },

  // PROMOCIÓN: PIZZA GRANDE $120
  {
    id: "promo-grande-120",
    name: "Pizza Grande Peperoni o Hawaiana",
    brand: "pizza-mia",
    category: "promotions",
    price: 120,
    description: "Solo para recoger en mostrador",
    flavorOptions: ["Peperoni", "Hawaiana"],
    pickupOnly: true,
  },
];

// CATÁLOGO GENERAL
// KAAMES se agregará cuando tengamos su menú.
export const CATALOG: CatalogProduct[] = [
  ...PIZZA_MIA_PRODUCTS,
];

// PRECIOS ADICIONALES
export const PIZZA_EXTRA_PRICES = {
  threeIngredients: 15,
  halfAndHalf: 15,
};
