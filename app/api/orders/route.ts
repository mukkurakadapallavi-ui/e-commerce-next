import connectDB from "@/lib/mongodb";
import Cart from "@/lib/models/cart";
import Order from "@/lib/models/Order";
import Product from "@/lib/models/Product";
import Coupon from "@/lib/models/Coupon";
import { getAuthUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Login required" },
        { status: 401 }
      );
    }

    await connectDB();

    const {
      shippingAddress,
      paymentMethod,
      couponCode,
    } = await request.json();

    if (
      !shippingAddress?.name ||
      !shippingAddress?.phone ||
      !shippingAddress?.address ||
      !shippingAddress?.city ||
      !shippingAddress?.state ||
      !shippingAddress?.pincode
    ) {
      return Response.json(
        { message: "Complete shipping address is required" },
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({
      user: user.userId,
    });

    if (!cart || cart.items.length === 0) {
      return Response.json(
        { message: "Cart is empty" },
        { status: 400 }
      );
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      const product = await Product.findById(item.product);

      if (!product) {
        return Response.json(
          { message: "Product not found" },
          { status: 404 }
        );
      }

      if (item.quantity > product.stock) {
        return Response.json(
          {
            message: `Not enough stock for ${product.name}`,
          },
          { status: 400 }
        );
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });

      totalAmount += product.price * item.quantity;
    }

    // Coupon calculation
    let discountAmount = 0;
    let appliedCouponCode = null;

    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase().trim(),
      });

      if (!coupon) {
        return Response.json(
          { message: "Invalid coupon code" },
          { status: 400 }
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
          {
            message:
              "This coupon usage limit has been reached",
          },
          { status: 400 }
        );
      }

      if (totalAmount < coupon.minOrderAmount) {
        return Response.json(
          {
            message: `Minimum order amount is ₹${coupon.minOrderAmount}`,
          },
          { status: 400 }
        );
      }

      if (coupon.discountType === "percentage") {
        discountAmount =
          (totalAmount * coupon.discountValue) / 100;

        if (
          coupon.maxDiscount !== null &&
          discountAmount > coupon.maxDiscount
        ) {
          discountAmount = coupon.maxDiscount;
        }
      } else {
        discountAmount = coupon.discountValue;
      }

      if (discountAmount > totalAmount) {
        discountAmount = totalAmount;
      }

      appliedCouponCode = coupon.code;

      // Increase coupon usage count
      coupon.usedCount += 1;
      await coupon.save();
    }

    const finalAmount = totalAmount - discountAmount;

    const order = await Order.create({
      user: user.userId,
      items: orderItems,
      totalAmount: finalAmount,
      couponCode: appliedCouponCode,
      discountAmount,
      shippingAddress,
      paymentMethod: paymentMethod || "COD",
      status: "pending",
      paymentStatus: "pending",
    });

    // Reduce product stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: {
          stock: -item.quantity,
        },
      });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    return Response.json(
      {
        message: "Order created successfully",
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Login required" },
        { status: 401 }
      );
    }

    await connectDB();

    const orders = await Order.find({
      user: user.userId,
    })
      .populate("items.product")
      .sort({ createdAt: -1 });

    return Response.json({
      orders,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}