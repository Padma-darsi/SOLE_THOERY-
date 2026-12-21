
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CreditCard,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Wallet,
  Building2,
  Truck,
  Pencil,
  Trash2,
  LockKeyhole,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  addAddress,
  updateAddress,
  selectAddress,
  removeAddress,
  setLastUsedPaymentMethod,
  setDeliverySlot,
  type Address,
  type AddressType,
  type PaymentMethod,
} from "../features/checkout/checkoutSlice";
import { clearCart } from "../features/cart/cartSlice";
import { removeCoupon } from "../features/coupon/couponSlice";
import { products } from "../data/products";
import { calculateCartTotals } from "../utils/calculations";
import { formatCurrency } from "../utils/currency";

type PaymentOption = PaymentMethod;

type AddressForm = Omit<Address, "id">;

const emptyAddressForm: AddressForm = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  type: "Home",
};

const deliverySlots = [
  "Tomorrow, 9 AM – 12 PM",
  "Tomorrow, 12 PM – 3 PM",
  "Tomorrow, 3 PM – 6 PM",
  "Tomorrow, 6 PM – 9 PM",
];

const banks = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Union Bank of India",
  "IDFC FIRST Bank",
  "IndusInd Bank",
  "Federal Bank",
];

const quickBanks = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
];

function validateAddress(form: AddressForm) {
  if (!form.fullName.trim()) return "Please enter your full name.";

  if (!/^[6-9]\d{9}$/.test(form.phone)) {
    return "Enter a valid 10-digit Indian mobile number.";
  }

  if (!form.line1.trim()) {
    return "Please enter your house or street address.";
  }

  if (!form.city.trim()) return "Please enter your city.";
  if (!form.state.trim()) return "Please enter your state.";

  if (!/^\d{6}$/.test(form.pincode)) {
    return "Enter a valid 6-digit PIN code.";
  }

  return "";
}

function getCardNetwork(number: string) {
  if (/^4/.test(number)) return "Visa";

  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(number)) {
    return "Mastercard";
  }

  if (/^(508|6069|607|608|6521|6522)/.test(number)) {
    return "RuPay";
  }

  return "";
}

function isValidCardNumber(number: string) {
  if (!/^\d{13,19}$/.test(number)) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = number.length - 1; i >= 0; i--) {
    let digit = Number(number[i]);

    if (shouldDouble) {
      digit *= 2;

      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

function isValidExpiry(expiry: string) {
  if (!/^\d{2}\/\d{2}$/.test(expiry)) return false;

  const [monthText, yearText] = expiry.split("/");
  const month = Number(monthText);
  const year = 2000 + Number(yearText);

  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  return (
    year > currentYear ||
    (year === currentYear && month >= currentMonth)
  );
}

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length <= 2) return digits;

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function Checkout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // Prevent the empty-cart redirect after a successful order.
  const hasPlacedOrder = useRef(false);

  const cartItems = useAppSelector(state => state.cart.items);

  const appliedCouponCode = useAppSelector(
    state => state.coupon.appliedCouponCode
  );

  const {
    addresses,
    selectedAddressId,
    lastUsedPaymentMethod,
    selectedDeliverySlot,
  } = useAppSelector(state => state.checkout);

  const totals = useMemo(
    () => calculateCartTotals(cartItems, appliedCouponCode),
    [cartItems, appliedCouponCode]
  );

  const selectedAddress = addresses.find(
    address => address.id === selectedAddressId
  );

  const [showAddressForm, setShowAddressForm] = useState(
    addresses.length === 0
  );

  const [editingAddressId, setEditingAddressId] = useState<string | null>(
    null
  );

  const [addressForm, setAddressForm] =
    useState<AddressForm>(emptyAddressForm);

  const [addressError, setAddressError] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentOption>(
    lastUsedPaymentMethod ?? "upi"
  );

  const [upiApp, setUpiApp] = useState("Google Pay");
  const [upiId, setUpiId] = useState("");

  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const [selectedBank, setSelectedBank] = useState("HDFC Bank");

  const [paymentError, setPaymentError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Redirect only when the user opens Checkout with an empty bag.
  // Do not redirect when the cart was cleared after successful payment.
  useEffect(() => {
    if (cartItems.length === 0 && !hasPlacedOrder.current) {
      navigate("/bag", { replace: true });
    }
  }, [cartItems.length, navigate]);

  if (cartItems.length === 0) return null;

  const codAvailable = totals.amountPayable < 5000;

  const cardNetwork = getCardNetwork(
    cardNumber.replace(/\D/g, "")
  );

  const handleAddressInput = (
    field: keyof AddressForm,
    value: string
  ) => {
    setAddressForm(previous => ({
      ...previous,
      [field]: value,
    }));

    setAddressError("");
  };

  const handleSaveAddress = () => {
    const error = validateAddress(addressForm);

    if (error) {
      setAddressError(error);
      return;
    }

    if (editingAddressId) {
      dispatch(
        updateAddress({
          ...addressForm,
          id: editingAddressId,
        })
      );
    } else {
      dispatch(
        addAddress({
          ...addressForm,
          id: `address-${Date.now()}`,
        })
      );
    }

    setShowAddressForm(false);
    setEditingAddressId(null);
    setAddressForm(emptyAddressForm);
    setAddressError("");
  };

  const handleEditAddress = (address: Address) => {
    const { id, ...formValues } = address;

    setAddressForm(formValues);
    setEditingAddressId(id);
    setShowAddressForm(true);
    setAddressError("");
  };

  const handleCancelAddressForm = () => {
    setShowAddressForm(false);
    setEditingAddressId(null);
    setAddressForm(emptyAddressForm);
    setAddressError("");
  };

  const validatePayment = () => {
    if (!selectedAddress) {
      return "Please select a delivery address.";
    }

    if (!selectedDeliverySlot) {
      return "Please select a delivery slot.";
    }

    if (paymentMethod === "upi") {
      if (!upiApp) return "Please select a UPI app.";

      if (
        !/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/.test(
          upiId.trim()
        )
      ) {
        return "Enter a valid UPI ID, for example name@okaxis.";
      }
    }

    if (paymentMethod === "card") {
      const number = cardNumber.replace(/\D/g, "");

      if (!cardName.trim()) {
        return "Enter the cardholder name.";
      }

      if (!cardNetwork) {
        return "Enter a supported Visa, Mastercard, or RuPay demo card.";
      }

      if (!isValidCardNumber(number)) {
        return "Enter a valid demo card number.";
      }

      if (!isValidExpiry(cardExpiry)) {
        return "Enter a valid, non-expired expiry date (MM/YY).";
      }

      if (!/^\d{3}$/.test(cardCvv)) {
        return "Enter a valid 3-digit demo CVV.";
      }
    }

    if (paymentMethod === "netbanking" && !selectedBank) {
      return "Please select your bank.";
    }

    if (paymentMethod === "cod" && !codAvailable) {
      return "Cash on Delivery is available only below ₹5,000.";
    }

    return "";
  };

  const handlePayment = async () => {
    if (isProcessing) return;

    const error = validatePayment();

    if (error) {
      setPaymentError(error);
      return;
    }

    setPaymentError("");
    setIsProcessing(true);

    const order = {
      orderId: `ST${Date.now().toString().slice(-8)}`,
      amount: totals.amountPayable,

      items: cartItems.map(item => {
        const product = products.find(
          product => product.id === item.productId
        );

        return {
          productId: item.productId,
          name: product?.name ?? "Sneaker",
          brand: product?.brand ?? "",
          image: product?.image ?? "",
          price: product?.price ?? 0,
          quantity: item.quantity,
          size: item.size,
        };
      }),

      address: selectedAddress,

      paymentMethod,

      paymentLabel:
        paymentMethod === "upi"
          ? `UPI (${upiApp})`
          : paymentMethod === "card"
            ? `Card (${cardNetwork})`
            : paymentMethod === "netbanking"
              ? `Net Banking (${selectedBank})`
              : "Cash on Delivery",

      deliverySlot: selectedDeliverySlot,
      date: new Date().toISOString(),
    };

    // Demo-only failure trigger.
    const shouldFail =
      paymentMethod === "upi" &&
      upiId.trim().toLowerCase() === "fail@upi";

    await new Promise(resolve => setTimeout(resolve, 1400));

    if (shouldFail) {
      setIsProcessing(false);

      setPaymentError(
        "Demo payment failed. Please check your details or try another payment method."
      );

      return;
    }

    // IMPORTANT:
    // Set this flag BEFORE clearing the cart.
    // This prevents the empty-cart useEffect from redirecting to Bag.
    hasPlacedOrder.current = true;

    dispatch(setLastUsedPaymentMethod(paymentMethod));
    dispatch(clearCart());
    dispatch(removeCoupon());

    // Clear temporary payment form values.
    // These values are never saved in Redux or localStorage.
    setCardName("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setUpiId("");

    // Navigate directly to the success page.
    navigate("/success", {
      replace: true,
      state: { order },
    });
  };

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-heading">
          <Link to="/bag" className="checkout-back-link">
            <ArrowLeft size={18} />
            Back to bag
          </Link>

          <div>
            <span className="checkout-eyebrow">ALMOST YOURS</span>
            <h1>Checkout</h1>
            <p>One last step before your next favourite pair.</p>
          </div>
        </div>

        <div className="checkout-layout">
          <div className="checkout-main">
            {/* DELIVERY ADDRESS */}
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <div className="checkout-step-number">01</div>

                <div>
                  <h2>Delivery address</h2>
                  <p>Where should we deliver your order?</p>
                </div>
              </div>

              {addresses.length > 0 && (
                <div className="checkout-address-list">
                  {addresses.map(address => (
                    <div
                      key={address.id}
                      className={`checkout-address-card ${
                        selectedAddressId === address.id
                          ? "selected"
                          : ""
                      }`}
                    >
                      <button
                        type="button"
                        className="checkout-address-select"
                        onClick={() => dispatch(selectAddress(address.id))}
                      >
                        <span className="checkout-radio">
                          {selectedAddressId === address.id && (
                            <span />
                          )}
                        </span>

                        <span className="checkout-address-content">
                          <span className="checkout-address-topline">
                            <strong>{address.fullName}</strong>

                            <span className="checkout-address-type">
                              {address.type}
                            </span>
                          </span>

                          <span>{address.line1}</span>

                          {address.line2 && (
                            <span>{address.line2}</span>
                          )}

                          {address.landmark && (
                            <span>Near {address.landmark}</span>
                          )}

                          <span>
                            {address.city}, {address.state} –{" "}
                            {address.pincode}
                          </span>

                          <span>+91 {address.phone}</span>
                        </span>
                      </button>

                      <div className="checkout-address-actions">
                        <button
                          type="button"
                          aria-label="Edit address"
                          onClick={() => handleEditAddress(address)}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          aria-label="Delete address"
                          onClick={() => {
                            dispatch(removeAddress(address.id));
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!showAddressForm && (
                <button
                  type="button"
                  className="checkout-add-address"
                  onClick={() => {
                    setAddressForm(emptyAddressForm);
                    setEditingAddressId(null);
                    setShowAddressForm(true);
                  }}
                >
                  <Plus size={17} />
                  Add a new address
                </button>
              )}

              {showAddressForm && (
                <div className="checkout-address-form">
                  <div className="checkout-form-heading">
                    <h3>
                      {editingAddressId
                        ? "Edit address"
                        : "Add a new address"}
                    </h3>

                    <span>All fields marked below are required.</span>
                  </div>

                  <div className="checkout-form-grid">
                    <label>
                      Full name *
                      <input
                        value={addressForm.fullName}
                        onChange={event =>
                          handleAddressInput("fullName", event.target.value)
                        }
                        placeholder="Enter full name"
                        autoComplete="name"
                      />
                    </label>

                    <label>
                      Mobile number *
                      <input
                        value={addressForm.phone}
                        onChange={event =>
                          handleAddressInput(
                            "phone",
                            event.target.value.replace(/\D/g, "").slice(0, 10)
                          )
                        }
                        placeholder="10-digit mobile number"
                        inputMode="numeric"
                        autoComplete="tel"
                      />
                    </label>

                    <label className="full-width">
                      House no. / Building / Street *
                      <input
                        value={addressForm.line1}
                        onChange={event =>
                          handleAddressInput("line1", event.target.value)
                        }
                        placeholder="Flat, house number, street"
                        autoComplete="address-line1"
                      />
                    </label>

                    <label className="full-width">
                      Area / Locality
                      <input
                        value={addressForm.line2}
                        onChange={event =>
                          handleAddressInput("line2", event.target.value)
                        }
                        placeholder="Area or locality"
                        autoComplete="address-line2"
                      />
                    </label>

                    <label className="full-width">
                      Landmark
                      <input
                        value={addressForm.landmark}
                        onChange={event =>
                          handleAddressInput("landmark", event.target.value)
                        }
                        placeholder="Nearby landmark (optional)"
                      />
                    </label>

                    <label>
                      City *
                      <input
                        value={addressForm.city}
                        onChange={event =>
                          handleAddressInput("city", event.target.value)
                        }
                        placeholder="City"
                        autoComplete="address-level2"
                      />
                    </label>

                    <label>
                      State *
                      <input
                        value={addressForm.state}
                        onChange={event =>
                          handleAddressInput("state", event.target.value)
                        }
                        placeholder="State"
                        autoComplete="address-level1"
                      />
                    </label>

                    <label>
                      PIN code *
                      <input
                        value={addressForm.pincode}
                        onChange={event =>
                          handleAddressInput(
                            "pincode",
                            event.target.value.replace(/\D/g, "").slice(0, 6)
                          )
                        }
                        placeholder="6-digit PIN"
                        inputMode="numeric"
                        autoComplete="postal-code"
                      />
                    </label>

                    <label>
                      Address type
                      <select
                        value={addressForm.type}
                        onChange={event =>
                          handleAddressInput(
                            "type",
                            event.target.value as AddressType
                          )
                        }
                      >
                        <option value="Home">Home</option>
                        <option value="Work">Work</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                  </div>

                  {addressError && (
                    <p className="checkout-error">{addressError}</p>
                  )}

                  <div className="checkout-form-actions">
                    <button
                      type="button"
                      className="checkout-secondary-button"
                      onClick={handleCancelAddressForm}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="checkout-primary-button"
                      onClick={handleSaveAddress}
                    >
                      Save address
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* DELIVERY SLOT */}
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <div className="checkout-step-number">02</div>

                <div>
                  <h2>Delivery slot</h2>
                  <p>Choose a convenient time for your delivery.</p>
                </div>
              </div>

              <div className="checkout-slot-list">
                {deliverySlots.map(slot => (
                  <button
                    type="button"
                    key={slot}
                    className={`checkout-slot ${
                      selectedDeliverySlot === slot ? "selected" : ""
                    }`}
                    onClick={() => dispatch(setDeliverySlot(slot))}
                  >
                    <Truck size={18} />
                    <span>{slot}</span>

                    {selectedDeliverySlot === slot && (
                      <Check size={17} />
                    )}
                  </button>
                ))}
              </div>
            </section>

            {/* PAYMENT METHODS */}
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <div className="checkout-step-number">03</div>

                <div>
                  <h2>Payment method</h2>
                  <p>Choose how you'd like to pay.</p>
                </div>
              </div>

              <div className="checkout-payment-layout">
                <div className="checkout-payment-tabs">
                  <button
                    type="button"
                    className={paymentMethod === "upi" ? "active" : ""}
                    onClick={() => {
                      setPaymentMethod("upi");
                      setPaymentError("");
                    }}
                  >
                    <Smartphone size={19} />
                    UPI
                  </button>

                  <button
                    type="button"
                    className={paymentMethod === "card" ? "active" : ""}
                    onClick={() => {
                      setPaymentMethod("card");
                      setPaymentError("");
                    }}
                  >
                    <CreditCard size={19} />
                    Cards
                  </button>

                  <button
                    type="button"
                    className={
                      paymentMethod === "netbanking" ? "active" : ""
                    }
                    onClick={() => {
                      setPaymentMethod("netbanking");
                      setPaymentError("");
                    }}
                  >
                    <Building2 size={19} />
                    Net banking
                  </button>

                  <button
                    type="button"
                    className={paymentMethod === "cod" ? "active" : ""}
                    onClick={() => {
                      setPaymentMethod("cod");
                      setPaymentError("");
                    }}
                    disabled={!codAvailable}
                  >
                    <Wallet size={19} />
                    Cash on delivery
                  </button>
                </div>

                <div className="checkout-payment-content">
                  {paymentMethod === "upi" && (
                    <div className="checkout-payment-panel">
                      <h3>Pay using UPI</h3>
                      <p>Select an app and enter a demo UPI ID.</p>

                      <div className="checkout-upi-apps">
                        {["Google Pay", "PhonePe", "Paytm"].map(app => (
                          <button
                            type="button"
                            key={app}
                            className={upiApp === app ? "selected" : ""}
                            onClick={() => setUpiApp(app)}
                          >
                            <span className="checkout-app-symbol">
                              {app === "Google Pay"
                                ? "G"
                                : app === "PhonePe"
                                  ? "P"
                                  : "Pay"}
                            </span>

                            {app}

                            {upiApp === app && <Check size={15} />}
                          </button>
                        ))}
                      </div>

                      <label className="checkout-payment-label">
                        UPI ID
                        <input
                          value={upiId}
                          onChange={event => {
                            setUpiId(event.target.value);
                            setPaymentError("");
                          }}
                          placeholder="yourname@okaxis"
                          autoComplete="off"
                        />
                      </label>

                      <p className="checkout-field-note">
                        Demo only. No UPI request will be sent.
                      </p>
                    </div>
                  )}

                  {paymentMethod === "card" && (
                    <div className="checkout-payment-panel">
                      <div className="checkout-demo-warning">
                        <LockKeyhole size={18} />

                        <div>
                          <strong>Demo card payment</strong>
                          <span>
                            Use dummy test details only. Never enter a real
                            card number or CVV.
                          </span>
                        </div>
                      </div>

                      <div className="checkout-card-networks">
                        <span>Accepted demo networks</span>
                        <strong>VISA</strong>
                        <strong>Mastercard</strong>
                        <strong>RuPay</strong>
                      </div>

                      <label className="checkout-payment-label">
                        Cardholder name
                        <input
                          value={cardName}
                          onChange={event => setCardName(event.target.value)}
                          placeholder="Name on demo card"
                          autoComplete="off"
                        />
                      </label>

                      <label className="checkout-payment-label">
                        Card number

                        <div className="checkout-card-number-field">
                          <input
                            value={cardNumber}
                            onChange={event =>
                              setCardNumber(formatCardNumber(event.target.value))
                            }
                            placeholder="1234 5678 9012 3456"
                            inputMode="numeric"
                            autoComplete="off"
                          />

                          {cardNetwork && (
                            <strong>{cardNetwork}</strong>
                          )}
                        </div>
                      </label>

                      <div className="checkout-card-small-fields">
                        <label className="checkout-payment-label">
                          Expiry date
                          <input
                            value={cardExpiry}
                            onChange={event =>
                              setCardExpiry(formatExpiry(event.target.value))
                            }
                            placeholder="MM/YY"
                            inputMode="numeric"
                            autoComplete="off"
                          />
                        </label>

                        <label className="checkout-payment-label">
                          CVV
                          <input
                            value={cardCvv}
                            onChange={event =>
                              setCardCvv(
                                event.target.value.replace(/\D/g, "").slice(0, 3)
                              )
                            }
                            placeholder="123"
                            type="password"
                            inputMode="numeric"
                            autoComplete="off"
                          />
                        </label>
                      </div>

                      <p className="checkout-field-note">
                        These fields are used only for temporary demo
                        validation. They are not sent or saved.
                      </p>
                    </div>
                  )}

                  {paymentMethod === "netbanking" && (
                    <div className="checkout-payment-panel">
                      <h3>Net banking</h3>
                      <p>Select your bank to simulate a net banking payment.</p>

                      <div className="checkout-quick-banks">
                        {quickBanks.map(bank => (
                          <button
                            type="button"
                            key={bank}
                            className={
                              selectedBank === bank ? "selected" : ""
                            }
                            onClick={() => setSelectedBank(bank)}
                          >
                            {bank}
                          </button>
                        ))}
                      </div>

                      <label className="checkout-payment-label">
                        All banks
                        <select
                          value={selectedBank}
                          onChange={event => setSelectedBank(event.target.value)}
                        >
                          {banks.map(bank => (
                            <option value={bank} key={bank}>
                              {bank}
                            </option>
                          ))}
                        </select>
                      </label>

                      <p className="checkout-field-note">
                        No bank login or transaction will be initiated.
                      </p>
                    </div>
                  )}

                  {paymentMethod === "cod" && (
                    <div className="checkout-payment-panel checkout-cod-panel">
                      <Wallet size={30} />
                      <h3>Cash on delivery</h3>

                      <p>
                        Pay in cash when your order arrives at your doorstep.
                      </p>

                      <strong>
                        Your order qualifies for Cash on Delivery.
                      </strong>
                    </div>
                  )}
                </div>
              </div>

              {!codAvailable && (
                <p className="checkout-cod-note">
                  Cash on Delivery is unavailable because your payable
                  amount is ₹5,000 or more.
                </p>
              )}

              {paymentError && (
                <p className="checkout-error checkout-payment-error">
                  {paymentError}
                </p>
              )}
            </section>
          </div>

          {/* ORDER SUMMARY */}
          <aside className="checkout-summary">
            <div className="checkout-summary-heading">
              <h2>Your order</h2>
              <span>{cartItems.length} item(s)</span>
            </div>

            <div className="checkout-summary-items">
              {cartItems.map(item => {
                const product = products.find(
                  product => product.id === item.productId
                );

                if (!product) return null;

                return (
                  <div
                    className="checkout-summary-item"
                    key={`${item.productId}-${item.size}`}
                  >
                    <img src={product.image} alt={product.name} />

                    <div className="checkout-summary-item-info">
                      <strong>{product.name}</strong>
                      <span>{product.brand}</span>

                      <span>
                        {item.size} · Qty {item.quantity}
                      </span>
                    </div>

                    <strong>
                      {formatCurrency(product.price * item.quantity)}
                    </strong>
                  </div>
                );
              })}
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-lines">
              <div>
                <span>Total MRP</span>
                <span>{formatCurrency(totals.totalMRP)}</span>
              </div>

              <div className="discount">
                <span>Product discount</span>
                <span>
                  −{formatCurrency(totals.productDiscount)}
                </span>
              </div>

              {totals.couponDiscount > 0 && (
                <div className="discount">
                  <span>Coupon discount</span>
                  <span>
                    −{formatCurrency(totals.couponDiscount)}
                  </span>
                </div>
              )}

              <div>
                <span>Delivery fee</span>
                <span>
                  {totals.deliveryFee === 0
                    ? "FREE"
                    : formatCurrency(totals.deliveryFee)}
                </span>
              </div>
            </div>

            <div className="checkout-summary-total">
              <div>
                <strong>Amount payable</strong>
                <span>Inclusive of all taxes</span>
              </div>

              <strong>{formatCurrency(totals.amountPayable)}</strong>
            </div>

            {totals.savings > 0 && (
              <div className="checkout-savings">
                You're saving {formatCurrency(totals.savings)} on this order!
              </div>
            )}

            <button
              type="button"
              className="checkout-pay-button"
              onClick={handlePayment}
              disabled={isProcessing}
            >
              {isProcessing ? (
                "Processing payment..."
              ) : (
                <>
                  {paymentMethod === "cod" ? "Place order" : "Pay"}{" "}
                  {formatCurrency(totals.amountPayable)}
                </>
              )}
            </button>

            <div className="checkout-secure-note">
              <ShieldCheck size={16} />
              <span>100% mocked checkout · No real payment</span>
            </div>

            <Link to="/bag" className="checkout-edit-bag">
              <ArrowLeft size={15} />
              Edit your bag
            </Link>
          </aside>
        </div>

        <div className="checkout-bottom-note">
          <MapPin size={16} />
          Your order will be delivered to your selected address.
        </div>
      </div>
    </main>
  );
}

export default Checkout;
