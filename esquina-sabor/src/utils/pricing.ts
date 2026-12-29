
import {
  PIZZA_EXTRA_PRICES,
  type CatalogProduct,
} from "../data/products";

// Calcula el precio de una pizza según el sabor elegido
export function calculatePizzaPrice(
  basePrice: number,
  flavor?: string
): number {
  const extra =
    flavor === "Mitad y mitad" || flavor === "3 ingredientes"
      ? PIZZA_EXTRA_PRICES.halfAndHalf
      : 0;

  return basePrice + extra;
}

// Calcula el precio de un producto individual
export function calculateProductPrice(
  product: CatalogProduct,
  flavor?: string
): number {
  if (product.category === "pizzas") {
    return calculatePizzaPrice(product.price, flavor);
  }

  return product.price;
}

// Calcula el precio de una promoción
export function calculatePromotionPrice(
  promotion: CatalogProduct,
  selectedFlavors: string[] = []
): number {
  const extras = selectedFlavors.filter(
    (flavor) =>
      flavor === "Mitad y mitad" ||
      flavor === "3 ingredientes"
  ).length;

  return promotion.price + extras * PIZZA_EXTRA_PRICES.halfAndHalf;
}

// Calcula el total de un pedido
export function calculateOrderTotal(
  items: { unitPrice: number; quantity: number }[]
): number {
  return items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0
  );
}
