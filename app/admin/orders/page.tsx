"use client";

import { useEffect, useState } from "react";

type OrderItem = {
  product?: {
    name: string;
    price: number;
    image?: string;
  };
  quantity: number;
  price: number;
};

type Order = {
  _id: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  user?: {
    name: string;
    email: string;
  };
  items: OrderItem[];
};

const statuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchOrders() {
    try {
      const response = await fetch("/api/admin/orders");
      const data = await response.json();

      if (response.ok) {
        setOrders(data.orders || []);
      } else {
        alert(data.message || "Failed to load orders");
      }
    } catch (error) {
      console.error("Failed to fetch orders", error);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function updateStatus(id: string, status: string) {
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to update order");
        return;
      }

      alert("Order status updated successfully");

      fetchOrders();
    } catch (error) {
      console.error("Failed to update order", error);
      alert("Something went wrong");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-xl font-semibold">
          Loading Orders...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Admin Orders
          </h1>

          <p className="mt-1 text-gray-600">
            Manage customer orders
          </p>
        </div>

        <button
          onClick={() => {
            window.location.href = "/admin";
          }}
          className="rounded-lg bg-black px-5 py-3 text-white"
        >
          Back to Dashboard
        </button>
      </div>

      {/* Orders */}
      <div className="rounded-xl bg-white p-6 shadow">

        <h2 className="mb-6 text-2xl font-bold">
          All Orders ({orders.length})
        </h2>

        {orders.length === 0 ? (
          <p className="text-gray-500">
            No orders found.
          </p>
        ) : (
          <div className="space-y-6">

            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-xl border p-5"
              >

                {/* Order Header */}
                <div className="mb-4 flex flex-col gap-3 border-b pb-4 md:flex-row md:items-center md:justify-between">

                  <div>
                    <h3 className="font-bold">
                      Order #{order._id.slice(-8)}
                    </h3>

                    <p className="text-sm text-gray-500">
                      {order.user?.name || "Unknown Customer"}
                    </p>

                    <p className="text-sm text-gray-500">
                      {order.user?.email || ""}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="text-left md:text-right">

                    <p className="text-xl font-bold">
                      ₹{order.totalAmount}
                    </p>

                    <p className="text-sm">
                      Payment:{" "}
                      <span className="font-semibold">
                        {order.paymentStatus}
                      </span>
                    </p>

                  </div>

                </div>

                {/* Products */}
                <div className="mb-5">

                  <h4 className="mb-3 font-semibold">
                    Products
                  </h4>

                  <div className="space-y-3">

                    {order.items?.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 rounded-lg bg-gray-50 p-3"
                      >

                        {item.product?.image ? (
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="h-14 w-14 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-200 text-xs text-gray-500">
                            No Image
                          </div>
                        )}

                        <div className="flex-1">

                          <p className="font-semibold">
                            {item.product?.name || "Product"}
                          </p>

                          <p className="text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>

                        </div>

                        <p className="font-semibold">
                          ₹{item.price}
                        </p>

                      </div>
                    ))}

                  </div>

                </div>

                {/* Status */}
                <div className="flex flex-col gap-3 border-t pt-4 md:flex-row md:items-center md:justify-between">

                  <div>
                    <span className="font-semibold">
                      Current Status:
                    </span>{" "}
                    {order.status}
                  </div>

                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateStatus(order._id, e.target.value)
                    }
                    className="rounded-lg border p-2"
                  >
                    {statuses.map((status) => (
                      <option
                        key={status}
                        value={status}
                      >
                        {status}
                      </option>
                    ))}
                  </select>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </main>
  );
}