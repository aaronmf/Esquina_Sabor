
import { useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Minus,
  Trash2,
  ClipboardList,
  MapPin,
  Store,
  Banknote,
  MessageCircle,
  Phone,
  Pencil,
  X,
} from "lucide-react";

import type {
  Order,
  OrderItem,
  PaymentMethod,
  OrderType,
  ProductCategory,
} from "../types";

import { CATALOG, type CatalogProduct } from "../data/products";

import {
  calculateProductPrice,
  calculatePromotionPrice,
  calculateOrderTotal,
} from "../utils/pricing";

type OrdersProps = {
  orders: Order[];
  onAddOrder: (order: Order) => void;
  onUpdateOrder: (order: Order) => void;
  onUpdateOrderStatus: (id: string, status: Order["status"]) => void;
  onDeleteOrder: (id: string) => void;
};

type DraftOrderItem = {
  id: string;
  productId: string;
  quantity: number;
  flavor: string;
  specifications: string;
  includedFlavors: Record<string, string>;
  includedSpecs: Record<string, string>;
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

const money = (amount: number) =>
  amount.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
  });

const createId = () => crypto.randomUUID();

function createDraftItem(product: CatalogProduct): DraftOrderItem {
  const includedFlavors: Record<string, string> = {};

  product.includedItems?.forEach((item) => {
    includedFlavors[item.id] = item.flavorOptions?.[0] ?? "";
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
}

function Orders({
  orders,
  onAddOrder,
  onUpdateOrder,
  onUpdateOrderStatus,
  onDeleteOrder,
}: OrdersProps) {
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);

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
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [observations, setObservations] = useState("");
  const [takenBy, setTakenBy] = useState("Aarón");

  const availableProducts = useMemo(
    () => CATALOG.filter((product) => product.category === activeCategory),
    [activeCategory]
  );

  const getProduct = (productId: string) =>
    CATALOG.find((product) => product.id === productId);

  const getDraftPrice = (item: DraftOrderItem) => {
    const product = getProduct(item.productId);

    if (!product) return 0;

    if (product.includedItems?.length) {
      const selectedFlavors = product.includedItems.map(
        (included) => item.includedFlavors[included.id] ?? ""
      );

      return calculatePromotionPrice(product, selectedFlavors);
    }

    return calculateProductPrice(product, item.flavor);
  };

  const total = items.reduce(
    (sum, item) => sum + getDraftPrice(item) * item.quantity,
    0
  );

  const addProduct = (product: CatalogProduct) => {
    setItems((current) => [...current, createDraftItem(product)]);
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
    specifications: string
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.id === itemId
          ? {
              ...item,
              includedSpecs: {
                ...item.includedSpecs,
                [includedId]: specifications,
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
          ? { ...item, quantity: Math.max(1, item.quantity + amount) }
          : item
      )
    );
  };

  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  // Convierte los productos del formulario al formato de pedido
  const convertToOrderItems = (): OrderItem[] => {
    return items.map((draft) => {
      const product = getProduct(draft.productId);

      if (!product) {
        throw new Error("No se encontró uno de los productos.");
      }

      let flavor = draft.flavor;
      let specifications = draft.specifications;

      if (product.includedItems?.length) {
        flavor = product.includedItems
          .map((included) => {
            const selectedFlavor =
              draft.includedFlavors[included.id] || "Sin seleccionar";

            return `${included.name}: ${selectedFlavor}`;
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
  };

  // Restablece el formulario
  const resetForm = () => {
    setEditingOrderId(null);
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
  };

  // Carga un pedido existente para modificarlo
  const startEditing = (order: Order) => {
    const draftItems: DraftOrderItem[] = order.items.map((orderItem) => {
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

    setEditingOrderId(order.id);
    setItems(draftItems);
    setCustomerName(order.customerName ?? "");
    setCustomerPhone(order.customerPhone ?? "");
    setPaymentMethod(order.paymentMethod);
    setOrderType(order.orderType);
    setAddress(order.address);
    setDeliveryInstructions(order.deliveryInstructions ?? "");
    setObservations(order.observations ?? "");
    setTakenBy(order.takenBy);

    const firstProduct = getProduct(order.items[0]?.productId ?? "");

    if (firstProduct) {
      setActiveCategory(firstProduct.category);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Registra o pedido nuevo o guarda los cambios de uno existente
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

    const existingOrder = editingOrderId
      ? orders.find((order) => order.id === editingOrderId)
      : undefined;

    const updatedOrder: Order = {
      id: editingOrderId ?? createId(),
      createdAt: existingOrder?.createdAt ?? new Date().toISOString(),
      items: orderItems,
      customerName: customerName.trim() || undefined,
      customerPhone: customerPhone.trim() || undefined,
      paymentMethod,
      orderType,
      address: orderType === "delivery" ? address.trim() : "",
      deliveryInstructions: deliveryInstructions.trim() || undefined,
      observations: observations.trim() || undefined,
      takenBy,
      status: existingOrder?.status ?? "pending",
      total: orderTotal,
    };

    if (editingOrderId) {
      onUpdateOrder(updatedOrder);
    } else {
      onAddOrder(updatedOrder);
    }

    const wasEditing = Boolean(editingOrderId);

    resetForm();

    alert(
      wasEditing
        ? "¡Pedido actualizado correctamente!"
        : "¡Pedido registrado correctamente!"
    );
  };

  // Comparte el pedido por WhatsApp
  const shareOrder = (order: Order) => {
    const productsText = order.items
      .map((item) => {
        const details = [
          item.flavor,
          item.specifications,
        ]
          .filter(Boolean)
          .join(" | ");

        return `${item.quantity}x ${item.productName}${
          details ? ` (${details})` : ""
        } - ${money(item.unitPrice * item.quantity)}`;
      })
      .join("\n");

    const message = [
      "¡Nuevo pedido de La Esquina del Sabor!",
      "",
      order.customerName
        ? `Cliente: ${order.customerName}`
        : "",
      order.customerPhone
        ? `Teléfono: ${order.customerPhone}`
        : "",
      "",
      "Pedido:",
      productsText,
      "",
      `TOTAL: ${money(order.total)}`,
      `Pago: ${
        order.paymentMethod === "cash" ? "Efectivo" : "Tarjeta"
      }`,
      "",
      order.orderType === "delivery"
        ? `Dirección: ${order.address}`
        : "Recoger en mostrador",
      order.deliveryInstructions
        ? `Indicaciones: ${order.deliveryInstructions}`
        : "",
      order.observations
        ? `Observaciones: ${order.observations}`
        : "",
      "",
      `Tomó el pedido: ${order.takenBy}`,
    ]
      .filter(Boolean)
      .join("\n");

    const phone = order.customerPhone?.replace(/\D/g, "") ?? "";

    const whatsappUrl = phone
      ? `https://wa.me/${phone.length === 10 ? `52${phone}` : phone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank");
  };

  const confirmDelete = (id: string) => {
    if (window.confirm("¿Seguro que deseas eliminar este pedido?")) {
      onDeleteOrder(id);

      if (editingOrderId === id) {
        resetForm();
      }
    }
  };

  const openMaps = (orderAddress: string) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      orderAddress
    )}`;

    window.open(url, "_blank");
  };

  const getStatusLabel = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "Pendiente";
      case "delivered":
        return "Entregado";
      case "cancelled":
        return "Cancelado";
      default:
        return status;
    }
  };

  return (
    <div className="orders-page">
      <div className="page-heading">
        <div>
          <h2>Pedidos</h2>
          <p>Registra y administra los pedidos.</p>
        </div>

        <div className="orders-counter">
          <ClipboardList size={20} />
          <span>{orders.length} pedidos</span>
        </div>
      </div>

      <form className="order-form" onSubmit={handleSubmit}>
        <div className="form-section-heading">
          <div>
            <h3>
              {editingOrderId ? "Editar pedido" : "Nuevo pedido"}
            </h3>
            <p>
              {editingOrderId
                ? "Modifica los datos y guarda los cambios."
                : "Selecciona los productos del pedido."}
            </p>
          </div>

          {editingOrderId && (
            <span className="editing-order-label">
              Editando
            </span>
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

            const itemPrice = getDraftPrice(item);
            const isPromotion = Boolean(product.includedItems?.length);

            return (
              <div className="catalog-order-item" key={item.id}>
                <div className="catalog-order-item-heading">
                  <div>
                    <span className="catalog-item-number">
                      Producto {index + 1}
                    </span>
                    <h4>{product.name}</h4>
                    <p>{money(itemPrice)} por unidad</p>
                  </div>

                  <button
                    type="button"
                    className="remove-item-button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Eliminar producto"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                {product.flavorOptions &&
                  product.flavorOptions.length > 0 && (
                    <div className="catalog-item-options">
                      <label className="form-field">
                        <span>Sabor / opción</span>
                        <select
                          value={item.flavor}
                          onChange={(event) =>
                            updateItem(item.id, {
                              flavor: event.target.value,
                            })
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

                      {(item.flavor === "Mitad y mitad" ||
                        item.flavor === "3 ingredientes" ||
                        item.flavor === "Otros") && (
                        <label className="form-field">
                          <span>
                            {item.flavor === "Mitad y mitad"
                              ? "Especifica las dos mitades"
                              : item.flavor === "3 ingredientes"
                                ? "Especifica los ingredientes"
                                : "Especifica el sabor"}
                          </span>
                          <input
                            type="text"
                            value={item.specifications}
                            onChange={(event) =>
                              updateItem(item.id, {
                                specifications: event.target.value,
                              })
                            }
                            placeholder="Escribe aquí..."
                          />
                        </label>
                      )}
                    </div>
                  )}

                {isPromotion && (
                  <div className="catalog-promotion-options">
                    <p className="catalog-promotion-title">
                      Personaliza los productos incluidos:
                    </p>

                    {product.includedItems?.map((included) => {
                      const selectedFlavor =
                        item.includedFlavors[included.id] ?? "";

                      const needsSpecifications =
                        selectedFlavor === "Mitad y mitad" ||
                        selectedFlavor === "3 ingredientes" ||
                        selectedFlavor === "Otros";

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
                                  updateIncludedFlavor(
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
                                type="text"
                                value={selectedFlavor}
                                onChange={(event) =>
                                  updateIncludedFlavor(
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
                              <span>Especificaciones de {included.name}</span>
                              <input
                                type="text"
                                value={
                                  item.includedSpecs[included.id] ?? ""
                                }
                                onChange={(event) =>
                                  updateIncludedSpec(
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
                          updateItem(item.id, {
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
                      type="text"
                      value={item.specifications}
                      onChange={(event) =>
                        updateItem(item.id, {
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
                      onClick={() => changeQuantity(item.id, -1)}
                      aria-label="Disminuir cantidad"
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() => changeQuantity(item.id, 1)}
                      aria-label="Aumentar cantidad"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <strong>{money(itemPrice * item.quantity)}</strong>
                </div>
              </div>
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
                type="text"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Nombre"
              />
            </label>

            <label className="form-field">
              <span>Teléfono / WhatsApp</span>
              <input
                type="tel"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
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
                  type="text"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Calle, número, colonia..."
                  required
                />
              </label>

              <label className="form-field">
                <span>Indicaciones para llegar</span>
                <input
                  type="text"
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
              onChange={(event) => setObservations(event.target.value)}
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
          {editingOrderId ? (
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

        {editingOrderId && (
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

      <section className="registered-orders">
        <div className="page-heading">
          <div>
            <h3>Pedidos registrados</h3>
            <p>Consulta y administra los pedidos.</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="empty-orders">
            <ClipboardList size={34} />
            <p>Aún no hay pedidos registrados.</p>
          </div>
        ) : (
          orders.map((order) => (
            <article className="registered-order-card" key={order.id}>
              <div className="registered-order-heading">
                <div>
                  <span className="order-date">
                    {new Date(order.createdAt).toLocaleString("es-MX", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>

                  <h4>{order.customerName || "Pedido sin nombre"}</h4>

                  {order.customerPhone && (
                    <a
                      className="order-phone-link"
                      href={`tel:${order.customerPhone}`}
                    >
                      <Phone size={14} />
                      {order.customerPhone}
                    </a>
                  )}
                </div>

                <span className={`order-status ${order.status}`}>
                  {getStatusLabel(order.status)}
                </span>
              </div>

              <div className="registered-order-products">
                {order.items.map((item) => (
                  <div className="registered-order-product" key={item.id}>
                    <span>
                      {item.quantity}x {item.productName}
                    </span>

                    <strong>
                      {money(item.unitPrice * item.quantity)}
                    </strong>

                    {item.flavor && <small>{item.flavor}</small>}

                    {item.specifications && (
                      <small>{item.specifications}</small>
                    )}
                  </div>
                ))}
              </div>

              <div className="order-delivery-info">
                {order.orderType === "delivery" ? (
                  <button
                    type="button"
                    className="order-map-link"
                    onClick={() => openMaps(order.address)}
                  >
                    <MapPin size={15} />
                    {order.address || "Sin dirección"}
                  </button>
                ) : (
                  <span>
                    <Store size={15} />
                    Recoger en local
                  </span>
                )}

                {order.deliveryInstructions && (
                  <small>{order.deliveryInstructions}</small>
                )}

                <span>
                  {order.paymentMethod === "cash"
                    ? "Efectivo"
                    : "Tarjeta"}{" "}
                  · Tomó: {order.takenBy}
                </span>
              </div>

              {order.observations && (
                <p className="registered-order-observations">
                  {order.observations}
                </p>
              )}

              <div className="registered-order-footer">
                <strong>{money(order.total)}</strong>

                <div className="order-actions">
                  <button
                    type="button"
                    className="edit-order-button"
                    onClick={() => startEditing(order)}
                  >
                    <Pencil size={15} />
                    Editar
                  </button>

                  <button
                    type="button"
                    className="share-order-button"
                    onClick={() => shareOrder(order)}
                  >
                    <MessageCircle size={16} />
                    WhatsApp
                  </button>

                  {order.status === "pending" && (
                    <>
                      <button
                        type="button"
                        className="mark-delivered-button"
                        onClick={() =>
                          onUpdateOrderStatus(order.id, "delivered")
                        }
                      >
                        Entregado
                      </button>

                      <button
                        type="button"
                        className="cancel-order-button"
                        onClick={() =>
                          onUpdateOrderStatus(order.id, "cancelled")
                        }
                      >
                        Cancelar
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    className="delete-order-button"
                    onClick={() => confirmDelete(order.id)}
                    aria-label="Eliminar pedido"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

export default Orders;
