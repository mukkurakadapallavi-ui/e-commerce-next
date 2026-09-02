import connectDB from "@/lib/mongodb";
import Order from "@/lib/models/Order";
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

    const orders = await Order.find()
      .populate("user", "name email")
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

    const { id: orderId, status } = await request.json();

    if (!orderId || !status) {
      return Response.json(
        { message: "Order ID and status are required" },
        { status: 400 }
      );
    }

    const validStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return Response.json(
        { message: "Invalid order status" },
        { status: 400 }
      );
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return Response.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    const allowedTransitions: Record<string, string[]> = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["processing", "cancelled"],
      processing: ["shipped", "cancelled"],
      shipped: ["delivered"],
      delivered: [],
      cancelled: [],
    };

    if (!allowedTransitions[order.status].includes(status)) {
      return Response.json(
        {
          message: `Cannot change order status from ${order.status} to ${status}`,
        },
        { status: 400 }
      );
    }

    order.status = status;

    await order.save();

    return Response.json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to update order status" },
      { status: 500 }
    );
  }
}