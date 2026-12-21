
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Sparkles,
  Tag,
  TicketPercent,
} from "lucide-react";

import {
  coupons,
  getBestCoupon,
  getCouponByCode,
  getCouponDiscount,
  getCouponEligibility,
  formatExpiryDate,
  isCouponExpired,
} from "../data/coupons";

import { applyCoupon } from "../features/coupon/couponSlice";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { calculateCartTotals } from "../utils/calculations";
import { formatCurrency } from "../utils/currency";

function Coupons() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const cartItems = useAppSelector((state) => state.cart.items);

  const appliedCouponCode = useAppSelector(
    (state) => state.coupon.appliedCouponCode
  );

  const [manualCode, setManualCode] = useState("");
  const [error, setError] = useState("");
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState("");

  const totals = calculateCartTotals(cartItems);

  const bestOffer = useMemo(
    () => getBestCoupon(totals.subtotal),
    [totals.subtotal]
  );

  const availableCoupons = coupons.filter(
    (coupon) =>
      getCouponEligibility(coupon, totals.subtotal).eligible
  );

  const unavailableCoupons = coupons.filter(
    (coupon) =>
      !getCouponEligibility(coupon, totals.subtotal).eligible
  );

  const handleApplyCoupon = (code: string) => {
    setError("");

    if (cartItems.length === 0) {
      setError("Add a sneaker to your bag before applying a coupon.");
      return;
    }

    const normalizedCode = code.trim().toUpperCase();

    if (!normalizedCode) {
      setError("Please enter a coupon code.");
      return;
    }

    const coupon = getCouponByCode(normalizedCode);

    if (!coupon) {
      setError("Invalid coupon code. Please check and try again.");
      return;
    }

    if (isCouponExpired(coupon)) {
      setError("This coupon has expired. Try another offer.");
      return;
    }

    const eligibility = getCouponEligibility(
      coupon,
      totals.subtotal
    );

    if (!eligibility.eligible) {
      setError(eligibility.reason);
      return;
    }

    dispatch(applyCoupon(coupon.code));
    setManualCode("");
    navigate("/bag");
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);

      window.setTimeout(() => {
        setCopiedCode((current) =>
          current === code ? "" : current
        );
      }, 2000);
    } catch {
      setError("Unable to copy the code. Please copy it manually.");
    }
  };

  const renderCoupon = (coupon: (typeof coupons)[number]) => {
    const eligibility = getCouponEligibility(
      coupon,
      totals.subtotal
    );

    const discount = getCouponDiscount(
      coupon,
      totals.subtotal
    );

    const isBestOffer =
      bestOffer?.coupon.code === coupon.code;

    const isApplied = appliedCouponCode === coupon.code;

    const isExpanded = expandedCode === coupon.code;

    const isAvailable = eligibility.eligible;

    return (
      <article
        className={`coupon-card ${!isAvailable ? "coupon-unavailable" : ""}`}
        key={coupon.code}
      >
        <div className="coupon-card-top">
          <div className="coupon-symbol">
            <TicketPercent size={25} />
          </div>

          <div className="coupon-card-heading">
            <div className="coupon-badges">
              {isBestOffer && isAvailable && (
                <span className="best-offer-badge">
                  <Sparkles size={12} />
                  BEST OFFER
                </span>
              )}

              {isApplied && (
                <span className="applied-badge">
                  <Check size={12} />
                  APPLIED
                </span>
              )}
            </div>

            <h3>{coupon.title}</h3>
            <p>{coupon.description}</p>
          </div>
        </div>

        <div className="coupon-offer">
          <div>
            <strong>
              {coupon.type === "flat"
                ? `${formatCurrency(coupon.value)} OFF`
                : `${coupon.value}% OFF`}
            </strong>

            {coupon.type === "percentage" && (
              <span>
                Up to {formatCurrency(coupon.maxDiscount ?? 0)}
              </span>
            )}
          </div>

          {isAvailable && (
            <span className="coupon-savings">
              Save {formatCurrency(discount)}
            </span>
          )}
        </div>

        <div className="coupon-code-row">
          <span className="coupon-code">{coupon.code}</span>

          <button
            type="button"
            className="copy-code-button"
            onClick={() => handleCopyCode(coupon.code)}
          >
            {copiedCode === coupon.code ? (
              <>
                <Check size={15} />
                Copied
              </>
            ) : (
              <>
                <Copy size={15} />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="coupon-meta">
          <span>
            Minimum order: {formatCurrency(coupon.minOrder)}
          </span>

          <span>Expires: {formatExpiryDate(coupon.expiry)}</span>
        </div>

        {!isAvailable && (
          <p className="coupon-unavailable-reason">
            {eligibility.reason}
          </p>
        )}

        <div className="coupon-terms">
          <button
            type="button"
            className="terms-toggle"
            aria-expanded={isExpanded}
            onClick={() =>
              setExpandedCode(isExpanded ? null : coupon.code)
            }
          >
            View terms and conditions

            {isExpanded ? (
              <ChevronUp size={16} />
            ) : (
              <ChevronDown size={16} />
            )}
          </button>

          {isExpanded && (
            <ul>
              {coupon.terms.map((term) => (
                <li key={term}>{term}</li>
              ))}
              <li>Expiry date: {formatExpiryDate(coupon.expiry)}.</li>
            </ul>
          )}
        </div>

        <button
          type="button"
          className={`apply-coupon-button ${isApplied ? "coupon-already-applied" : ""}`}
          disabled={!isAvailable}
          onClick={() => handleApplyCoupon(coupon.code)}
        >
          {isApplied ? "Applied to your bag" : "Apply coupon"}
        </button>
      </article>
    );
  };

  if (cartItems.length === 0) {
    return (
      <main className="coupons-page">
        <div className="coupons-empty">
          <div className="coupons-empty-icon">
            <Tag size={38} />
          </div>

          <p className="eyebrow">A LITTLE EXTRA FOR YOU</p>

          <h1>Offers are waiting.</h1>

          <p>
            Add your favourite sneakers to the bag to discover
            coupons and unlock extra savings.
          </p>

          <Link to="/" className="continue-shopping-button">
            <ArrowLeft size={18} />
            Explore sneakers
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="coupons-page">
      <div className="coupons-heading">
        <div>
          <p className="eyebrow">MORE STYLE. MORE SAVINGS.</p>
          <h1>Offers made for you.</h1>
          <p>Choose an offer and make your next pair even better.</p>
        </div>

        <Link to="/bag" className="back-to-shop">
          <ArrowLeft size={17} />
          Back to bag
        </Link>
      </div>

      <section className="coupon-order-strip">
        <div>
          <span>Current bag value</span>
          <strong>{formatCurrency(totals.subtotal)}</strong>
        </div>

        <div>
          <span>Available offers</span>
          <strong>{availableCoupons.length}</strong>
        </div>

        <div>
          <span>Current coupon</span>
          <strong>{appliedCouponCode ?? "None applied"}</strong>
        </div>
      </section>

      <section className="manual-coupon-section">
        <div className="manual-coupon-heading">
          <div className="manual-coupon-icon">
            <Tag size={21} />
          </div>

          <div>
            <h2>Have a coupon code?</h2>
            <p>Enter your code below to unlock your savings.</p>
          </div>
        </div>

        <div className="manual-coupon-form">
          <input
            type="text"
            placeholder="Enter coupon code"
            value={manualCode}
            onChange={(event) => {
              setManualCode(event.target.value.toUpperCase());
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleApplyCoupon(manualCode);
              }
            }}
            aria-label="Enter coupon code"
            aria-invalid={Boolean(error)}
          />

          <button
            type="button"
            onClick={() => handleApplyCoupon(manualCode)}
          >
            Apply code
          </button>
        </div>

        {error && (
          <p className="coupon-error" role="alert">
            {error}
          </p>
        )}

        {appliedCouponCode && (
          <p className="coupon-current-message" role="status">
            <Check size={15} />
            {appliedCouponCode} is currently applied to your bag.
          </p>
        )}
      </section>

      {bestOffer && (
        <section className="best-offer-section">
          <div className="best-offer-icon">
            <Sparkles size={22} />
          </div>

          <div>
            <p className="eyebrow">OUR PICK FOR YOUR BAG</p>
            <h2>Best offer: {bestOffer.coupon.code}</h2>
            <p>
              {bestOffer.coupon.title} — save{" "}
              <strong>{formatCurrency(bestOffer.discount)}</strong>{" "}
              with this offer.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleApplyCoupon(bestOffer.coupon.code)}
          >
            Apply best offer
          </button>
        </section>
      )}

      <section className="coupon-list-section">
        <div className="coupon-section-heading">
          <div>
            <h2>Available offers</h2>
            <p>Ready to use on your current bag.</p>
          </div>

          <span>{availableCoupons.length} offers</span>
        </div>

        {availableCoupons.length > 0 ? (
          <div className="coupon-grid">
            {availableCoupons.map(renderCoupon)}
          </div>
        ) : (
          <div className="coupon-list-empty">
            No coupons are available for your current bag.
          </div>
        )}
      </section>

      <section className="coupon-list-section unavailable-section">
        <div className="coupon-section-heading">
          <div>
            <h2>Unavailable offers</h2>
            <p>See what you need to unlock these offers.</p>
          </div>

          <span>{unavailableCoupons.length} offers</span>
        </div>

        {unavailableCoupons.length > 0 ? (
          <div className="coupon-grid">
            {unavailableCoupons.map(renderCoupon)}
          </div>
        ) : (
          <div className="coupon-list-empty">
            Great! All our coupons are available for your current bag.
          </div>
        )}
      </section>
    </main>
  );
}

export default Coupons;
