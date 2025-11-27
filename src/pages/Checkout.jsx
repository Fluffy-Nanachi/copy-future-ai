import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";
import supabase from "../supabase-client";
import Swal from "sweetalert2";

export default function Checkout() {
  const { cartItems, removeItem } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedItems, setSelectedItems] = useState([]);
  const [shippingList, setShippingList] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [newAddress, setNewAddress] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [total, setTotal] = useState(0);
  const [shippingFee, setShippingFee] = useState(0);

  useEffect(() => {
    const fetchShipping = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const userId = session.user.id;
      const { data, error } = await supabase
        .from("shipping_addresses")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!error) setShippingList(data);
      if (data?.length > 0) {
        setSelectedAddress(data[0]);
        setShippingFee(data[0].shipping_fee || 50); // default fee if not set
      }
    };

    fetchShipping();

    const passedItems = location.state?.selectedItems || [];
    setSelectedItems(passedItems);

    const newTotal = cartItems
      .filter((item) => passedItems.includes(item.id))
      .reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    setTotal(newTotal);
  }, [cartItems, location.state]);

  const handlePlaceOrder = async () => {
    if (!selectedAddress && !newAddress)
      return Swal.fire(
        "Oops!",
        "Please select or add a shipping address.",
        "warning"
      );

    const itemsToBuy = cartItems.filter((item) =>
      selectedItems.includes(item.id)
    );

    for (const item of itemsToBuy) {
      if (item.quantity > item.product.stock)
        return Swal.fire(
          "Stock Error",
          `Not enough stock for ${item.product.name}`,
          "error"
        );
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return Swal.fire("Error", "You must be logged in!", "error");
    const userId = session.user.id;

    let shipping_address_to_use =
      selectedAddress?.shipping_address || newAddress;
    let shipping_fee_to_use = selectedAddress?.shipping_fee || 50;

    // Insert orders
    const { error } = await supabase.from("orders").insert(
      itemsToBuy.map((item) => ({
        user_id: userId,
        product_id: item.product.id,
        item_name: item.product.name,
        item_price: item.product.price,
        quantity: item.quantity,
        shipping_address: shipping_address_to_use,
        shipping_fee: shipping_fee_to_use,
        status: "on_process",
      }))
    );

    if (error) return Swal.fire("Error!", "Could not place order.", "error");

    // Remove purchased items from cart
    for (const item of itemsToBuy) {
      await removeItem(item.id);
    }

    Swal.fire("Success!", "Your order has been placed.", "success");
    navigate("/MyOrders");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Checkout</h1>

        {/* Items */}
        {selectedItems.length === 0 ? (
          <p className="text-gray-500">No items selected.</p>
        ) : (
          <div className="space-y-4">
            {cartItems
              .filter((item) => selectedItems.includes(item.id))
              .map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-4 rounded-lg shadow flex gap-4 items-center"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h2 className="font-semibold">{item.product.name}</h2>
                    <p className="text-pink-600 font-bold">
                      ₱{item.product.price} x {item.quantity} = ₱
                      {item.product.price * item.quantity}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Shipping Selection */}
        <div className="bg-white p-4 rounded-lg shadow mt-6">
          <h2 className="font-semibold mb-2">Shipping Address</h2>
          {shippingList.length > 0 ? (
            shippingList.map((addr) => (
              <div key={addr.id} className="flex items-center mb-2">
                <input
                  type="radio"
                  name="shipping"
                  className="radio radio-primary mr-2"
                  checked={selectedAddress?.id === addr.id}
                  onChange={() => {
                    setSelectedAddress(addr);
                    setShippingFee(addr.shipping_fee || 50);
                  }}
                />
                <div>
                  <p className="font-semibold">{addr.full_name}</p>
                  <p className="text-sm">{addr.shipping_address}</p>
                  <p className="text-sm">Phone: {addr.phone_number}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500">No saved addresses. Add below.</p>
          )}
          <textarea
            className="textarea textarea-bordered w-full mt-3"
            placeholder="Add new address"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
          />
          <input
            type="text"
            placeholder="Phone number"
            className="input input-bordered w-full mt-2"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
          />
        </div>

        {/* Summary */}
        <div className="bg-white p-4 rounded-lg shadow mt-6">
          <div className="flex justify-between mb-1">
            <span>Subtotal</span>
            <span>₱{total}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span>Shipping Fee</span>
            <span>₱{shippingFee}</span>
          </div>
          <div className="flex justify-between font-bold text-lg mt-2">
            <span>Total</span>
            <span>₱{total + shippingFee}</span>
          </div>
        </div>

        <button
          className="btn btn-primary w-full mt-6 py-3 text-lg"
          onClick={handlePlaceOrder}
        >
          Place Order
        </button>
      </div>
    </div>
  );
}
