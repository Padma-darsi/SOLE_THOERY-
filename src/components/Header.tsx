
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useAppSelector } from "../app/hooks";

function Header() {
  const cartItems = useAppSelector((state) => state.cart.items);

  const itemCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <header className="header">
      <Link to="/" className="logo">
        SOLE THEORY
      </Link>

      <nav>
        <Link to="/" className="nav-link">
          Shop
        </Link>

        <Link to="/bag" className="bag-link" aria-label={`Shopping bag, ${itemCount} items`}>
          <ShoppingBag size={21} />
          <span>Bag</span>
          <span className="bag-count">{itemCount}</span>
        </Link>
      </nav>
    </header>
  );
}

export default Header;
