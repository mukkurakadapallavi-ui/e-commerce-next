"use client";

import { useEffect, useState } from "react";

type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchUsers() {
    try {
      const response = await fetch("/api/admin/users");
      const data = await response.json();

      if (response.ok) {
        setUsers(data.users || []);
      } else {
        alert(data.message || "Failed to load users");
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  async function deleteUser(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete user");
        return;
      }

      alert("User deleted successfully");

      fetchUsers();
    } catch (error) {
      console.error("Failed to delete user", error);
      alert("Something went wrong");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-xl font-semibold">
          Loading Users...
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
            Admin Users
          </h1>

          <p className="mt-1 text-gray-600">
            Manage customers and users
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

      {/* Users */}
      <div className="rounded-xl bg-white p-6 shadow">

        <h2 className="mb-6 text-2xl font-bold">
          All Users ({users.length})
        </h2>

        {users.length === 0 ? (
          <p className="text-gray-500">
            No users found.
          </p>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full border-collapse">

              <thead>
                <tr className="border-b text-left">
                  <th className="p-3">
                    Name
                  </th>

                  <th className="p-3">
                    Email
                  </th>

                  <th className="p-3">
                    Role
                  </th>

                  <th className="p-3">
                    Joined
                  </th>

                  <th className="p-3">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>

                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="border-b"
                  >

                    <td className="p-3 font-semibold">
                      {user.name}
                    </td>

                    <td className="p-3 text-gray-600">
                      {user.email}
                    </td>

                    <td className="p-3">
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
                        {user.role}
                      </span>
                    </td>

                    <td className="p-3 text-gray-600">
                      {user.createdAt
                        ? new Date(
                            user.createdAt
                          ).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() =>
                          deleteUser(user._id)
                        }
                        className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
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