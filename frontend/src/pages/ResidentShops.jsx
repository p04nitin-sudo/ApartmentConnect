
import { useEffect, useState } from "react";
import api from "../services/api";

function ResidentShops() {
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);

  const [cart, setCart] = useState([]);

  const [loadingShops, setLoadingShops] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const token = sessionStorage.getItem("token");

  // Fetch apartment shops
  useEffect(() => {
    const fetchShops = async () => {
      try {
        const response = await api.get("/resident/shops", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setShops(response.data);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message ||
            "Failed to load shops"
        );
      } finally {
        setLoadingShops(false);
      }
    };

    fetchShops();
  }, []);

  // Fetch products of selected shop
  const openShop = async (shop) => {
    setSelectedShop(shop);
    setProducts([]);
    setLoadingProducts(true);
    setMessage("");
    setErrorMessage("");

    try {
      const response = await api.get(
        `/resident/products/${shop._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts(response.data);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Failed to load products"
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  // Add product to cart
  const addToCart = (product) => {
    setMessage("");
    setErrorMessage("");

    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item._id === product._id
      );

      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          setErrorMessage("Available stock limit reached");
          return prevCart;
        }

        return prevCart.map((item) =>
          item._id === product._id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...prevCart,
        {
          ...product,
          quantity: 1,
        },
      ];
    });
  };

  // Increase quantity
  const increaseQuantity = (productId) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item._id === productId) {
          if (item.quantity >= item.stock) {
            return item;
          }

          return {
            ...item,
            quantity: item.quantity + 1,
          };
        }

        return item;
      })
    );
  };

  // Decrease quantity
  const decreaseQuantity = (productId) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item._id === productId) {
            return {
              ...item,
              quantity: item.quantity - 1,
            };
          }

          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove product
  const removeFromCart = (productId) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item._id !== productId)
    );
  };

  // Calculate cart total
  const cartTotal = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  // Place order
  const placeOrder = async () => {
    if (!selectedShop || cart.length === 0) {
      setErrorMessage("Please select a shop and add products");
      return;
    }

    setPlacingOrder(true);
    setMessage("");
    setErrorMessage("");

    try {
      const response = await api.post(
        "/orders",
        {
          shopId: selectedShop._id,
          items: cart.map((item) => ({
            productId: item._id,
            quantity: item.quantity,
          })),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        response.data.message || "Order placed successfully"
      );

      setCart([]);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Order failed. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="resident-page">
      <h1>Apartment Grocery Shopping</h1>

      <p>
        Order groceries from shops inside your apartment.
      </p>

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {errorMessage && (
        <div className="error-message">
          {errorMessage}
        </div>
      )}

      {/* Shops Section */}

      <section>
        <h2>Available Shops</h2>

        {loadingShops && <p>Loading shops...</p>}

        {!loadingShops && shops.length === 0 && (
          <p>No shops available in your apartment.</p>
        )}

        <div className="shop-list">
          {shops.map((shop) => (
            <div
              className={`shop-card ${
                selectedShop?._id === shop._id
                  ? "selected-shop"
                  : ""
              }`}
              key={shop._id}
            >
              <h3>{shop.name}</h3>

              <p>{shop.category}</p>

              <p>{shop.description}</p>

              <button onClick={() => openShop(shop)}>
                View Products
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Products Section */}

      {selectedShop && (
        <section>
          <h2>{selectedShop.name} Products</h2>

          {loadingProducts && (
            <p>Loading products...</p>
          )}

          {!loadingProducts && products.length === 0 && (
            <p>No products available in this shop.</p>
          )}

          <div className="product-list">
            {products.map((product) => (
              <div
                className="product-card"
                key={product._id}
              >
                <h3>{product.name}</h3>

                <p>{product.description}</p>

                <p>
                  Category: {product.category}
                </p>

                <h4>
                  ₹{product.price} / {product.unit}
                </h4>

                <p>
                  Stock: {product.stock}
                </p>

                <button
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Cart Section */}

      <section className="cart-section">
        <h2>
          Shopping Cart ({cart.reduce(
            (total, item) => total + item.quantity,
            0
          )} items)
        </h2>

        {cart.length === 0 && (
          <p>Your cart is empty.</p>
        )}

        {cart.map((item) => (
          <div
            className="cart-item"
            key={item._id}
          >
            <div>
              <h3>{item.name}</h3>

              <p>
                ₹{item.price} × {item.quantity}
              </p>

              <p>
                Subtotal: ₹
                {item.price * item.quantity}
              </p>
            </div>

            <div className="cart-controls">
              <button
                onClick={() => decreaseQuantity(item._id)}
              >
                -
              </button>

              <span>{item.quantity}</span>

              <button
                disabled={item.quantity >= item.stock}
                onClick={() => increaseQuantity(item._id)}
              >
                +
              </button>

              <button
                onClick={() => removeFromCart(item._id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        <h2>Cart Total: ₹{cartTotal}</h2>

        <button
          className="place-order-btn"
          disabled={cart.length === 0 || placingOrder}
          onClick={placeOrder}
        >
          {placingOrder
            ? "Placing Order..."
            : "Place Order"}
        </button>
      </section>
    </div>
  );
}

export default ResidentShops;
