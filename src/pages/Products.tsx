
import { useEffect, useMemo, useState } from "react";

import { products, type ShoeSize } from "../data/products";
import { addToCart } from "../features/cart/cartSlice";
import { toggleWishlist } from "../features/wishlist/wishlistSlice";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import ProductCard from "../components/ProductCard";

type SortOption = "default" | "price-low" | "price-high" | "discount";

function Products() {
  const dispatch = useAppDispatch();

  const wishlistIds = useAppSelector(
    (state) => state.wishlist.ids
  );

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortOption>("default");
  const [showWishlist, setShowWishlist] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 500);

    return () => window.clearTimeout(timer);
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const searchTerm = search.trim().toLowerCase();

      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm) ||
          product.brand.toLowerCase().includes(searchTerm)
      );
    }

    if (category !== "All") {
      result = result.filter(
        (product) => product.category === category
      );
    }

    if (showWishlist) {
      result = result.filter((product) =>
        wishlistIds.includes(product.id)
      );
    }

    switch (sort) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "discount":
        result.sort(
          (a, b) =>
            (b.mrp - b.price) / b.mrp -
            (a.mrp - a.price) / a.mrp
        );
        break;

      default:
        break;
    }

    return result;
  }, [search, category, sort, showWishlist, wishlistIds]);

  const handleAddToCart = (productId: number, size: ShoeSize) => {
    dispatch(addToCart({ productId, size }));
  };

  const handleToggleWishlist = (productId: number) => {
    dispatch(toggleWishlist(productId));
  };

  return (
    <main className="products-page">
      <section className="products-heading">
        <p className="eyebrow">THE SNEAKER EDIT</p>
        <h1>Find your next pair.</h1>
        <p>Explore sneakers made for every move.</p>
      </section>

      <section
        className="product-controls"
        aria-label="Product search and filters"
      >
        <input
          type="search"
          placeholder="Search sneakers or brands..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search products"
        />

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All categories</option>
          <option value="Running">Running</option>
          <option value="Casual">Casual</option>
          <option value="Lifestyle">Lifestyle</option>
          <option value="Training">Training</option>
        </select>

        <select
          value={sort}
          onChange={(event) =>
            setSort(event.target.value as SortOption)
          }
          aria-label="Sort products"
        >
          <option value="default">Recommended</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="discount">Highest Discount</option>
        </select>

        <button
          type="button"
          className={showWishlist ? "wishlist-filter active" : "wishlist-filter"}
          onClick={() => setShowWishlist((previous) => !previous)}
          aria-pressed={showWishlist}
        >
          {showWishlist ? "Show all products" : "My wishlist"}
          {!showWishlist && ` (${wishlistIds.length})`}
        </button>
      </section>

      <section className="products-results">
        <div className="results-heading">
          <h2>{showWishlist ? "Your Wishlist" : "All Sneakers"}</h2>
          <span>{filteredProducts.length} products</span>
        </div>

        {isLoading ? (
          <div className="loading-state" role="status">
            Loading sneakers...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state" role="status">
            <h3>
              {showWishlist
                ? "Your wishlist is empty"
                : "No sneakers found"}
            </h3>

            <p>
              {showWishlist
                ? "Save your favourite sneakers using the heart icon."
                : "Try a different search term or category."}
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setSort("default");
                setShowWishlist(false);
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Products;
