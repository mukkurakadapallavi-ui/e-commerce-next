import connectDB from "@/lib/mongodb";
import Cart from "@/lib/models/cart";
import Order from "@/lib/models/Order";
import Product from "@/lib/models/Product";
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

    const { shippingAddress } = await request.json();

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

    const cart = await Cart.findOne({ user: user.userId });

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

    const order = await Order.create({
      user: user.userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      status: "pending",
      paymentStatus: "pending",
    });

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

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