"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Order = {
  _id: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: {
    product: {
      _id: string;
      name: string;
      price: number;
      image: string;
    };
    quantity: number;
  }[];
};

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      try {
        const response = await fetch(`/api/orders/${params.id}`);
        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || "Order not found");
          return;
        }

        setOrder(data.order);
      } catch (error) {
        console.error(error);
        setMessage("Failed to load order");
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();
  }, [params.id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100 p-8">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 text-center shadow">
          <p className="text-lg text-gray-700">Loading order...</p>
        </div>
      </main>
    );
  }

  if (message || !order) {
    return (
      <main className="min-h-screen bg-gray-100 p-8">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 text-center shadow">
          <p className="text-red-600">{message || "Order not found"}</p>

          <button
            onClick={() => router.push("/")}
            className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-white"
          >
            Go Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-5xl">

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Order Confirmed 🎉
          </h1>

          <p className="mt-2 text-gray-600">
            Thank you for your order!
          </p>
        </div>

        <div className="mb-6 rounded-2xl bg-white p-6 shadow">
          <h2 className="text-xl font-bold text-gray-900">
            Order Details
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-4">

            <div>
              <p className="text-sm text-gray-500">Order ID</p>
              <p className="break-all font-semibold">
                {order._id}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Status</p>
              <p className="font-semibold capitalize text-blue-600">
                {order.status}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Payment</p>
              <p className="font-semibold capitalize">
                {order.paymentStatus}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-xl font-bold">
                ₹{order.totalAmount.toLocaleString("en-IN")}
              </p>
            </div>

          </div>
        </div>

        <div className="mb-6 rounded-2xl bg-white p-6 shadow">
          <h2 className="text-xl font-bold text-gray-900">
            Delivery Address
          </h2>

          <div className="mt-4 leading-7 text-gray-700">
            <p className="font-semibold">
              {order.shippingAddress.fullName}
            </p>

            <p>{order.shippingAddress.phone}</p>

            <p>{order.shippingAddress.address}</p>

            <p>
              {order.shippingAddress.city},{" "}
              {order.shippingAddress.state} -{" "}
              {order.shippingAddress.pincode}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-2xl bg-white p-6 shadow">
          <h2 className="text-xl font-bold text-gray-900">
            Ordered Products
          </h2>

          <div className="mt-5 space-y-5">

            {order.items.map((item) => (
              <div
                key={item.product._id}
                className="flex items-center gap-4 border-b pb-5"
              >

                {item.product.image ? (
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="h-24 w-24 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-lg bg-gray-200 text-sm text-gray-500">
                    No Image
                  </div>
                )}

                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {item.product.name}
                  </h3>

                  <p className="mt-1 text-gray-600">
                    ₹{item.product.price.toLocaleString("en-IN")} ×{" "}
                    {item.quantity}
                  </p>
                </div>

                <p className="font-bold text-gray-900">
                  ₹
                  {(item.product.price * item.quantity).toLocaleString(
                    "en-IN"
                  )}
                </p>

              </div>
            ))}

          </div>
        </div>

        <div className="flex flex-wrap gap-4">

          <button
            onClick={() => router.push("/orders")}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            My Orders
          </button>

          <button
            onClick={() => router.push("/")}
            className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
          >
            Continue Shopping
          </button>

        </div>

      </div>
    </main>
  );
}