"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type CartItem = {
  quantity: number;
  product?: {
    price: number;
  };
};

export default function CheckoutPage() {
  const router = useRouter();

  const [address, setAddress] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");

  const [cartTotal, setCartTotal] = useState(0);

  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [finalAmount, setFinalAmount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);

  const [message, setMessage] = useState("");
  const [couponMessage, setCouponMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);

  async function fetchCart() {
    try {
      const response = await fetch("/api/cart");

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to load cart");
        return;
      }

      const items: CartItem[] =
        data.items ||
        data.cart?.items ||
        [];

      const total = items.reduce(
        (sum, item) =>
          sum +
          (item.product?.price || 0) *
            item.quantity,
        0
      );

      setCartTotal(total);
      setFinalAmount(total);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load cart");
    }
  }

  useEffect(() => {
    fetchCart();
  }, []);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    setAddress({
      ...address,
      [e.target.name]: e.target.value,
    });
  }

  async function applyCoupon() {
    if (!couponCode.trim()) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    try {
      setCouponLoading(true);
      setCouponMessage("");

      const response = await fetch(
        "/api/coupons/validate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: couponCode,
            orderAmount: cartTotal,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setCouponDiscount(0);
        setFinalAmount(cartTotal);
        setCouponApplied(false);
        setCouponMessage(
          data.message || "Invalid coupon"
        );
        return;
      }

      setCouponDiscount(data.discount);
      setFinalAmount(data.finalAmount);
      setCouponApplied(true);

      setCouponMessage(
        "Coupon applied successfully!"
      );
    } catch (error) {
      console.error(error);

      setCouponMessage(
        "Failed to apply coupon."
      );
    } finally {
      setCouponLoading(false);
    }
  }

  function removeCoupon() {
    setCouponCode("");
    setCouponDiscount(0);
    setFinalAmount(cartTotal);
    setCouponApplied(false);
    setCouponMessage("");
  }

  async function placeOrder() {
    if (
      !address.name ||
      !address.phone ||
      !address.address ||
      !address.city ||
      !address.state ||
      !address.pincode
    ) {
      setMessage(
        "Please fill all delivery details."
      );
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shippingAddress: address,
          paymentMethod,
          couponCode: couponApplied
            ? couponCode
            : null,
          discountAmount: couponApplied
            ? couponDiscount
            : 0,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Failed to place order"
        );
        return;
      }

      router.push(
        `/orders/${data.order._id}`
      );
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-5xl">

        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          Checkout
        </h1>

        {message && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {message}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-2">

          {/* Delivery Address */}
          <div className="rounded-2xl bg-white p-6 shadow">

            <h2 className="mb-6 text-2xl font-bold text-gray-900">
              Delivery Address
            </h2>

            <div className="space-y-4">

              <input
                name="name"
                placeholder="Full Name"
                value={address.name}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              />

              <input
                name="phone"
                placeholder="Phone Number"
                value={address.phone}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              />

              <input
                name="address"
                placeholder="Address"
                value={address.address}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              />

              <input
                name="city"
                placeholder="City"
                value={address.city}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              />

              <input
                name="state"
                placeholder="State"
                value={address.state}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              />

              <input
                name="pincode"
                placeholder="Pincode"
                value={address.pincode}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              />

            </div>

          </div>

          {/* Payment + Coupon */}
          <div className="rounded-2xl bg-white p-6 shadow">

            {/* Coupon */}
            <h2 className="mb-4 text-2xl font-bold text-gray-900">
              Coupon
            </h2>

            <div className="flex gap-2">

              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) =>
                  setCouponCode(
                    e.target.value.toUpperCase()
                  )
                }
                disabled={couponApplied}
                className="flex-1 rounded-lg border p-3"
              />

              {couponApplied ? (
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="rounded-lg bg-red-600 px-4 py-3 text-white"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={couponLoading}
                  className="rounded-lg bg-orange-500 px-4 py-3 text-white disabled:opacity-50"
                >
                  {couponLoading
                    ? "Applying..."
                    : "Apply"}
                </button>
              )}

            </div>

            {couponMessage && (
              <p
                className={`mt-2 text-sm ${
                  couponApplied
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {couponMessage}
              </p>
            )}

            {/* Price Summary */}
            <div className="my-6 rounded-lg bg-gray-50 p-4">

              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{cartTotal}</span>
              </div>

              {couponApplied && (
                <div className="mt-2 flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>
                    -₹{couponDiscount}
                  </span>
                </div>
              )}

              <div className="mt-3 flex justify-between border-t pt-3 text-xl font-bold">
                <span>Total</span>
                <span>
                  ₹{finalAmount}
                </span>
              </div>

            </div>

            {/* Payment */}
            <h2 className="mb-6 text-2xl font-bold text-gray-900">
              Payment Method
            </h2>

            <div className="space-y-4">

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
                <input
                  type="radio"
                  value="COD"
                  checked={
                    paymentMethod === "COD"
                  }
                  onChange={(e) =>
                    setPaymentMethod(
                      e.target.value
                    )
                  }
                />

                <span className="font-medium">
                  Cash on Delivery
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
                <input
                  type="radio"
                  value="CARD"
                  checked={
                    paymentMethod === "CARD"
                  }
                  onChange={(e) =>
                    setPaymentMethod(
                      e.target.value
                    )
                  }
                />

                <span className="font-medium">
                  Credit / Debit Card
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
                <input
                  type="radio"
                  value="UPI"
                  checked={
                    paymentMethod === "UPI"
                  }
                  onChange={(e) =>
                    setPaymentMethod(
                      e.target.value
                    )
                  }
                />

                <span className="font-medium">
                  UPI
                </span>
              </label>

            </div>

            <button
              onClick={placeOrder}
              disabled={loading}
              className="mt-8 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading
                ? "Placing Order..."
                : "Place Order"}
            </button>

            <button
              onClick={() =>
                router.push("/cart")
              }
              className="mt-3 w-full rounded-lg border px-6 py-3 text-gray-700"
            >
              Back to Cart
            </button>

          </div>

        </div>
      </div>
    </main>
  );
}