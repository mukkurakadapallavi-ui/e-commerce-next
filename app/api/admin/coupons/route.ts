import connectDB from "@/lib/mongodb";
import Coupon from "@/lib/models/Coupon";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Login required" },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return Response.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    const coupons = await Coupon.find().sort({ createdAt: -1 });

    return Response.json({ coupons });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch coupons" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Login required" },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return Response.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    const {
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      expiryDate,
      usageLimit,
    } = await request.json();

    if (
      !code ||
      !discountType ||
      discountValue === undefined ||
      !expiryDate
    ) {
      return Response.json(
        { message: "Required fields are missing" },
        { status: 400 }
      );
    }

    if (!["percentage", "fixed"].includes(discountType)) {
      return Response.json(
        { message: "Invalid discount type" },
        { status: 400 }
      );
    }

    if (discountValue <= 0) {
      return Response.json(
        { message: "Discount value must be greater than 0" },
        { status: 400 }
      );
    }

    if (
      discountType === "percentage" &&
      discountValue > 100
    ) {
      return Response.json(
        { message: "Percentage discount cannot exceed 100" },
        { status: 400 }
      );
    }

    const existingCoupon = await Coupon.findOne({
      code: code.toUpperCase(),
    });

    if (existingCoupon) {
      return Response.json(
        { message: "Coupon code already exists" },
        { status: 400 }
      );
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      minOrderAmount: minOrderAmount || 0,
      maxDiscount:
        maxDiscount === "" || maxDiscount === undefined
          ? null
          : maxDiscount,
      expiryDate,
      usageLimit:
        usageLimit === "" || usageLimit === undefined
          ? null
          : usageLimit,
      usedCount: 0,
      isActive: true,
    });

    return Response.json(
      {
        message: "Coupon created successfully",
        coupon,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to create coupon" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Login required" },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return Response.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    const {
      id,
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      expiryDate,
      usageLimit,
      isActive,
    } = await request.json();

    if (!id) {
      return Response.json(
        { message: "Coupon ID is required" },
        { status: 400 }
      );
    }

    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return Response.json(
        { message: "Coupon not found" },
        { status: 404 }
      );
    }

    coupon.code = code
      ? code.toUpperCase()
      : coupon.code;

    if (discountType) {
      coupon.discountType = discountType;
    }

    if (discountValue !== undefined) {
      coupon.discountValue = discountValue;
    }

    if (minOrderAmount !== undefined) {
      coupon.minOrderAmount = minOrderAmount;
    }

    if (maxDiscount !== undefined) {
      coupon.maxDiscount =
        maxDiscount === "" ? null : maxDiscount;
    }

    if (expiryDate) {
      coupon.expiryDate = expiryDate;
    }

    if (usageLimit !== undefined) {
      coupon.usageLimit =
        usageLimit === "" ? null : usageLimit;
    }

    if (isActive !== undefined) {
      coupon.isActive = isActive;
    }

    await coupon.save();

    return Response.json({
      message: "Coupon updated successfully",
      coupon,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to update coupon" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Login required" },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return Response.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    const { id } = await request.json();

    if (!id) {
      return Response.json(
        { message: "Coupon ID is required" },
        { status: 400 }
      );
    }

    const coupon = await Coupon.findByIdAndDelete(id);

    if (!coupon) {
      return Response.json(
        { message: "Coupon not found" },
        { status: 404 }
      );
    }

    return Response.json({
      message: "Coupon deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to delete coupon" },
      { status: 500 }
    );
  }
}