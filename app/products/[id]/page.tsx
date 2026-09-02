"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  rating: number;
};

type Review = {
  _id: string;
  rating: number;
  comment: string;
  user: {
    name: string;
  };
};

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [quantity, setQuantity] = useState(1);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editingRating, setEditingRating] = useState(5);
  const [editingComment, setEditingComment] = useState("");

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, []);

  async function fetchProduct() {
    try {
      const response = await fetch(`/api/products/${params.id}`);
      const data = await response.json();

      if (response.ok) {
        setProduct(data.product);
      }
    } catch (error) {
      console.error("Failed to fetch product", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchReviews() {
    try {
      const response = await fetch(
        `/api/reviews?productId=${params.id}`
      );

      const data = await response.json();

      if (response.ok) {
        setReviews(data.reviews || []);
      }
    } catch (error) {
      console.error("Failed to fetch reviews", error);
    }
  }

  async function addToCart() {
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          productId: params.id,
          quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to add to cart");
        return;
      }

      alert("Product added to cart 🛒");
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  }

  async function addToWishlist() {
    try {
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          productId: params.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to add to wishlist");
        return;
      }

      alert("Product added to wishlist ❤️");
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  }

  async function addReview() {
    if (!comment.trim()) {
      alert("Please write a comment");
      return;
    }

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          productId: params.id,
          rating,
          comment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to add review");
        return;
      }

      alert("Review added successfully!");

      setComment("");
      setRating(5);

      await fetchReviews();
      await fetchProduct();
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  }

  function startEditing(review: Review) {
    setEditingReviewId(review._id);
    setEditingRating(review.rating);
    setEditingComment(review.comment);
  }

  function cancelEditing() {
    setEditingReviewId(null);
    setEditingRating(5);
    setEditingComment("");
  }

  async function updateReview(reviewId: string) {
    if (!editingComment.trim()) {
      alert("Please write a comment");
      return;
    }

    try {
      const response = await fetch("/api/reviews", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          reviewId,
          rating: editingRating,
          comment: editingComment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to update review");
        return;
      }

      alert("Review updated successfully!");

      cancelEditing();
      await fetchReviews();
      await fetchProduct();
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  }

  async function deleteReview(reviewId: string) {
    const confirmDelete = confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `/api/reviews?reviewId=${reviewId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete review");
        return;
      }

      alert("Review deleted successfully!");

      await fetchReviews();
      await fetchProduct();
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100 p-8">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 text-center shadow">
          <p className="text-lg">Loading product...</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-gray-100 p-8">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 text-center shadow">
          <h1 className="text-2xl font-bold text-red-600">
            Product not found
          </h1>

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
      <div className="mx-auto max-w-6xl">

        {/* Product */}
        <div className="grid gap-8 rounded-2xl bg-white p-8 shadow md:grid-cols-2">

          {/* Image */}
          <div>
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="h-[450px] w-full rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-[450px] items-center justify-center rounded-xl bg-gray-200 text-gray-500">
                No Image
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <p className="text-sm text-gray-500">
              {product.category}
            </p>

            <h1 className="mt-2 text-4xl font-bold text-gray-900">
              {product.name}
            </h1>

            <p className="mt-5 text-gray-600">
              {product.description}
            </p>

            <p className="mt-6 text-3xl font-bold">
              ₹{product.price.toLocaleString("en-IN")}
            </p>

            <p className="mt-3">
              ⭐ {product.rating || 0} / 5
            </p>

            <p className="mt-2 text-gray-600">
              Stock: {product.stock}
            </p>

            {/* Quantity */}
            <div className="mt-6 flex items-center gap-4">
              <span className="font-semibold">Quantity:</span>

              <button
                onClick={() =>
                  setQuantity((previous) =>
                    Math.max(1, previous - 1)
                  )
                }
                className="rounded-lg border px-4 py-2"
              >
                -
              </button>

              <span className="font-bold">
                {quantity}
              </span>

              <button
                onClick={() =>
                  setQuantity((previous) =>
                    Math.min(product.stock, previous + 1)
                  )
                }
                className="rounded-lg border px-4 py-2"
              >
                +
              </button>
            </div>

            {/* Buttons */}
            <div className="mt-6 flex flex-wrap gap-3">

              <button
                onClick={addToCart}
                disabled={product.stock === 0}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
              >
                Add to Cart 🛒
              </button>

              <button
                onClick={addToWishlist}
                className="rounded-lg border border-red-500 px-6 py-3 font-semibold text-red-600 hover:bg-red-50"
              >
                ❤️ Add to Wishlist
              </button>

            </div>

            <button
              onClick={() => router.push("/")}
              className="mt-5 rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700"
            >
              ← Continue Shopping
            </button>
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-8 rounded-2xl bg-white p-8 shadow">

          <h2 className="text-2xl font-bold">
            Customer Reviews
          </h2>

          {/* Add Review */}
          <div className="mt-6 rounded-xl bg-gray-50 p-6">

            <h3 className="text-lg font-semibold">
              Write a Review
            </h3>

            <div className="mt-4">
              <label className="font-medium">
                Rating
              </label>

              <select
                value={rating}
                onChange={(e) =>
                  setRating(Number(e.target.value))
                }
                className="ml-3 rounded-lg border p-2"
              >
                <option value={5}>5 ⭐</option>
                <option value={4}>4 ⭐</option>
                <option value={3}>3 ⭐</option>
                <option value={2}>2 ⭐</option>
                <option value={1}>1 ⭐</option>
              </select>
            </div>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your review..."
              className="mt-4 w-full rounded-lg border p-3"
              rows={4}
            />

            <button
              onClick={addReview}
              className="mt-4 rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
            >
              Submit Review
            </button>
          </div>

          {/* Reviews List */}
          <div className="mt-8 space-y-5">

            {reviews.length === 0 ? (
              <p className="text-gray-500">
                No reviews yet. Be the first to review this product!
              </p>
            ) : (
              reviews.map((review) => (
                <div
                  key={review._id}
                  className="rounded-xl border p-5"
                >

                  {editingReviewId === review._id ? (
                    <div>

                      <h3 className="font-semibold">
                        Edit Review
                      </h3>

                      <select
                        value={editingRating}
                        onChange={(e) =>
                          setEditingRating(
                            Number(e.target.value)
                          )
                        }
                        className="mt-3 rounded-lg border p-2"
                      >
                        <option value={5}>5 ⭐</option>
                        <option value={4}>4 ⭐</option>
                        <option value={3}>3 ⭐</option>
                        <option value={2}>2 ⭐</option>
                        <option value={1}>1 ⭐</option>
                      </select>

                      <textarea
                        value={editingComment}
                        onChange={(e) =>
                          setEditingComment(e.target.value)
                        }
                        className="mt-3 w-full rounded-lg border p-3"
                        rows={3}
                      />

                      <div className="mt-3 flex gap-3">

                        <button
                          onClick={() =>
                            updateReview(review._id)
                          }
                          className="rounded-lg bg-blue-600 px-5 py-2 text-white"
                        >
                          Update
                        </button>

                        <button
                          onClick={cancelEditing}
                          className="rounded-lg border px-5 py-2"
                        >
                          Cancel
                        </button>

                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <div>
                          <p className="font-semibold">
                            {review.user?.name || "Customer"}
                          </p>

                          <p className="mt-1">
                            {"⭐".repeat(review.rating)}
                          </p>
                        </div>

                        <div className="flex gap-2">

                          <button
                            onClick={() =>
                              startEditing(review)
                            }
                            className="rounded-lg border px-4 py-2 text-sm"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              deleteReview(review._id)
                            }
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white"
                          >
                            Delete
                          </button>

                        </div>
                      </div>

                      <p className="mt-4 text-gray-700">
                        {review.comment}
                      </p>
                    </>
                  )}

                </div>
              ))
            )}

          </div>
        </div>

      </div>
    </main>
  );
}