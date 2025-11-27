import React, { useEffect, useState } from "react";
import supabase from "../supabase-client";
import Navbar from "../components/Navbar";
import Swal from "sweetalert2";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

  // Fetch user orders
  useEffect(() => {
    const fetchOrders = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const userId = session.user.id;

      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          product:product_id (
            id,
            name,
            image,
            price,
            stock
          )
        `
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!error) setOrders(data);
      setLoading(false);
    };

    fetchOrders();
  }, []);

  const statusBadge = (status) => {
    switch (status) {
      case "on_process":
        return <span className="badge badge-warning">On Process</span>;
      case "on_delivery":
        return <span className="badge badge-info">On Delivery</span>;
      case "delivered":
        return <span className="badge badge-primary">Delivered</span>;
      case "completed":
        return <span className="badge badge-success">Completed</span>;
      default:
        return <span className="badge badge-outline">Unknown</span>;
    }
  };

  // Mark an order as received and update stock
  const markAsReceived = async (order) => {
    const result = await Swal.fire({
      title: "Mark as Received?",
      text: "Are you sure you received this order?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, received",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
    });

    if (!result.isConfirmed) return;

    setLoadingOrder(true);

    try {
      // Reduce product stock
      if (order.product_id && order.product) {
        const newStock = order.product.stock - order.quantity;
        await supabase
          .from("products")
          .update({ stock: newStock })
          .eq("id", order.product_id);
      }

      // Update order status
      const { data, error } = await supabase
        .from("orders")
        .update({ status: "completed" })
        .eq("id", order.id)
        .select()
        .single();

      if (error) throw error;

      // Update state
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: "completed" } : o))
      );

      setSelectedOrder((prev) =>
        prev && prev.id === order.id ? { ...prev, status: "completed" } : prev
      );

      Swal.fire(
        "Updated!",
        "Order marked as received and stock updated.",
        "success"
      );
    } catch (err) {
      console.error(err);
      Swal.fire("Error!", "Could not update the order or stock.", "error");
    }

    setLoadingOrder(false);
  };

  if (loading)
    return (
      <p className="text-center mt-10 text-lg font-medium">Loading orders...</p>
    );

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6 text-center">My Orders</h1>

        {orders.length === 0 ? (
          <p className="text-center mt-10 text-lg text-gray-500">
            You haven’t placed any orders yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {orders.map((order) => {
              const product = order.product;

              return (
                <div
                  key={order.id}
                  className="flex flex-col bg-white rounded-lg shadow-md p-4 hover:shadow-xl transition cursor-pointer"
                  onClick={() => setSelectedOrder(order)}
                >
                  {product?.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-40 object-cover rounded-lg mb-3"
                    />
                  ) : (
                    <div className="w-full h-40 bg-gray-200 rounded-lg mb-3 flex items-center justify-center text-gray-500">
                      No Image
                    </div>
                  )}

                  <p className="text-sm font-semibold line-clamp-2">
                    {product?.name || order.item_name}
                  </p>
                  <p className="font-bold text-sm">
                    ₱{(product?.price || order.item_price)?.toLocaleString()}
                  </p>
                  <p className="text-xs">Qty: {order.quantity}</p>
                  <div className="mt-1">{statusBadge(order.status)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Modal */}
      {selectedOrder && (
        <dialog open className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-2">Order Details</h3>
            {selectedOrder.product?.image && (
              <img
                src={selectedOrder.product.image}
                alt={selectedOrder.product.name}
                className="w-full h-40 object-cover rounded-lg mb-2"
              />
            )}
            <p>
              <strong>Product:</strong>{" "}
              {selectedOrder.product?.name || selectedOrder.item_name}
            </p>
            <p>
              <strong>Price:</strong> ₱
              {(
                selectedOrder.product?.price || selectedOrder.item_price
              )?.toLocaleString()}
            </p>
            <p>
              <strong>Quantity:</strong> {selectedOrder.quantity}
            </p>
            <p>
              <strong>Status:</strong> {statusBadge(selectedOrder.status)}
            </p>
            <p>
              <strong>Shipping Address:</strong>{" "}
              {selectedOrder.shipping_address || "N/A"}
            </p>
            <p>
              <strong>Shipping Fee:</strong> ₱{selectedOrder.shipping_fee || 0}
            </p>
            {(selectedOrder.status === "delivered" ||
              selectedOrder.status === "on_delivery") && (
              <button
                className="btn btn-success btn-sm mt-3 w-full"
                onClick={() => markAsReceived(selectedOrder)}
                disabled={loadingOrder}
              >
                {loadingOrder ? "Updating..." : "Mark as Received"}
              </button>
            )}
            <div className="modal-action">
              <button className="btn" onClick={() => setSelectedOrder(null)}>
                Close
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
