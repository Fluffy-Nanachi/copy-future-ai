// Cart.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";
import Swal from "sweetalert2";

export default function Cart() {
  const { cartItems, loading, updateQuantity, removeItem } = useCart();
  const [selectedItems, setSelectedItems] = useState([]);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const newTotal = cartItems.reduce(
      (sum, i) => sum + i.product.price * i.quantity,
      0
    );
    setTotal(newTotal);
  }, [cartItems]);

  if (loading) return <p className="text-center mt-10">Loading cart...</p>;

  const toggleSelectItem = (id) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleRemove = async (item) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to remove ${item.product.name} from the cart?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, remove it",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
    });

    if (result.isConfirmed) {
      await removeItem(item.id);
      Swal.fire(
        "Removed!",
        `${item.product.name} has been removed.`,
        "success"
      );
    }
  };

  const goToCheckout = () => {
    if (selectedItems.length === 0)
      return Swal.fire("Oops!", "Select items to checkout!", "warning");

    navigate("/checkout", { state: { selectedItems } });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <p className="text-center text-gray-500">Your cart is empty.</p>
        ) : (
          <>
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white p-4 rounded-lg shadow flex items-center gap-4 mb-4"
              >
                <input
                  type="checkbox"
                  checked={selectedItems.includes(item.id)}
                  onChange={() => toggleSelectItem(item.id)}
                  className="checkbox checkbox-primary"
                />
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h2 className="font-semibold">{item.product.name}</h2>
                  <p className="text-pink-600 font-bold">
                    ₱{item.product.price} x {item.quantity} = ₱
                    {item.product.price * item.quantity}
                  </p>
                  <p className="text-gray-400 text-sm">
                    Stock: {item.product.stock}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() =>
                        updateQuantity(item.id, Math.max(item.quantity - 1, 1))
                      }
                    >
                      -
                    </button>
                    <span className="px-3">{item.quantity}</span>
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          Math.min(item.quantity + 1, item.product.stock)
                        )
                      }
                      disabled={item.quantity >= item.product.stock}
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  className="btn btn-error btn-sm"
                  onClick={() => handleRemove(item)}
                >
                  Remove
                </button>
              </div>
            ))}

            <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-between items-center max-w-5xl mx-auto shadow-md">
              <div>
                <p className="text-lg font-semibold">
                  Total: <span className="text-pink-600">₱{total}</span>
                </p>
                <p className="text-sm text-gray-500">
                  {selectedItems.length} item(s) selected
                </p>
              </div>
              <button className="btn btn-primary btn-lg" onClick={goToCheckout}>
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
