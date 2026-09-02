import connectDB from "@/lib/mongodb";
import Payment from "@/lib/models/Payment";
import Order from "@/lib/models/Order";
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

    const { orderId, paymentMethod } = await request.json();

    if (!orderId || !paymentMethod) {
      return Response.json(
        { message: "Order ID and payment method are required" },
        { status: 400 }
      );
    }

    if (!["cod", "card", "upi"].includes(paymentMethod)) {
      return Response.json(
        { message: "Invalid payment method" },
        { status: 400 }
      );
    }

    const order = await Order.findOne({
      _id: orderId,
      user: user.userId,
    });

    if (!order) {
      return Response.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    const existingPayment = await Payment.findOne({
      order: orderId,
    });

    if (existingPayment) {
      return Response.json(
        { message: "Payment already exists for this order" },
        { status: 409 }
      );
    }

    const paymentStatus = paymentMethod === "cod" ? "pending" : "paid";

    const payment = await Payment.create({
      user: user.userId,
      order: orderId,
      amount: order.totalAmount,
      paymentMethod,
      transactionId:
        paymentMethod === "cod"
          ? ""
          : `TXN-${Date.now()}`,
      status: paymentStatus,
    });

    order.paymentStatus = paymentStatus;
    await order.save();

    return Response.json(
      {
        message: "Payment created successfully",
        payment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Payment creation failed" },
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

    const payments = await Payment.find({
      user: user.userId,
    })
      .populate("order")
      .sort({ createdAt: -1 });

    return Response.json({
      payments,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch payments" },
      { status: 500 }
    );
  }
}