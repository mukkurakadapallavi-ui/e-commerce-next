"use client";

import { useEffect, useState } from "react";

type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
};

type Order = {
  _id: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  user?: {
    name: string;
    email: string;
  };
};

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  async function fetchAdminData() {
    try {
      const [usersResponse, ordersResponse] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/admin/orders"),
      ]);

      const usersData = await usersResponse.json();
      const ordersData = await ordersResponse.json();

      if (usersResponse.ok) {
        setUsers(usersData.users || []);
      }

      if (ordersResponse.ok) {
        setOrders(ordersData.orders || []);
      }
    } catch (error) {
      console.error("Failed to fetch admin data", error);
    } finally {
      setLoading(false);
    }
  }

  const totalRevenue = orders.reduce(
    (total, order) => total + order.totalAmount,
    0
  );

  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-xl font-semibold">Loading Admin Dashboard...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Admin Dashboard
          </h1>

          <p className="mt-1 text-gray-600">
            Manage your e-commerce store
          </p>
        </div>

        <button
          onClick={() => {
            window.location.href = "/";
          }}
          className="rounded-lg bg-black px-5 py-3 text-white"
        >
          Back to Store
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

        {/* Users */}
        <div className="rounded-xl bg-white p-6 shadow">
          <p className="text-gray-500">
            Total Users
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {users.length}
          </h2>
        </div>

        {/* Orders */}
        <div className="rounded-xl bg-white p-6 shadow">
          <p className="text-gray-500">
            Total Orders
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {orders.length}
          </h2>
        </div>

        {/* Revenue */}
        <div className="rounded-xl bg-white p-6 shadow">
          <p className="text-gray-500">
            Total Revenue
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            ₹{totalRevenue}
          </h2>
        </div>

        {/* Pending Orders */}
        <div className="rounded-xl bg-white p-6 shadow">
          <p className="text-gray-500">
            Pending Orders
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {pendingOrders}
          </h2>
        </div>

      </div>

      {/* Admin Menu */}
      <div className="mt-8 rounded-xl bg-white p-6 shadow">

        <h2 className="mb-5 text-2xl font-bold">
          Admin Management
        </h2>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

          <button
            onClick={() => {
              window.location.href = "/admin/products";
            }}
            className="rounded-lg bg-blue-600 p-5 text-left text-white hover:bg-blue-700"
          >
            <h3 className="text-lg font-bold">
              📦 Products
            </h3>

            <p className="mt-1 text-sm">
              Manage products
            </p>
          </button>

          <button
            onClick={() => {
              window.location.href = "/admin/orders";
            }}
            className="rounded-lg bg-green-600 p-5 text-left text-white hover:bg-green-700"
          >
            <h3 className="text-lg font-bold">
              🛒 Orders
            </h3>

            <p className="mt-1 text-sm">
              Manage customer orders
            </p>
          </button>

          <button
            onClick={() => {
              window.location.href = "/admin/users";
            }}
            className="rounded-lg bg-purple-600 p-5 text-left text-white hover:bg-purple-700"
          >
            <h3 className="text-lg font-bold">
              👥 Users
            </h3>

            <p className="mt-1 text-sm">
              Manage customers
            </p>
          </button>

          <button
            onClick={() => {
              window.location.href = "/admin/coupons";
            }}
            className="rounded-lg bg-orange-500 p-5 text-left text-white hover:bg-orange-600"
          >
            <h3 className="text-lg font-bold">
              🎟️ Coupons
            </h3>

            <p className="mt-1 text-sm">
              Manage discount coupons
            </p>
          </button>

        </div>

      </div>

      {/* Recent Orders */}
      <div className="mt-8 rounded-xl bg-white p-6 shadow">

        <h2 className="mb-5 text-2xl font-bold">
          Recent Orders
        </h2>

        {orders.length === 0 ? (
          <p className="text-gray-500">
            No orders found.
          </p>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full border-collapse">

              <thead>
                <tr className="border-b text-left">
                  <th className="p-3">Customer</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Payment</th>
                </tr>
              </thead>

              <tbody>

                {orders.slice(0, 5).map((order) => (

                  <tr
                    key={order._id}
                    className="border-b"
                  >

                    <td className="p-3">
                      <p className="font-semibold">
                        {order.user?.name || "Unknown"}
                      </p>

                      <p className="text-sm text-gray-500">
                        {order.user?.email || ""}
                      </p>
                    </td>

                    <td className="p-3 font-semibold">
                      ₹{order.totalAmount}
                    </td>

                    <td className="p-3">
                      {order.status}
                    </td>

                    <td className="p-3">
                      {order.paymentStatus}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </main>
  );
}