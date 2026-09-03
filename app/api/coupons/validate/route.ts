import connectDB from "@/lib/mongodb";
import Coupon from "@/lib/models/Coupon";

export async function POST(request: Request) {
  try {
    await connectDB();

    const { code, orderAmount } = await request.json();

    if (!code || orderAmount === undefined) {
      return Response.json(
        {
          message: "Coupon code and order amount are required",
        },
        { status: 400 }
      );
    }

    const coupon = await Coupon.findOne({
      code: code.toUpperCase().trim(),
    });

    if (!coupon) {
      return Response.json(
        { message: "Invalid coupon code" },
        { status: 404 }
      );
    }

    if (!coupon.isActive) {
      return Response.json(
        { message: "This coupon is inactive" },
        { status: 400 }
      );
    }

    if (new Date(coupon.expiryDate) < new Date()) {
      return Response.json(
        { message: "This coupon has expired" },
        { status: 400 }
      );
    }

    if (
      coupon.usageLimit !== null &&
      coupon.usedCount >= coupon.usageLimit
    ) {
      return Response.json(
        { message: "This coupon usage limit has been reached" },
        { status: 400 }
      );
    }

    if (orderAmount < coupon.minOrderAmount) {
      return Response.json(
        {
          message: `Minimum order amount is ₹${coupon.minOrderAmount}`,
        },
        { status: 400 }
      );
    }

    let discount = 0;

    if (coupon.discountType === "percentage") {
      discount =
        (orderAmount * coupon.discountValue) / 100;

      if (
        coupon.maxDiscount !== null &&
        discount > coupon.maxDiscount
      ) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.discountValue;
    }

    if (discount > orderAmount) {
      discount = orderAmount;
    }

    const finalAmount = orderAmount - discount;

    return Response.json({
      message: "Coupon applied successfully",
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discount,
      finalAmount,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to validate coupon" },
      { status: 500 }
    );
  }
}