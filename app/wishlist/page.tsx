"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Product = {
  _id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
};

export default function WishlistPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function fetchWishlist() {
    try {
      const response = await fetch("/api/wishlist");
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to load wishlist");
        return;
      }

      setProducts(data.wishlist?.products || []);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWishlist();
  }, []);

  async function removeFromWishlist(productId: string) {
    try {
      const response = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to remove product");
        return;
      }

      setProducts((previous) =>
        previous.filter((product) => product._id !== productId)
      );
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100 p-8">
        <div className="mx-auto max-w-6xl rounded-2xl bg-white p-10 text-center shadow">
          <p className="text-lg text-gray-700">
            Loading wishlist...
          </p>
        </div>
      </main>
    );
  }

  if (message) {
    return (
      <main className="min-h-screen bg-gray-100 p-8">
        <div className="mx-auto max-w-6xl rounded-2xl bg-white p-10 text-center shadow">
          <p className="text-red-600">{message}</p>

          <button
            onClick={() => router.push("/login")}
            className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white"
          >
            Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl">

        <h1 className="text-3xl font-bold text-gray-900">
          My Wishlist ❤️
        </h1>

        <p className="mt-2 text-gray-600">
          Products you saved for later
        </p>

        {products.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-12 text-center shadow">
            <div className="text-5xl">❤️</div>

            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              Your Wishlist is Empty
            </h2>

            <p className="mt-2 text-gray-600">
              Add products you love to your wishlist.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div
                key={product._id}
                className="overflow-hidden rounded-2xl bg-white shadow"
              >
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-56 items-center justify-center bg-gray-200 text-gray-500">
                    No Image
                  </div>
                )}

                <div className="p-5">
                  <p className="text-sm text-gray-500">
                    {product.category}
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    {product.name}
                  </h2>

                  <p className="mt-3 text-2xl font-bold text-blue-600">
                    ₹{product.price.toLocaleString("en-IN")}
                  </p>

                  <p className="mt-2 text-sm text-gray-600">
                    {product.stock > 0
                      ? `${product.stock} in stock`
                      : "Out of stock"}
                  </p>

                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() =>
                        router.push(`/products/${product._id}`)
                      }
                      className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white"
                    >
                      View Product
                    </button>

                    <button
                      onClick={() =>
                        removeFromWishlist(product._id)
                      }
                      className="rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() => router.push("/")}
          className="mt-8 rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700"
        >
          Continue Shopping
        </button>

      </div>
    </main>
  );
}