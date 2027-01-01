
import {
  Plus,
  Minus,
  Trash2,
} from "lucide-react";

import type { CatalogProduct } from "../../data/products";
import { money } from "../../utils/orders.utils";

export type DraftOrderItem = {
  id: string;
  productId: string;
  quantity: number;
  flavor: string;
  specifications: string;
  includedFlavors: Record<string, string>;
  includedSpecs: Record<string, string>;
};

type Props = {
  item: DraftOrderItem;
  product: CatalogProduct;
  index: number;
  price: number;
  onUpdate: (id: string, changes: Partial<DraftOrderItem>) => void;
  onUpdateIncludedFlavor: (
    itemId: string,
    includedId: string,
    flavor: string
  ) => void;
  onUpdateIncludedSpec: (
    itemId: string,
    includedId: string,
    value: string
  ) => void;
  onChangeQuantity: (id: string, amount: number) => void;
  onRemove: (id: string) => void;
};

function OrderItemCard({
  item,
  product,
  index,
  price,
  onUpdate,
  onUpdateIncludedFlavor,
  onUpdateIncludedSpec,
  onChangeQuantity,
  onRemove,
}: Props) {
  const isPromotion = Boolean(product.includedItems?.length);

  return (
    <div className="catalog-order-item">
      <div className="catalog-order-item-heading">
        <div>
          <span className="catalog-item-number">
            Producto {index + 1}
          </span>
          <h4>{product.name}</h4>
          <p>{money(price)} por unidad</p>
        </div>

        <button
          type="button"
          className="remove-item-button"
          onClick={() => onRemove(item.id)}
          aria-label="Eliminar producto"
        >
          <Trash2 size={17} />
        </button>
      </div>

      {product.flavorOptions?.length ? (
        <div className="catalog-item-options">
          <label className="form-field">
            <span>Sabor / opción</span>
            <select
              value={item.flavor}
              onChange={(event) =>
                onUpdate(item.id, { flavor: event.target.value })
              }
            >
              {product.flavorOptions.map((flavor) => (
                <option key={flavor} value={flavor}>
                  {flavor}
                  {flavor === "Mitad y mitad" ||
                  flavor === "3 ingredientes"
                    ? " (+$15)"
                    : ""}
                </option>
              ))}
            </select>
          </label>

          {["Mitad y mitad", "3 ingredientes", "Otros"].includes(
            item.flavor
          ) && (
            <label className="form-field">
              <span>
                {item.flavor === "Mitad y mitad"
                  ? "Especifica las dos mitades"
                  : item.flavor === "3 ingredientes"
                    ? "Especifica los ingredientes"
                    : "Especifica el sabor"}
              </span>
              <input
                value={item.specifications}
                onChange={(event) =>
                  onUpdate(item.id, {
                    specifications: event.target.value,
                  })
                }
                placeholder="Escribe aquí..."
              />
            </label>
          )}
        </div>
      ) : null}

      {isPromotion && (
        <div className="catalog-promotion-options">
          <p className="catalog-promotion-title">
            Personaliza los productos incluidos:
          </p>

          {product.includedItems?.map((included) => {
            const selectedFlavor =
              item.includedFlavors[included.id] ?? "";

            const needsSpecifications = [
              "Mitad y mitad",
              "3 ingredientes",
              "Otros",
            ].includes(selectedFlavor);

            return (
              <div
                className="catalog-included-product"
                key={included.id}
              >
                <label className="form-field">
                  <span>{included.name}</span>

                  {included.flavorOptions?.length ? (
                    <select
                      value={selectedFlavor}
                      onChange={(event) =>
                        onUpdateIncludedFlavor(
                          item.id,
                          included.id,
                          event.target.value
                        )
                      }
                    >
                      {included.flavorOptions.map((flavor) => (
                        <option key={flavor} value={flavor}>
                          {flavor}
                          {flavor === "Mitad y mitad" ||
                          flavor === "3 ingredientes"
                            ? " (+$15)"
                            : ""}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={selectedFlavor}
                      onChange={(event) =>
                        onUpdateIncludedFlavor(
                          item.id,
                          included.id,
                          event.target.value
                        )
                      }
                      placeholder="Escribe la opción..."
                    />
                  )}
                </label>

                {needsSpecifications && (
                  <label className="form-field">
                    <span>
                      Especificaciones de {included.name}
                    </span>
                    <input
                      value={item.includedSpecs[included.id] ?? ""}
                      onChange={(event) =>
                        onUpdateIncludedSpec(
                          item.id,
                          included.id,
                          event.target.value
                        )
                      }
                      placeholder="Escribe los sabores o ingredientes..."
                    />
                  </label>
                )}
              </div>
            );
          })}

          <label className="form-field">
            <span>Otras especificaciones de la promoción</span>
            <textarea
              rows={2}
              value={item.specifications}
              onChange={(event) =>
                onUpdate(item.id, {
                  specifications: event.target.value,
                })
              }
              placeholder="Indicaciones adicionales..."
            />
          </label>
        </div>
      )}

      {!product.flavorOptions?.length && !isPromotion && (
        <label className="form-field">
          <span>Especificaciones</span>
          <input
            value={item.specifications}
            onChange={(event) =>
              onUpdate(item.id, {
                specifications: event.target.value,
              })
            }
            placeholder="Indicaciones especiales..."
          />
        </label>
      )}

      <div className="catalog-order-item-footer">
        <div className="quantity-control">
          <button
            type="button"
            onClick={() => onChangeQuantity(item.id, -1)}
            aria-label="Disminuir cantidad"
          >
            <Minus size={15} />
          </button>

          <span>{item.quantity}</span>

          <button
            type="button"
            onClick={() => onChangeQuantity(item.id, 1)}
            aria-label="Aumentar cantidad"
          >
            <Plus size={15} />
          </button>
        </div>

        <strong>{money(price * item.quantity)}</strong>
      </div>
    </div>
  );
}

export default OrderItemCard;
