
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  MapPin,
  PackageCheck,
  Share2,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { useAppDispatch } from "../app/hooks";
import { clearCart } from "../features/cart/cartSlice";
import { removeCoupon } from "../features/coupon/couponSlice";
import { formatCurrency } from "../utils/currency";

interface OrderItem {
  productId: number;
  name: string;
  brand: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
}

interface OrderAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  type: string;
}

interface Order {
  orderId: string;
  amount: number;
  items: OrderItem[];
  address: OrderAddress;
  paymentMethod: string;
  paymentLabel: string;
  deliverySlot: string | null;
  date: string;
}

interface LocationState {
  order?: Order;
}

function Success() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [shareMessage, setShareMessage] = useState("");

  const order = (location.state as LocationState | null)?.order;

  // A success page must have a completed order to display.
  useEffect(() => {
    if (!order) {
      navigate("/", { replace: true });
    }
  }, [order, navigate]);

  const orderDate = useMemo(
    () => (order ? new Date(order.date) : new Date()),
    [order]
  );

  const estimatedDelivery = useMemo(() => {
    const deliveryDate = new Date(orderDate);
    deliveryDate.setDate(deliveryDate.getDate() + 4);
    return deliveryDate;
  }, [orderDate]);

  if (!order) return null;

  const formattedOrderDate = orderDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const formattedDeliveryDate = estimatedDelivery.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const totalItems = order.items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const receiptText = [
    "SOLE THEORY",
    "ORDER PAYMENT RECEIPT",
    "--------------------------------",
    `Order ID: ${order.orderId}`,
    `Date: ${formattedOrderDate}`,
    `Payment: ${order.paymentLabel}`,
    `Amount paid: ${formatCurrency(order.amount)}`,
    "",
    "ITEMS",
    ...order.items.map(
      (item) =>
        `${item.brand} ${item.name} | ${item.size} | Qty: ${item.quantity} | ${formatCurrency(item.price * item.quantity)}`
    ),
    "",
    `Estimated delivery: ${formattedDeliveryDate}`,
    "--------------------------------",
    "Thank you for shopping with SOLE THEORY!",
  ].join("\n");

  const handleContinueShopping = () => {
    dispatch(clearCart());
    dispatch(removeCoupon());
    navigate("/", { replace: true });
  };

  const handleDownloadReceipt = () => {
    const receipt = new Blob([receiptText], {
      type: "text/plain;charset=utf-8",
    });

    const receiptUrl = URL.createObjectURL(receipt);
    const link = document.createElement("a");

    link.href = receiptUrl;
    link.download = `SOLE-THEORY-${order.orderId}-receipt.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(receiptUrl);
  };

  const handleShareReceipt = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `SOLE THEORY Order ${order.orderId}`,
          text: receiptText,
        });
        setShareMessage("Receipt shared successfully.");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(receiptText);
        setShareMessage("Receipt copied. You can now share it.");
      } else {
        setShareMessage("Sharing is not supported by this browser.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        setShareMessage("");
      } else {
        setShareMessage("Unable to share right now. Try downloading instead.");
      }
    }
  };

  return (
    <main className="success-page">
      <div className="success-container">
        <section className="success-hero">
          <div className="success-animation" aria-label="Payment successful">
            <div className="success-animation-ring">
              <Check size={42} strokeWidth={3} />
            </div>
            <span className="success-confetti success-confetti-one" />
            <span className="success-confetti success-confetti-two" />
            <span className="success-confetti success-confetti-three" />
            <span className="success-confetti success-confetti-four" />
          </div>

          <p className="success-eyebrow">PAYMENT CONFIRMED</p>
          <h1>You're all set.</h1>
          <p className="success-subtitle">
            Your order is officially in. We're getting your kicks ready.
          </p>

          <div className="success-order-id">
            <span>ORDER ID</span>
            <strong>{order.orderId}</strong>
          </div>
        </section>

        <section className="success-payment-card">
          <div className="success-payment-main">
            <div>
              <span className="success-detail-label">AMOUNT PAID</span>
              <h2>{formatCurrency(order.amount)}</h2>
            </div>
            <span className="success-paid-badge">
              <CheckCircle2 size={15} />
              Paid
            </span>
          </div>

          <div className="success-payment-details">
            <div className="success-detail">
              <span>Payment method</span>
              <strong>{order.paymentLabel}</strong>
            </div>
            <div className="success-detail">
              <span>Payment date</span>
              <strong>{formattedOrderDate}</strong>
            </div>
          </div>
        </section>

        <section className="success-delivery-card">
          <div className="success-delivery-icon">
            <Truck size={23} />
          </div>
          <div className="success-delivery-content">
            <span className="success-detail-label">ESTIMATED DELIVERY</span>
            <h3>{formattedDeliveryDate}</h3>
            <p>Your fresh pair is on its way to your doorstep.</p>
          </div>
          <PackageCheck
            className="success-delivery-decoration"
            size={36}
          />
        </section>

        <section className="success-items-section">
          <div className="success-section-heading">
            <div>
              <h2>What's in the box?</h2>
              <p>
                {totalItems} {totalItems === 1 ? "item" : "items"} in your order
              </p>
            </div>
            <ShoppingBag size={21} />
          </div>

          <div className="success-items-list">
            {order.items.map((item, index) => (
              <div
                className="success-item"
                key={`${item.productId}-${item.size}-${index}`}
              >
                <div className="success-item-image">
                  <img src={item.image} alt={item.name} />
                </div>

                <div className="success-item-info">
                  <span>{item.brand}</span>
                  <h3>{item.name}</h3>
                  <p>
                    Size: {item.size} <span>·</span> Qty: {item.quantity}
                  </p>
                </div>

                <strong className="success-item-price">
                  {formatCurrency(item.price * item.quantity)}
                </strong>
              </div>
            ))}
          </div>
        </section>

        {order.address && (
          <section className="success-address-section">
            <div className="success-address-heading">
              <MapPin size={19} />
              <h2>Delivering to</h2>
            </div>

            <div className="success-address-content">
              <strong>{order.address.fullName}</strong>
              <p>{order.address.line1}</p>
              {order.address.line2 && <p>{order.address.line2}</p>}
              {order.address.landmark && (
                <p>{order.address.landmark}</p>
              )}
              <p>
                {order.address.city}, {order.address.state} -{" "}
                {order.address.pincode}
              </p>
              <p>Phone: {order.address.phone}</p>
            </div>
          </section>
        )}

        <section className="success-next-step">
          <div className="success-next-icon">
            <Clock3 size={19} />
          </div>
          <div>
            <strong>What's next?</strong>
            <p>
              We'll prepare your order for dispatch. Keep your order ID handy
              for reference.
            </p>
          </div>
        </section>

        <section className="success-actions">
          <button
            type="button"
            className="success-continue-button"
            onClick={handleContinueShopping}
          >
            Continue shopping
            <ArrowRight size={18} />
          </button>

          <div className="success-receipt-actions">
            <button
              type="button"
              className="success-receipt-button"
              onClick={handleDownloadReceipt}
            >
              <Download size={17} />
              Download receipt
            </button>

            <button
              type="button"
              className="success-receipt-button"
              onClick={handleShareReceipt}
            >
              <Share2 size={17} />
              Share receipt
            </button>
          </div>

          {shareMessage && (
            <p className="success-share-message" role="status">
              {shareMessage}
            </p>
          )}
        </section>

        <p className="success-footer-note">
          Thanks for choosing SOLE THEORY. Step out in style.
        </p>
      </div>
    </main>
  );
}

export default Success;
