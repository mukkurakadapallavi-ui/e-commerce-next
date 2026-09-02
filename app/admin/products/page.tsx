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

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState("");
  const [stock, setStock] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);

  async function fetchProducts() {
    try {
      const response = await fetch("/api/products");
      const data = await response.json();

      setProducts(data.products || []);
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  function clearForm() {
    setName("");
    setDescription("");
    setPrice("");
    setCategory("");
    setImage("");
    setStock("");
    setEditingId(null);
  }

  async function saveProduct() {
    if (!name || !description || !price || !category) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const method = editingId ? "PUT" : "POST";

      const body = editingId
        ? {
            id: editingId,
            name,
            description,
            price: Number(price),
            category,
            image,
            stock: Number(stock) || 0,
          }
        : {
            name,
            description,
            price: Number(price),
            category,
            image,
            stock: Number(stock) || 0,
          };

      const response = await fetch("/api/products", {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to save product");
        return;
      }

      alert(
        editingId
          ? "Product updated successfully"
          : "Product created successfully"
      );

      clearForm();
      fetchProducts();
    } catch (error) {
      console.error("Failed to save product", error);
      alert("Something went wrong");
    }
  }

  function editProduct(product: Product) {
    setEditingId(product._id);
    setName(product.name);
    setDescription(product.description);
    setPrice(String(product.price));
    setCategory(product.category);
    setImage(product.image || "");
    setStock(String(product.stock));
  }

  async function deleteProduct(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch("/api/products", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete product");
        return;
      }

      alert("Product deleted successfully");

      if (editingId === id) {
        clearForm();
      }

      fetchProducts();
    } catch (error) {
      console.error("Failed to delete product", error);
      alert("Something went wrong");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-xl font-semibold">
          Loading Products...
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
            Admin Products
          </h1>

          <p className="mt-1 text-gray-600">
            Add, edit and delete products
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

      {/* Product Form */}
      <div className="mb-8 rounded-xl bg-white p-6 shadow">

        <h2 className="mb-5 text-2xl font-bold">
          {editingId ? "Edit Product" : "Add Product"}
        </h2>

        <div className="grid gap-4 md:grid-cols-2">

          <input
            type="text"
            placeholder="Product name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border p-3"
          />

          <input
            type="text"
            placeholder="Category *"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border p-3"
          />

          <input
            type="number"
            placeholder="Price *"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="rounded-lg border p-3"
          />

          <input
            type="number"
            placeholder="Stock"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="rounded-lg border p-3"
          />

          <input
            type="text"
            placeholder="Image URL"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="rounded-lg border p-3 md:col-span-2"
          />

          <textarea
            placeholder="Description *"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-28 rounded-lg border p-3 md:col-span-2"
          />

        </div>

        <div className="mt-5 flex gap-3">

          <button
            onClick={saveProduct}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            {editingId ? "Update Product" : "Add Product"}
          </button>

          {editingId && (
            <button
              onClick={clearForm}
              className="rounded-lg border px-6 py-3 font-semibold"
            >
              Cancel
            </button>
          )}

        </div>
      </div>

      {/* Products List */}
      <div className="rounded-xl bg-white p-6 shadow">

        <h2 className="mb-5 text-2xl font-bold">
          All Products ({products.length})
        </h2>

        {products.length === 0 ? (
          <p className="text-gray-500">
            No products found.
          </p>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full border-collapse">

              <thead>
                <tr className="border-b text-left">
                  <th className="p-3">Product</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>

                {products.map((product) => (
                  <tr
                    key={product._id}
                    className="border-b"
                  >

                    <td className="p-3">
                      <div className="flex items-center gap-3">

                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-14 w-14 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-200 text-xs text-gray-500">
                            No Image
                          </div>
                        )}

                        <div>
                          <p className="font-semibold">
                            {product.name}
                          </p>

                          <p className="text-sm text-gray-500">
                            {product.description}
                          </p>
                        </div>

                      </div>
                    </td>

                    <td className="p-3">
                      {product.category}
                    </td>

                    <td className="p-3 font-semibold">
                      ₹{product.price}
                    </td>

                    <td className="p-3">
                      {product.stock}
                    </td>

                    <td className="p-3">

                      <div className="flex gap-2">

                        <button
                          onClick={() => editProduct(product)}
                          className="rounded-lg bg-yellow-500 px-4 py-2 text-white hover:bg-yellow-600"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            deleteProduct(product._id)
                          }
                          className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                        >
                          Delete
                        </button>

                      </div>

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