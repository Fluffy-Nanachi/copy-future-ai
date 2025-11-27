import React, { createContext, useContext, useState, useEffect } from "react";
import supabase from "../supabase-client";
import Swal from "sweetalert2";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch cart items for logged-in user
  const fetchCart = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setCartItems([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("cart")
      .select(
        "id, quantity, product:product_id (id, name, price, stock, image)"
      )
      .eq("user_id", user.id);

    if (error) console.error(error);
    else setCartItems(data);

    setLoading(false);
  };

  useEffect(() => {
    fetchCart();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      fetchCart();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // ADD TO CART with SweetAlert2
  const addToCart = async (product, quantity = 1) => {
    if (quantity > product.stock) {
      return Swal.fire({
        icon: "error",
        title: "Not enough stock!",
        text: `Only ${product.stock} available.`,
        confirmButtonColor: "#e57373",
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return Swal.fire({
        icon: "warning",
        title: "Login Required",
        text: "Please log in to add items to your cart.",
        confirmButtonColor: "#ec4899",
      });
    }

    const { error } = await supabase.from("cart").upsert(
      [
        {
          user_id: user.id,
          product_id: product.id,
          quantity,
        },
      ],
      {
        onConflict: ["user_id", "product_id"],
        returning: "minimal",
      }
    );

    if (error) {
      console.error(error);
      return Swal.fire({
        icon: "error",
        title: "Failed to Add",
        text: "Something went wrong adding this item.",
        confirmButtonColor: "#e57373",
      });
    }

    fetchCart();

    Swal.fire({
      icon: "success",
      title: "Added to Cart!",
      text: `${product.name} × ${quantity} added successfully.`,
      confirmButtonColor: "#ec4899",
    });
  };

  // Update quantity
  const updateQuantity = async (cartItemId, quantity) => {
    if (quantity < 1) return;
    await supabase.from("cart").update({ quantity }).eq("id", cartItemId);
    fetchCart();
  };

  // Remove item
  const removeItem = async (cartItemId) => {
    await supabase.from("cart").delete().eq("id", cartItemId);
    fetchCart();
  };

  // Clear entire cart
  const clearCart = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("cart").delete().eq("user_id", user.id);
    setCartItems([]);

    Swal.fire({
      icon: "info",
      title: "Cart Cleared",
      text: "All items have been removed.",
      confirmButtonColor: "#ec4899",
    });
  };

  const total = cartItems.reduce(
    (sum, item) => sum + item.quantity * item.product.price,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        total,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
