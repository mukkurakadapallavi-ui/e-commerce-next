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

    const orders = await Order.find();

    const totalOrders = orders.length;

    const pendingOrders = orders.filter(
      (order) => order.status === "pending"
    ).length;

    const deliveredOrders = orders.filter(
      (order) => order.status === "delivered"
    ).length;

    const cancelledOrders = orders.filter(
      (order) => order.status === "cancelled"
    ).length;

    // Don't include cancelled orders in revenue
    const totalRevenue = orders
      .filter((order) => order.status !== "cancelled")
      .reduce(
        (total, order) => total + order.totalAmount,
        0
      );

    // Today's orders
    const today = new Date();

    const startOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const endOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + 1
    );

    const todaysOrders = orders.filter(
      (order) =>
        order.createdAt >= startOfDay &&
        order.createdAt < endOfDay
    );

    const todaysRevenue = todaysOrders
      .filter((order) => order.status !== "cancelled")
      .reduce(
        (total, order) => total + order.totalAmount,
        0
      );

    return Response.json({
      stats: {
        totalOrders,
        totalRevenue,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        todaysOrders: todaysOrders.length,
        todaysRevenue,
      },
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch sales statistics" },
      { status: 500 }
    );
  }
}