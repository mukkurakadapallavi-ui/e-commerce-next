"use client";

import { useEffect, useState } from "react";

type Coupon = {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  expiryDate: string;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<
    "percentage" | "fixed"
  >("percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [usageLimit, setUsageLimit] = useState("");

  async function fetchCoupons() {
    try {
      const response = await fetch("/api/admin/coupons");
      const data = await response.json();

      if (response.ok) {
        setCoupons(data.coupons || []);
      } else {
        alert(data.message || "Failed to load coupons");
      }
    } catch (error) {
      console.error("Failed to fetch coupons", error);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCoupons();
  }, []);

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();

    if (
      !code ||
      !discountValue ||
      !expiryDate
    ) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const response = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount:
            minOrderAmount === ""
              ? 0
              : Number(minOrderAmount),
          maxDiscount:
            maxDiscount === ""
              ? ""
              : Number(maxDiscount),
          expiryDate,
          usageLimit:
            usageLimit === ""
              ? ""
              : Number(usageLimit),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to create coupon");
        return;
      }

      alert("Coupon created successfully");

      setCode("");
      setDiscountValue("");
      setMinOrderAmount("");
      setMaxDiscount("");
      setExpiryDate("");
      setUsageLimit("");

      fetchCoupons();
    } catch (error) {
      console.error("Failed to create coupon", error);
      alert("Something went wrong");
    }
  }

  async function toggleCoupon(coupon: Coupon) {
    try {
      const response = await fetch("/api/admin/coupons", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: coupon._id,
          isActive: !coupon.isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to update coupon");
        return;
      }

      fetchCoupons();
    } catch (error) {
      console.error("Failed to update coupon", error);
      alert("Something went wrong");
    }
  }

  async function deleteCoupon(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this coupon?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch("/api/admin/coupons", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete coupon");
        return;
      }

      alert("Coupon deleted successfully");

      fetchCoupons();
    } catch (error) {
      console.error("Failed to delete coupon", error);
      alert("Something went wrong");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-xl font-semibold">
          Loading Coupons...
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
            Admin Coupons
          </h1>

          <p className="mt-1 text-gray-600">
            Create and manage discount coupons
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

      {/* Create Coupon */}
      <div className="mb-8 rounded-xl bg-white p-6 shadow">

        <h2 className="mb-6 text-2xl font-bold">
          Create Coupon
        </h2>

        <form
          onSubmit={createCoupon}
          className="grid gap-4 md:grid-cols-2"
        >

          {/* Code */}
          <div>
            <label className="mb-1 block font-semibold">
              Coupon Code *
            </label>

            <input
              type="text"
              value={code}
              onChange={(e) =>
                setCode(e.target.value.toUpperCase())
              }
              placeholder="SAVE10"
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Discount Type */}
          <div>
            <label className="mb-1 block font-semibold">
              Discount Type *
            </label>

            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(
                  e.target.value as
                    | "percentage"
                    | "fixed"
                )
              }
              className="w-full rounded-lg border p-3"
            >
              <option value="percentage">
                Percentage
              </option>

              <option value="fixed">
                Fixed Amount
              </option>
            </select>
          </div>

          {/* Discount Value */}
          <div>
            <label className="mb-1 block font-semibold">
              Discount Value *
            </label>

            <input
              type="number"
              value={discountValue}
              onChange={(e) =>
                setDiscountValue(e.target.value)
              }
              placeholder={
                discountType === "percentage"
                  ? "10"
                  : "500"
              }
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Minimum Order */}
          <div>
            <label className="mb-1 block font-semibold">
              Minimum Order Amount
            </label>

            <input
              type="number"
              value={minOrderAmount}
              onChange={(e) =>
                setMinOrderAmount(e.target.value)
              }
              placeholder="1000"
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Maximum Discount */}
          <div>
            <label className="mb-1 block font-semibold">
              Maximum Discount
            </label>

            <input
              type="number"
              value={maxDiscount}
              onChange={(e) =>
                setMaxDiscount(e.target.value)
              }
              placeholder="500"
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Expiry */}
          <div>
            <label className="mb-1 block font-semibold">
              Expiry Date *
            </label>

            <input
              type="date"
              value={expiryDate}
              onChange={(e) =>
                setExpiryDate(e.target.value)
              }
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Usage Limit */}
          <div>
            <label className="mb-1 block font-semibold">
              Usage Limit
            </label>

            <input
              type="number"
              value={usageLimit}
              onChange={(e) =>
                setUsageLimit(e.target.value)
              }
              placeholder="100"
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Submit */}
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-lg bg-orange-500 p-3 font-semibold text-white hover:bg-orange-600"
            >
              Create Coupon
            </button>
          </div>

        </form>
      </div>

      {/* Coupon List */}
      <div className="rounded-xl bg-white p-6 shadow">

        <h2 className="mb-6 text-2xl font-bold">
          All Coupons ({coupons.length})
        </h2>

        {coupons.length === 0 ? (
          <p className="text-gray-500">
            No coupons found.
          </p>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full border-collapse">

              <thead>
                <tr className="border-b text-left">

                  <th className="p-3">
                    Code
                  </th>

                  <th className="p-3">
                    Discount
                  </th>

                  <th className="p-3">
                    Min Order
                  </th>

                  <th className="p-3">
                    Expiry
                  </th>

                  <th className="p-3">
                    Usage
                  </th>

                  <th className="p-3">
                    Status
                  </th>

                  <th className="p-3">
                    Action
                  </th>

                </tr>
              </thead>

              <tbody>

                {coupons.map((coupon) => (
                  <tr
                    key={coupon._id}
                    className="border-b"
                  >

                    <td className="p-3 font-bold">
                      {coupon.code}
                    </td>

                    <td className="p-3">
                      {coupon.discountType ===
                      "percentage"
                        ? `${coupon.discountValue}%`
                        : `₹${coupon.discountValue}`}
                    </td>

                    <td className="p-3">
                      ₹{coupon.minOrderAmount}
                    </td>

                    <td className="p-3">
                      {new Date(
                        coupon.expiryDate
                      ).toLocaleDateString()}
                    </td>

                    <td className="p-3">
                      {coupon.usedCount}/
                      {coupon.usageLimit ?? "∞"}
                    </td>

                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 text-sm ${
                          coupon.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {coupon.isActive
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td className="p-3">

                      <div className="flex gap-2">

                        <button
                          onClick={() =>
                            toggleCoupon(coupon)
                          }
                          className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                        >
                          {coupon.isActive
                            ? "Disable"
                            : "Enable"}
                        </button>

                        <button
                          onClick={() =>
                            deleteCoupon(coupon._id)
                          }
                          className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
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