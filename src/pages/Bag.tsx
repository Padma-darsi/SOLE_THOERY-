
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Tag,
  Trash2,
  Undo2,
  ShoppingBag,
  CheckCircle
} from "lucide-react";

import { products, type ShoeSize } from "../data/products";

import {
  removeFromCart,
  updateQuantity,
  updateItemSize,
  restoreCartItem,
  type CartItem,
} from "../features/cart/cartSlice";

import { addToWishlist } from "../features/wishlist/wishlistSlice";
import { removeCoupon } from "../features/coupon/couponSlice";

import {
  getCouponByCode,
  getCouponEligibility,
} from "../data/coupons";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { calculateCartTotals } from "../utils/calculations";
import { formatCurrency } from "../utils/currency";

function Bag() {
  const dispatch = useAppDispatch();

  const cartItems = useAppSelector((state) => state.cart.items);

  const wishlistIds = useAppSelector(
    (state) => state.wishlist.ids
  );

  const appliedCouponCode = useAppSelector(
    (state) => state.coupon.appliedCouponCode
  );

  const [removedItem, setRemovedItem] = useState<CartItem | null>(
    null
  );

  const [message, setMessage] = useState("");

  const totals = calculateCartTotals(
    cartItems,
    appliedCouponCode
  );

  // Automatically remove a coupon if it becomes ineligible.
  useEffect(() => {
    if (!appliedCouponCode) return;

    const coupon = getCouponByCode(appliedCouponCode);

    const isEligible =
      coupon &&
      getCouponEligibility(coupon, totals.subtotal).eligible;

    if (!isEligible) {
      dispatch(removeCoupon());
    }
  }, [appliedCouponCode, totals.subtotal, dispatch]);

  // Clear the Undo message after five seconds.
  useEffect(() => {
    if (!removedItem) return;

    const timer = setTimeout(() => {
      setRemovedItem(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [removedItem]);

  const handleRemove = (item: CartItem) => {
    setRemovedItem(item);
    setMessage("");
    dispatch(
      removeFromCart({
        productId: item.productId,
        size: item.size,
      })
    );
  };

  const handleUndo = () => {
    if (!removedItem) return;

    dispatch(restoreCartItem(removedItem));
    setRemovedItem(null);
    setMessage("Item restored to your bag.");
  };

  const handleMoveToWishlist = (item: CartItem) => {
    if (!wishlistIds.includes(item.productId)) {
      dispatch(addToWishlist(item.productId));
    }

    dispatch(
      removeFromCart({
        productId: item.productId,
        size: item.size,
      })
    );

    setRemovedItem(null);
    setMessage("Item moved to your wishlist.");
  };

  const handleQuantityChange = (
    item: CartItem,
    change: number
  ) => {
    dispatch(
      updateQuantity({
        productId: item.productId,
        size: item.size,
        quantity: item.quantity + change,
      })
    );
  };

  const handleSizeChange = (
    item: CartItem,
    newSize: ShoeSize
  ) => {
    dispatch(
      updateItemSize({
        productId: item.productId,
        oldSize: item.size,
        newSize,
      })
    );
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
  };

  const getProduct = (productId: number) => {
    return products.find((product) => product.id === productId);
  };

  // Empty bag screen
  if (cartItems.length === 0) {
    return (
      <main className="bag-page">
        <div className="bag-empty">
          <div className="empty-bag-icon">
            <ShoppingBag size={58} strokeWidth={1.3} />
          </div>

          <p className="eyebrow">YOUR BAG</p>

          <h1>Your bag is taking a break.</h1>

          <p>
            Looks like you haven't added anything yet.
            Find your next favourite pair and make it yours.
          </p>

          {message && (
            <div className="wishlist-message">
              <CheckCircle size={17} />
              {message}
            </div>
          )}

          {removedItem && (
            <div className="undo-message">
              <span>Item removed from your bag.</span>

              <button type="button" onClick={handleUndo}>
                <Undo2 size={15} />
                Undo
              </button>
            </div>
          )}

          <Link to="/" className="continue-shopping-button">
            Explore sneakers
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bag-page">
      <div className="bag-heading">
        <div>
          <p className="eyebrow">YOUR SELECTION</p>
          <h1>Your bag.</h1>

          <p>
            {cartItems.reduce(
              (total, item) => total + item.quantity,
              0
            )}{" "}
            items ready for their next adventure.
          </p>
        </div>

        <Link to="/" className="back-to-shop">
          <ArrowLeft size={17} />
          Continue shopping
        </Link>
      </div>

      {removedItem && (
        <div className="undo-message">
          <span>Item removed from your bag.</span>

          <button type="button" onClick={handleUndo}>
            <Undo2 size={15} />
            Undo
          </button>
        </div>
      )}

      {message && (
        <div className="wishlist-message">
          <CheckCircle size={17} />
          {message}
        </div>
      )}

      <div className="bag-layout">
        {/* BAG ITEMS */}
        <section className="bag-items-section">
          {cartItems.map((item) => {
            const product = getProduct(item.productId);

            if (!product) return null;

            return (
              <article
                className="bag-item"
                key={`${item.productId}-${item.size}`}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="bag-item-image"
                />

                <div className="bag-item-details">
                  <p className="product-brand">
                    {product.brand}
                  </p>

                  <h2>{product.name}</h2>

                  <p className="bag-item-price">
                    {formatCurrency(product.price)}
                  </p>

                  <label
                    htmlFor={`size-${product.id}-${item.size}`}
                  >
                    Shoe size
                  </label>

                  <select
                    id={`size-${product.id}-${item.size}`}
                    value={item.size}
                    onChange={(event) =>
                      handleSizeChange(
                        item,
                        event.target.value as ShoeSize
                      )
                    }
                  >
                    {product.sizes.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>

                  <div className="quantity-control">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        handleQuantityChange(item, -1)
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() =>
                        handleQuantityChange(item, 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  <div className="bag-item-actions">
                    <button
                      type="button"
                      className="move-wishlist-button"
                      onClick={() =>
                        handleMoveToWishlist(item)
                      }
                    >
                      <Heart size={15} />
                      Move to wishlist
                    </button>

                    <button
                      type="button"
                      className="remove-item-button"
                      onClick={() => handleRemove(item)}
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  </div>
                </div>

                <div className="bag-item-total">
                  <strong>
                    {formatCurrency(
                      product.price * item.quantity
                    )}
                  </strong>
                </div>
              </article>
            );
          })}

          {/* COUPON LINK */}
          <div className="coupon-prompt">
            <div>
              <Tag size={21} />

              <div>
                <strong>
                  {totals.appliedCoupon
                    ? "Want to try another offer?"
                    : "Have a coupon code?"}
                </strong>

                <p>
                  Find an offer that makes your order even better.
                </p>
              </div>
            </div>

            <Link to="/coupons">
              View coupons
            </Link>
          </div>
        </section>

        {/* PRICE SUMMARY */}
        <aside className="bag-summary">
          <h2>Price details</h2>

          {/* APPLIED COUPON */}
          {totals.appliedCoupon && (
            <div className="applied-coupon-box">
              <div>
                <span className="applied-coupon-label">
                  <Tag size={15} />
                  COUPON APPLIED
                </span>

                <strong>
                  {totals.appliedCoupon.code}
                </strong>

                <p>{totals.appliedCoupon.title}</p>
              </div>

              <div className="applied-coupon-saving">
                <strong>
                  - {formatCurrency(totals.couponDiscount)}
                </strong>

                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          {/* FREE DELIVERY PROGRESS */}
          <div className="delivery-progress">
            {totals.subtotal < 1000 ? (
              <>
                <p>
                  Add{" "}
                  <strong>
                    {formatCurrency(
                      totals.amountForFreeDelivery
                    )}
                  </strong>{" "}
                  more for free delivery.
                </p>

                <div className="delivery-progress-track">
                  <div
                    className="delivery-progress-fill"
                    style={{
                      width: `${Math.min(
                        (totals.subtotal / 1000) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </>
            ) : (
              <p>
                <CheckCircle size={15} />
                You've unlocked free delivery!
              </p>
            )}
          </div>

          <div className="price-row">
            <span>Total MRP</span>
            <span>{formatCurrency(totals.totalMRP)}</span>
          </div>

          <div className="price-row discount-row">
            <span>Product discount</span>
            <span>
              - {formatCurrency(totals.productDiscount)}
            </span>
          </div>

          <div className="price-row discount-row">
            <span>Coupon discount</span>
            <span>
              - {formatCurrency(totals.couponDiscount)}
            </span>
          </div>

          <div className="price-row">
            <span>Delivery fee</span>

            <span>
              {totals.deliveryFee === 0
                ? "FREE"
                : formatCurrency(totals.deliveryFee)}
            </span>
          </div>

          <div className="price-divider" />

          <div className="price-row payable-row">
            <strong>Amount payable</strong>

            <strong>
              {formatCurrency(totals.amountPayable)}
            </strong>
          </div>

          <div className="savings-highlight">
            You're saving {formatCurrency(totals.savings)} on
            this order!
          </div>

          <Link to="/checkout" className="checkout-button">
            Proceed to checkout
            <ArrowLeft
              size={17}
              style={{ transform: "rotate(180deg)" }}
            />
          </Link>

          <p className="secure-checkout-note">
            Secure checkout · Easy returns · Good choices
          </p>
        </aside>
      </div>
    </main>
  );
}

export default Bag;
