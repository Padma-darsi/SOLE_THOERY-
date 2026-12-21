
import { useState } from "react";
import { Heart } from "lucide-react";
import type { Product, ShoeSize } from "../data/products";
import { formatCurrency, calculateDiscount } from "../utils/currency";

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: number) => void;
  onAddToCart: (productId: number, size: ShoeSize) => void;
}

function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<ShoeSize | "">("");

  const discount = calculateDiscount(product.mrp, product.price);

  const handleAddToCart = () => {
    if (!selectedSize) return;

    onAddToCart(product.id, selectedSize);
    setSelectedSize("");
  };

  return (
    <article className="product-card">
      <div className="product-image-container">
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          className="product-image"
          loading="lazy"
        />

        <span className="discount-badge">{discount}% OFF</span>

        <button
          type="button"
          className={`wishlist-button ${isWishlisted ? "active" : ""}`}
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          aria-pressed={isWishlisted}
        >
          <Heart
            size={20}
            fill={isWishlisted ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="product-info">
        <p className="product-brand">{product.brand}</p>

        <h3 className="product-name">{product.name}</h3>

        <div className="product-prices">
          <strong>{formatCurrency(product.price)}</strong>
          <del>{formatCurrency(product.mrp)}</del>
          <span>{discount}% off</span>
        </div>

        <label htmlFor={`size-${product.id}`}>Select shoe size</label>

        <select
          id={`size-${product.id}`}
          value={selectedSize}
          onChange={(event) =>
            setSelectedSize(event.target.value as ShoeSize | "")
          }
        >
          <option value="">Choose size</option>

          {product.sizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="add-to-bag-button"
          disabled={!selectedSize}
          onClick={handleAddToCart}
        >
          {selectedSize ? "Add to bag" : "Select size first"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
