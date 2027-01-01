
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  MapPin,
  Store,
  Banknote,
  Pencil,
  X,
} from "lucide-react";

import type {
  Order,
  OrderItem,
  PaymentMethod,
  OrderType,
  ProductCategory,
} from "../../types";

import {
  CATALOG,
  type CatalogProduct,
} from "../../data/products";

import {
  calculateProductPrice,
  calculatePromotionPrice,
  calculateOrderTotal,
} from "../../utils/pricing";

import {
  createId,
  money,
} from "../../utils/orders.utils";

import OrderItemCard, {
  type DraftOrderItem,
} from "./OrderItemCard";

type Props = {
  orders: Order[];
  editingOrder: Order | null;
  onAddOrder: (order: Order) => void;
  onUpdateOrder: (order: Order) => void;
  onCancelEdit: () => void;
};

const teamMembers = ["Karen", "Itzi", "Rico", "Aarón"];

const categories: {
  id: ProductCategory;
  name: string;
  emoji: string;
}[] = [
  { id: "pizzas", name: "Pizzas", emoji: "🍕" },
  { id: "alitas", name: "Alitas", emoji: "🍗" },
  { id: "makis", name: "Makis", emoji: "🍣" },
  { id: "yakimeshi", name: "Yakimeshi", emoji: "🍚" },
  { id: "promotions", name: "Promociones", emoji: "🎉" },
];

const createDraftItem = (
  product: CatalogProduct
): DraftOrderItem => {
  const includedFlavors: Record<string, string> = {};

  product.includedItems?.forEach((item) => {
    includedFlavors[item.id] =
      item.flavorOptions?.[0] ?? "";
  });

  return {
    id: createId(),
    productId: product.id,
    quantity: 1,
    flavor: product.flavorOptions?.[0] ?? "",
    specifications: "",
    includedFlavors,
    includedSpecs: {},
  };
};

function OrderForm({
  orders,
  editingOrder,
  onAddOrder,
  onUpdateOrder,
  onCancelEdit,
}: Props) {
  const [activeCategory, setActiveCategory] =
    useState<ProductCategory>("pizzas");

  const [items, setItems] = useState<DraftOrderItem[]>([]);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cash");
  const [orderType, setOrderType] =
    useState<OrderType>("delivery");

  const [address, setAddress] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] =
    useState("");
  const [observations, setObservations] = useState("");
  const [takenBy, setTakenBy] = useState("Aarón");

  const availableProducts = useMemo(
    () =>
      CATALOG.filter(
        (product) => product.category === activeCategory
      ),
    [activeCategory]
  );

  const getProduct = (id: string) =>
    CATALOG.find((product) => product.id === id);

  const getDraftPrice = (item: DraftOrderItem) => {
    const product = getProduct(item.productId);
    if (!product) return 0;

    if (product.includedItems?.length) {
      const flavors = product.includedItems.map(
        (included) =>
          item.includedFlavors[included.id] ?? ""
      );

      return calculatePromotionPrice(product, flavors);
    }

    return calculateProductPrice(product, item.flavor);
  };

  const total = items.reduce(
    (sum, item) =>
      sum + getDraftPrice(item) * item.quantity,
    0
  );

  const resetForm = () => {
    setItems([]);
    setPaymentMethod("cash");
    setOrderType("delivery");
    setAddress("");
    setCustomerName("");
    setCustomerPhone("");
    setDeliveryInstructions("");
    setObservations("");
    setTakenBy("Aarón");
    setActiveCategory("pizzas");
    onCancelEdit();
  };

  useEffect(() => {
    if (!editingOrder) return;

    const draftItems: DraftOrderItem[] =
      editingOrder.items.map((orderItem) => {
        const product = getProduct(orderItem.productId ?? "");

        const includedFlavors: Record<string, string> = {};
        const includedSpecs: Record<string, string> = {};

        if (product?.includedItems?.length) {
          const flavorParts = (orderItem.flavor ?? "").split(" · ");
          const specParts = (orderItem.specifications ?? "").split(" | ");

          product.includedItems.forEach((included) => {
            const flavorPart = flavorParts.find((part) =>
              part.startsWith(`${included.name}:`)
            );

            const specPart = specParts.find((part) =>
              part.startsWith(`${included.name}:`)
            );

            includedFlavors[included.id] = flavorPart
              ? flavorPart.substring(included.name.length + 1).trim()
              : included.flavorOptions?.[0] ?? "";

            includedSpecs[included.id] = specPart
              ? specPart.substring(included.name.length + 1).trim()
              : "";
          });
        }

        return {
          id: createId(),
          productId: orderItem.productId ?? "",
          quantity: orderItem.quantity,
          flavor: product?.includedItems?.length
            ? ""
            : orderItem.flavor ?? "",
          specifications: product?.includedItems?.length
            ? ""
            : orderItem.specifications ?? "",
          includedFlavors,
          includedSpecs,
        };
      });

    setItems(draftItems);
    setCustomerName(editingOrder.customerName ?? "");
    setCustomerPhone(editingOrder.customerPhone ?? "");
    setPaymentMethod(editingOrder.paymentMethod);
    setOrderType(editingOrder.orderType);
    setAddress(editingOrder.address);
    setDeliveryInstructions(editingOrder.deliveryInstructions ?? "");
    setObservations(editingOrder.observations ?? "");
    setTakenBy(editingOrder.takenBy);

    const firstProduct = getProduct(
      editingOrder.items[0]?.productId ?? ""
    );

    if (firstProduct) {
      setActiveCategory(firstProduct.category);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [editingOrder]);

  const addProduct = (product: CatalogProduct) => {
    setItems((current) => [
      ...current,
      createDraftItem(product),
    ]);
  };

  const updateItem = (
    id: string,
    changes: Partial<DraftOrderItem>
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, ...changes } : item
      )
    );
  };

  const updateIncludedFlavor = (
    itemId: string,
    includedId: string,
    flavor: string
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.id === itemId
          ? {
              ...item,
              includedFlavors: {
                ...item.includedFlavors,
                [includedId]: flavor,
              },
            }
          : item
      )
    );
  };

  const updateIncludedSpec = (
    itemId: string,
    includedId: string,
    value: string
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.id === itemId
          ? {
              ...item,
              includedSpecs: {
                ...item.includedSpecs,
                [includedId]: value,
              },
            }
          : item
      )
    );
  };

  const changeQuantity = (id: string, amount: number) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(1, item.quantity + amount),
            }
          : item
      )
    );
  };

  const removeItem = (id: string) => {
    setItems((current) =>
      current.filter((item) => item.id !== id)
    );
  };

  const convertToOrderItems = (): OrderItem[] =>
    items.map((draft) => {
      const product = getProduct(draft.productId);

      if (!product) {
        throw new Error("No se encontró uno de los productos.");
      }

      let flavor = draft.flavor;
      let specifications = draft.specifications;

      if (product.includedItems?.length) {
        flavor = product.includedItems
          .map((included) => {
            const selected =
              draft.includedFlavors[included.id] ||
              "Sin seleccionar";

            return `${included.name}: ${selected}`;
          })
          .join(" · ");

        const includedSpecifications = product.includedItems
          .map((included) => {
            const spec = draft.includedSpecs[included.id]?.trim();
            return spec ? `${included.name}: ${spec}` : "";
          })
          .filter(Boolean)
          .join(" | ");

        if (includedSpecifications) {
          specifications = [
            specifications,
            includedSpecifications,
          ]
            .filter(Boolean)
            .join(" | ");
        }
      }

      return {
        id: createId(),
        productId: product.id,
        productName: product.name,
        brand: product.brand,
        category: product.category,
        quantity: draft.quantity,
        unitPrice: getDraftPrice(draft),
        flavor: flavor || undefined,
        specifications: specifications.trim() || undefined,
      };
    });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (items.length === 0) {
      alert("Agrega al menos un producto al pedido.");
      return;
    }

    if (orderType === "delivery" && !address.trim()) {
      alert("Escribe la dirección de entrega.");
      return;
    }

    const hasPickupOnlyProduct = items.some((item) => {
      const product = getProduct(item.productId);
      return product?.pickupOnly;
    });

    if (hasPickupOnlyProduct && orderType !== "local") {
      alert(
        "Uno de los productos seleccionados solamente está disponible para recoger en mostrador."
      );
      return;
    }

    const orderItems = convertToOrderItems();
    const orderTotal = calculateOrderTotal(orderItems);

    const existingOrder = editingOrder
      ? orders.find((order) => order.id === editingOrder.id)
      : undefined;

    const updatedOrder: Order = {
      id: editingOrder?.id ?? createId(),
      createdAt:
        existingOrder?.createdAt ?? new Date().toISOString(),
      items: orderItems,
      customerName: customerName.trim() || undefined,
      customerPhone: customerPhone.trim() || undefined,
      paymentMethod,
      orderType,
      address: orderType === "delivery" ? address.trim() : "",
      deliveryInstructions:
        deliveryInstructions.trim() || undefined,
      observations: observations.trim() || undefined,
      takenBy,
      status: existingOrder?.status ?? "pending",
      total: orderTotal,
    };

    if (editingOrder) {
      onUpdateOrder(updatedOrder);
    } else {
      onAddOrder(updatedOrder);
    }

    const wasEditing = Boolean(editingOrder);
    resetForm();

    alert(
      wasEditing
        ? "¡Pedido actualizado correctamente!"
        : "¡Pedido registrado correctamente!"
    );
  };

  return (
    <form className="order-form" onSubmit={handleSubmit}>
      <div className="form-section-heading">
        <div>
          <h3>
            {editingOrder ? "Editar pedido" : "Nuevo pedido"}
          </h3>
          <p>
            {editingOrder
              ? "Modifica los datos y guarda los cambios."
              : "Selecciona los productos del pedido."}
          </p>
        </div>

        {editingOrder && (
          <span className="editing-order-label">Editando</span>
        )}
      </div>

      <section className="catalog-section">
        <h4>1. Categorías</h4>

        <div className="catalog-categories">
          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={`catalog-category-button ${
                activeCategory === category.id ? "active" : ""
              }`}
              onClick={() => setActiveCategory(category.id)}
            >
              <span>{category.emoji}</span>
              {category.name}
            </button>
          ))}
        </div>

        <h4>2. Productos disponibles</h4>

        <div className="catalog-products-grid">
          {availableProducts.map((product) => (
            <button
              type="button"
              key={product.id}
              className="catalog-product-card"
              onClick={() => addProduct(product)}
            >
              <span className="catalog-product-name">
                {product.name}
              </span>

              {product.description && (
                <span className="catalog-product-description">
                  {product.description}
                </span>
              )}

              {product.pickupOnly && (
                <span className="catalog-product-note">
                  Solo recoger
                </span>
              )}

              <span className="catalog-product-price">
                {money(product.price)}
              </span>

              <span className="catalog-add-icon">
                <Plus size={16} />
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="form-divider" />

      <section className="order-products">
        <div className="form-section-heading">
          <div>
            <h4>3. Productos del pedido</h4>
            <p>
              {items.length === 0
                ? "Todavía no has agregado productos."
                : `${items.length} productos agregados.`}
            </p>
          </div>
        </div>

        {items.map((item, index) => {
          const product = getProduct(item.productId);
          if (!product) return null;

          return (
            <OrderItemCard
              key={item.id}
              item={item}
              product={product}
              index={index}
              price={getDraftPrice(item)}
              onUpdate={updateItem}
              onUpdateIncludedFlavor={updateIncludedFlavor}
              onUpdateIncludedSpec={updateIncludedSpec}
              onChangeQuantity={changeQuantity}
              onRemove={removeItem}
            />
          );
        })}
      </section>

      <div className="order-total-box">
        <span>Total del pedido</span>
        <strong>{money(total)}</strong>
      </div>

      <div className="form-divider" />

      <section className="order-customer-section">
        <h4>4. Datos del cliente</h4>

        <div className="customer-fields-grid">
          <label className="form-field">
            <span>Nombre del cliente</span>
            <input
              value={customerName}
              onChange={(event) =>
                setCustomerName(event.target.value)
              }
              placeholder="Nombre"
            />
          </label>

          <label className="form-field">
            <span>Teléfono / WhatsApp</span>
            <input
              type="tel"
              value={customerPhone}
              onChange={(event) =>
                setCustomerPhone(event.target.value)
              }
              placeholder="10 dígitos"
            />
          </label>
        </div>
      </section>

      <div className="form-divider" />

      <section>
        <h4>5. Entrega y pago</h4>

        <div className="choice-grid">
          <button
            type="button"
            className={`choice-button ${
              orderType === "delivery" ? "active" : ""
            }`}
            onClick={() => setOrderType("delivery")}
          >
            <MapPin size={19} />
            <span>Entrega a domicilio</span>
          </button>

          <button
            type="button"
            className={`choice-button ${
              orderType === "local" ? "active" : ""
            }`}
            onClick={() => setOrderType("local")}
          >
            <Store size={19} />
            <span>Recoger en local</span>
          </button>
        </div>

        {orderType === "delivery" && (
          <div className="order-extra-fields">
            <label className="form-field">
              <span>Dirección de entrega *</span>
              <input
                value={address}
                onChange={(event) =>
                  setAddress(event.target.value)
                }
                placeholder="Calle, número, colonia..."
                required
              />
            </label>

            <label className="form-field">
              <span>Indicaciones para llegar</span>
              <input
                value={deliveryInstructions}
                onChange={(event) =>
                  setDeliveryInstructions(event.target.value)
                }
                placeholder="Entre calles, referencias..."
              />
            </label>
          </div>
        )}

        <p className="form-field-label">Método de pago</p>

        <div className="choice-grid">
          <button
            type="button"
            className={`choice-button ${
              paymentMethod === "cash" ? "active" : ""
            }`}
            onClick={() => setPaymentMethod("cash")}
          >
            <Banknote size={19} />
            <span>Efectivo</span>
          </button>

          <button
            type="button"
            className={`choice-button ${
              paymentMethod === "card" ? "active" : ""
            }`}
            onClick={() => setPaymentMethod("card")}
          >
            <Banknote size={19} />
            <span>Tarjeta</span>
          </button>
        </div>
      </section>

      <div className="form-divider" />

      <section className="order-extra-fields">
        <h4>6. Información adicional</h4>

        <label className="form-field">
          <span>Observaciones generales</span>
          <textarea
            rows={2}
            value={observations}
            onChange={(event) =>
              setObservations(event.target.value)
            }
            placeholder="Alguna indicación adicional..."
          />
        </label>

        <label className="form-field">
          <span>¿Quién tomó el pedido?</span>
          <select
            value={takenBy}
            onChange={(event) => setTakenBy(event.target.value)}
          >
            {teamMembers.map((member) => (
              <option key={member} value={member}>
                {member}
              </option>
            ))}
          </select>
        </label>
      </section>

      <button type="submit" className="save-order-button">
        {editingOrder ? (
          <>
            <Pencil size={18} />
            Guardar cambios
          </>
        ) : (
          <>
            <Plus size={19} />
            Registrar pedido
          </>
        )}
      </button>

      {editingOrder && (
        <button
          type="button"
          className="cancel-edit-button"
          onClick={resetForm}
        >
          <X size={17} />
          Cancelar edición
        </button>
      )}
    </form>
  );
}

export default OrderForm;
