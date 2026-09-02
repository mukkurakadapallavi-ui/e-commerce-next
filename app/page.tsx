"use client";

import { useEffect, useState } from "react";

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");

  async function fetchProducts() {
    try {
      const response = await fetch(
        `/api/products?search=${encodeURIComponent(search)}`
      );

      const data = await response.json();

      setProducts(data.products || []);
    } catch (error) {
      console.error("Failed to fetch products", error);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  async function addToWishlist(productId: string) {
    try {
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          productId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to add to wishlist");
        return;
      }

      alert("Product added to wishlist ❤️");
    } catch (error) {
      console.error("Failed to add to wishlist", error);
      alert("Something went wrong");
    }
  }

  return (
    <main className="min-h-screen bg-gray-100">

      {/* Navigation */}
      <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-8 py-4 shadow">

        <h1
          onClick={() => {
            window.location.href = "/";
          }}
          className="cursor-pointer text-2xl font-bold text-blue-600"
        >
          My E-Commerce Store
        </h1>

        <div className="flex flex-wrap gap-2">

          <button
            onClick={() => {
              window.location.href = "/";
            }}
            className="rounded-lg px-4 py-2 font-semibold hover:bg-gray-100"
          >
            🏠 Home
          </button>

          <button
            onClick={() => {
              window.location.href = "/cart";
            }}
            className="rounded-lg px-4 py-2 font-semibold hover:bg-gray-100"
          >
            🛒 Cart
          </button>

          <button
            onClick={() => {
              window.location.href = "/wishlist";
            }}
            className="rounded-lg px-4 py-2 font-semibold hover:bg-gray-100"
          >
            ❤️ Wishlist
          </button>

          <button
            onClick={() => {
              window.location.href = "/orders";
            }}
            className="rounded-lg px-4 py-2 font-semibold hover:bg-gray-100"
          >
            📦 My Orders
          </button>

          <button
            onClick={() => {
              window.location.href = "/login";
            }}
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Login
          </button>

        </div>
      </nav>

      {/* Main Content */}
      <div className="p-8">

        <h2 className="mb-6 text-3xl font-bold">
          Products
        </h2>

        {/* Search */}
        <div className="mb-8 flex gap-3">

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md rounded-lg border bg-white p-3"
          />

          <button
            onClick={fetchProducts}
            className="rounded-lg bg-black px-6 py-3 text-white"
          >
            Search
          </button>

        </div>

        {/* Products */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {products.map((product) => (

            <div
              key={product._id}
              className="rounded-xl bg-white p-5 shadow"
            >

              {/* Product Image */}
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="mb-4 h-48 w-full rounded-lg object-cover"
                />
              ) : (
                <div className="mb-4 flex h-48 w-full items-center justify-center rounded-lg bg-gray-200 text-gray-500">
                  No Image
                </div>
              )}

              {/* Product Name */}
              <h3 className="text-xl font-semibold">
                {product.name}
              </h3>

              {/* Description */}
              <p className="mt-2 text-gray-600">
                {product.description}
              </p>

              {/* Price */}
              <p className="mt-3 text-lg font-bold">
                ₹{product.price}
              </p>

              {/* Category */}
              <p className="mt-1 text-sm text-gray-500">
                Category: {product.category}
              </p>

              {/* Stock */}
              <p className="mt-1 text-sm">
                Stock: {product.stock}
              </p>

              {/* View Product */}
              <button
                onClick={() => {
                  window.location.href = `/products/${product._id}`;
                }}
                className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                View Product
              </button>

              {/* Wishlist */}
              <button
                onClick={() => addToWishlist(product._id)}
                className="mt-2 w-full rounded-lg border border-red-500 px-4 py-2 font-semibold text-red-600 hover:bg-red-50"
              >
                ❤️ Add to Wishlist
              </button>

            </div>

          ))}

        </div>

        {/* No Products */}
        {products.length === 0 && (
          <p className="mt-8 text-center text-gray-500">
            No products found.
          </p>
        )}

      </div>
    </main>
  );
}