"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Product = {
  _id: string;
  name: string;
  price: number;
  image: string;
  stock: number;
};

type CartItem = {
  product: Product;
  quantity: number;
};

export default function CartPage() {
  const router = useRouter();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function fetchCart() {
    try {
      const response = await fetch("/api/cart");
      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        setMessage(data.message || "Failed to load cart");
        return;
      }

      setItems(data.cart?.items || []);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load cart");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCart();
  }, []);

  async function updateQuantity(
    productId: string,
    quantity: number
  ) {
    if (quantity < 1) return;

    try {
      const response = await fetch("/api/cart", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to update cart");
        return;
      }

      setItems(data.cart?.items || []);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Failed to update cart");
    }
  }

  async function removeItem(productId: string) {
    try {
      const response = await fetch("/api/cart", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to remove item");
        return;
      }

      setItems(data.cart?.items || []);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Failed to remove item");
    }
  }

  const total = items.reduce(
    (sum, item) =>
      sum + item.product.price * item.quantity,
    0
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100 p-8">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 text-center shadow">
          <p className="text-lg text-gray-700">
            Loading cart...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">
            🛒 My Cart
          </h1>

          <button
            onClick={() => router.push("/")}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-gray-700"
          >
            Continue Shopping
          </button>
        </div>

        {message && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {message}
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow">
            <h2 className="text-2xl font-bold text-gray-900">
              Your cart is empty
            </h2>

            <p className="mt-3 text-gray-600">
              Add some products to your cart.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-white"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">

            <div className="space-y-4 lg:col-span-2">
              {items.map((item) => (
                <div
                  key={item.product._id}
                  className="flex gap-5 rounded-2xl bg-white p-5 shadow"
                >

                  {item.product.image ? (
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="h-32 w-32 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-32 w-32 items-center justify-center rounded-lg bg-gray-200 text-gray-500">
                      No Image
                    </div>
                  )}

                  <div className="flex flex-1 flex-col">

                    <h2 className="text-xl font-semibold text-gray-900">
                      {item.product.name}
                    </h2>

                    <p className="mt-2 text-lg font-bold text-gray-900">
                      ₹{item.product.price}
                    </p>

                    <div className="mt-4 flex items-center gap-3">

                      <button
                        onClick={() =>
                          updateQuantity(
                            item.product._id,
                            item.quantity - 1
                          )
                        }
                        disabled={item.quantity <= 1}
                        className="rounded-lg border px-3 py-1 text-gray-700 disabled:opacity-40"
                      >
                        −
                      </button>

                      <span className="font-semibold text-gray-900">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(
                            item.product._id,
                            item.quantity + 1
                          )
                        }
                        disabled={
                          item.quantity >= item.product.stock
                        }
                        className="rounded-lg border px-3 py-1 text-gray-700 disabled:opacity-40"
                      >
                        +
                      </button>

                    </div>

                    <button
                      onClick={() =>
                        removeItem(item.product._id)
                      }
                      className="mt-4 w-fit text-red-600 hover:underline"
                    >
                      Remove
                    </button>

                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">
                      ₹
                      {(
                        item.product.price *
                        item.quantity
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>

                </div>
              ))}
            </div>

            <div className="h-fit rounded-2xl bg-white p-6 shadow">

              <h2 className="text-2xl font-bold text-gray-900">
                Order Summary
              </h2>

              <div className="mt-6 flex justify-between text-gray-600">
                <span>Items</span>
                <span>{items.length}</span>
              </div>

              <div className="mt-3 flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="my-5 border-t" />

              <div className="flex justify-between text-xl font-bold text-gray-900">
                <span>Total</span>
                <span>
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

              <button
                onClick={() => router.push("/checkout")}
                className="mt-6 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Proceed to Checkout
              </button>

            </div>

          </div>
        )}
      </div>
    </main>
  );
}