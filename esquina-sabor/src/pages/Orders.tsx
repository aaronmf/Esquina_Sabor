
import { useState } from "react";
import type { FormEvent } from "react";

import {
    Plus,
    Trash2,
    ClipboardList,
    MapPin,
    Store,
    Banknote,
    MessageCircle,
} from "lucide-react";

import type {
    Order,
    OrderItem,
    Brand,
    PaymentMethod,
    OrderType,
    OrderStatus,
} from "../types";

type OrdersProps = {
    orders: Order[];
    onAddOrder: (order: Order) => void;
    onUpdateOrderStatus: (
        orderId: string,
        status: OrderStatus
    ) => void;
    onDeleteOrder: (orderId: string) => void;
};

const teamMembers = ["Karen", "Itzi", "Rico", "Aarón"];

function Orders({
    orders,
    onAddOrder,
    onUpdateOrderStatus,
    onDeleteOrder,
}: OrdersProps) {
    const [items, setItems] = useState<OrderItem[]>([
        {
            id: crypto.randomUUID(),
            productName: "",
            brand: "pizza-mia",
            quantity: 1,
            unitPrice: 0,
        },
    ]);

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>("cash");

    const [orderType, setOrderType] =
        useState<OrderType>("delivery");

    const [address, setAddress] = useState("");
    const [takenBy, setTakenBy] = useState("Aarón");

    const total = items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0
    );

    function updateItem(
        id: string,
        field: keyof OrderItem,
        value: string | number
    ) {
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === id
                    ? { ...item, [field]: value }
                    : item
            )
        );
    }

    function addItem() {
        setItems((currentItems) => [
            ...currentItems,
            {
                id: crypto.randomUUID(),
                productName: "",
                brand: "pizza-mia",
                quantity: 1,
                unitPrice: 0,
            },
        ]);
    }

    function removeItem(id: string) {
        if (items.length === 1) return;

        setItems((currentItems) =>
            currentItems.filter((item) => item.id !== id)
        );
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const invalidItem = items.some(
            (item) =>
                !item.productName.trim() ||
                item.quantity < 1 ||
                item.unitPrice <= 0
        );

        if (invalidItem) {
            alert("Revisa los productos, cantidades y precios.");
            return;
        }

        if (orderType === "delivery" && !address.trim()) {
            alert("Escribe la dirección de entrega.");
            return;
        }

        const newOrder: Order = {
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            items,
            paymentMethod,
            orderType,
            address: orderType === "delivery" ? address : "",
            takenBy,
            status: "pending",
            total,
        };

        onAddOrder(newOrder);

        setItems([
            {
                id: crypto.randomUUID(),
                productName: "",
                brand: "pizza-mia",
                quantity: 1,
                unitPrice: 0,
            },
        ]);

        setPaymentMethod("cash");
        setOrderType("delivery");
        setAddress("");
        setTakenBy("Aarón");

        alert("¡Pedido registrado correctamente!");
    }

    function shareOrder(order: Order) {
        const brandName = (brand: Brand) =>
            brand === "pizza-mia" ? "Pizza Mía" : "KAAMES";

        const orderDate = new Date(order.createdAt);

        const productLines = order.items.map((item) =>
            `• ${item.quantity} x ${item.productName} (${brandName(item.brand)}) — $${(item.quantity * item.unitPrice).toFixed(2)}`
        );

        const message = [
            "🛵 *PEDIDO - LA ESQUINA DEL SABOR*",
            "",
            `📋 Pedido #${order.id.slice(0, 6)}`,
            `📅 ${orderDate.toLocaleDateString("es-MX")} ${orderDate.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}`,
            "",
            "*PRODUCTOS:*",
            ...productLines,
            "",
            `💰 *TOTAL: $${order.total.toFixed(2)}*`,
            `💳 Pago: ${order.paymentMethod === "cash" ? "Efectivo" : "Tarjeta"}`,
            "",
            order.orderType === "delivery"
                ? `📍 *DIRECCIÓN DE ENTREGA:*\n${order.address}`
                : "🏪 *Pedido para recoger en el local*",
            "",
            `👤 Tomó el pedido: ${order.takenBy}`,
        ].join("\n");

        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }

    function confirmDelete(order: Order) {
        const confirmed = window.confirm(
            `¿Seguro que deseas eliminar el pedido #${order.id.slice(0, 6)}?\n\nEsta acción no se puede deshacer.`
        );

        if (confirmed) {
            onDeleteOrder(order.id);
        }
    }

    return (
        <div className="orders-page">
            <div className="page-heading">
                <div>
                    <h2>Pedidos</h2>
                    <p>Registra y administra tus pedidos.</p>
                </div>

                <span className="orders-counter">
                    {orders.length} pedidos
                </span>
            </div>

            <form className="order-form" onSubmit={handleSubmit}>
                <div className="form-section-heading">
                    <ClipboardList size={20} />
                    <h3>Nuevo pedido</h3>
                </div>

                <div className="order-products">
                    <h4>Productos del pedido</h4>

                    {items.map((item, index) => (
                        <div className="order-product-row" key={item.id}>
                            <div className="product-row-heading">
                                <span>Producto {index + 1}</span>

                                <button
                                    type="button"
                                    className="remove-item-button"
                                    onClick={() => removeItem(item.id)}
                                    disabled={items.length === 1}
                                    title="Eliminar producto"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="form-field">
                                <label>Nombre del producto</label>
                                <input
                                    type="text"
                                    placeholder="Ej. Pizza hawaiana"
                                    value={item.productName}
                                    onChange={(event) =>
                                        updateItem(item.id, "productName", event.target.value)
                                    }
                                />
                            </div>

                            <div className="product-fields-grid">
                                <div className="form-field">
                                    <label>Marca</label>
                                    <select
                                        value={item.brand}
                                        onChange={(event) =>
                                            updateItem(
                                                item.id,
                                                "brand",
                                                event.target.value as Brand
                                            )
                                        }
                                    >
                                        <option value="pizza-mia">Pizza Mía</option>
                                        <option value="kaames">KAAMES</option>
                                    </select>
                                </div>

                                <div className="form-field">
                                    <label>Cantidad</label>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={item.quantity}
                                        onChange={(event) =>
                                            updateItem(
                                                item.id,
                                                "quantity",
                                                Math.max(1, Number(event.target.value))
                                            )
                                        }
                                    />
                                </div>

                                <div className="form-field">
                                    <label>Precio unitario</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="0.00"
                                        value={item.unitPrice || ""}
                                        onChange={(event) =>
                                            updateItem(
                                                item.id,
                                                "unitPrice",
                                                Number(event.target.value)
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            <div className="product-subtotal">
                                Subtotal:{" "}
                                <strong>
                                    ${(item.quantity * item.unitPrice).toFixed(2)}
                                </strong>
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        className="add-product-button"
                        onClick={addItem}
                    >
                        <Plus size={17} />
                        Agregar otro producto
                    </button>
                </div>

                <div className="order-total-box">
                    <span>Total del pedido</span>
                    <strong>${total.toFixed(2)}</strong>
                </div>

                <div className="form-divider"></div>

                <div className="form-field">
                    <label>
                        <Banknote size={16} />
                        Forma de pago
                    </label>

                    <div className="choice-grid">
                        <button
                            type="button"
                            className={paymentMethod === "cash" ? "choice-button selected" : "choice-button"}
                            onClick={() => setPaymentMethod("cash")}
                        >
                            Efectivo
                        </button>

                        <button
                            type="button"
                            className={paymentMethod === "card" ? "choice-button selected" : "choice-button"}
                            onClick={() => setPaymentMethod("card")}
                        >
                            Tarjeta
                        </button>
                    </div>
                </div>

                <div className="form-field">
                    <label>Tipo de pedido</label>

                    <div className="choice-grid">
                        <button
                            type="button"
                            className={orderType === "delivery" ? "choice-button selected" : "choice-button"}
                            onClick={() => setOrderType("delivery")}
                        >
                            <MapPin size={17} />
                            A domicilio
                        </button>

                        <button
                            type="button"
                            className={orderType === "local" ? "choice-button selected" : "choice-button"}
                            onClick={() => setOrderType("local")}
                        >
                            <Store size={17} />
                            En local
                        </button>
                    </div>
                </div>

                {orderType === "delivery" && (
                    <div className="form-field">
                        <label>Dirección de entrega</label>
                        <textarea
                            placeholder="Calle, número, colonia y referencias..."
                            value={address}
                            onChange={(event) => setAddress(event.target.value)}
                            rows={3}
                        />
                    </div>
                )}

                <div className="form-field">
                    <label>¿Quién tomó el pedido?</label>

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
                </div>

                <button type="submit" className="save-order-button">
                    <Plus size={19} />
                    Registrar pedido
                </button>
            </form>

            <section className="registered-orders">
                <h3>Pedidos registrados</h3>

                {orders.length === 0 ? (
                    <div className="empty-orders">
                        <ClipboardList size={30} />
                        <h4>Aún no hay pedidos</h4>
                        <p>Los pedidos que registres aparecerán aquí.</p>
                    </div>
                ) : (
                    [...orders].reverse().map((order) => (
                        <article className="registered-order-card" key={order.id}>
                            <div className="registered-order-heading">
                                <strong>Pedido #{order.id.slice(0, 6)}</strong>

                                <span className={`order-status ${order.status}`}>
                                    {order.status === "pending" && "Pendiente"}
                                    {order.status === "delivered" && "Entregado"}
                                    {order.status === "cancelled" && "Cancelado"}
                                </span>
                            </div>

                            <p>
                                {order.items.map((item) =>
                                    `${item.quantity} x ${item.productName}`
                                ).join(", ")}
                            </p>

                            <div className="order-delivery-info">
                                {order.orderType === "delivery" ? (
                                    <>
                                        <MapPin size={16} />
                                        <span>{order.address}</span>
                                    </>
                                ) : (
                                    <>
                                        <Store size={16} />
                                        <span>Pedido para recoger en el local</span>
                                    </>
                                )}
                            </div>

                            <div className="registered-order-footer">
                                <span>
                                    {order.paymentMethod === "cash" ? "Efectivo" : "Tarjeta"}
                                    {" · "}
                                    {order.takenBy}
                                </span>
                                <strong>${order.total.toFixed(2)}</strong>
                            </div>

                            <div className="order-actions">
                                <button
                                    type="button"
                                    className="share-order-button"
                                    onClick={() => shareOrder(order)}
                                >
                                    <MessageCircle size={17} />
                                    Compartir por WhatsApp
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
                                            Marcar como entregado
                                        </button>

                                        <button
                                            type="button"
                                            className="cancel-order-button"
                                            onClick={() => {
                                                if (window.confirm("¿Seguro que deseas cancelar este pedido?")) {
                                                    onUpdateOrderStatus(order.id, "cancelled");
                                                }
                                            }}
                                        >
                                            Cancelar
                                        </button>
                                    </>
                                )}
                            </div>

                            <button
                                type="button"
                                className="delete-order-button"
                                onClick={() => confirmDelete(order)}
                            >
                                <Trash2 size={16} />
                                Eliminar pedido
                            </button>
                        </article>
                    ))
                )}
            </section>
        </div>
    );
}

export default Orders;
