import connectDB from "@/lib/mongodb";
import Cart from "@/lib/models/cart";
import Product from "@/lib/models/Product";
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

    await connectDB();

    const cart = await Cart.findOne({
      user: user.userId,
    }).populate("items.product");

    return Response.json({
      cart: cart || { items: [] },
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch cart" },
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

    await connectDB();

    const { productId, quantity } = await request.json();

    if (!productId) {
      return Response.json(
        { message: "Product ID is required" },
        { status: 400 }
      );
    }

    const product = await Product.findById(productId);

    if (!product) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const itemQuantity = quantity || 1;

    if (itemQuantity < 1) {
      return Response.json(
        { message: "Quantity must be at least 1" },
        { status: 400 }
      );
    }

    if (itemQuantity > product.stock) {
      return Response.json(
        { message: "Not enough stock" },
        { status: 400 }
      );
    }

    let cart = await Cart.findOne({
      user: user.userId,
    });

    if (!cart) {
      cart = await Cart.create({
        user: user.userId,
        items: [
          {
            product: productId,
            quantity: itemQuantity,
          },
        ],
      });
    } else {
      const existingItem = cart.items.find(
        (item: any) =>
          item.product.toString() === productId
      );

      if (existingItem) {
        const newQuantity =
          existingItem.quantity + itemQuantity;

        if (newQuantity > product.stock) {
          return Response.json(
            { message: "Not enough stock" },
            { status: 400 }
          );
        }

        existingItem.quantity = newQuantity;
      } else {
        cart.items.push({
          product: productId,
          quantity: itemQuantity,
        });
      }

      await cart.save();
    }

    await cart.populate("items.product");

    return Response.json({
      message: "Product added to cart",
      cart,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to add product to cart" },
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

    await connectDB();

    const { productId, quantity } = await request.json();

    if (!productId || quantity === undefined) {
      return Response.json(
        { message: "Product ID and quantity are required" },
        { status: 400 }
      );
    }

    if (quantity < 1) {
      return Response.json(
        { message: "Quantity must be at least 1" },
        { status: 400 }
      );
    }

    const product = await Product.findById(productId);

    if (!product) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    if (quantity > product.stock) {
      return Response.json(
        { message: "Not enough stock" },
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({
      user: user.userId,
    });

    if (!cart) {
      return Response.json(
        { message: "Cart not found" },
        { status: 404 }
      );
    }

    const item = cart.items.find(
      (item: any) =>
        item.product.toString() === productId
    );

    if (!item) {
      return Response.json(
        { message: "Product not in cart" },
        { status: 404 }
      );
    }

    item.quantity = quantity;

    await cart.save();
    await cart.populate("items.product");

    return Response.json({
      message: "Cart updated successfully",
      cart,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to update cart" },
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

    await connectDB();

    const { productId } = await request.json();

    if (!productId) {
      return Response.json(
        { message: "Product ID is required" },
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({
      user: user.userId,
    });

    if (!cart) {
      return Response.json(
        { message: "Cart not found" },
        { status: 404 }
      );
    }

    const itemExists = cart.items.some(
      (item: any) =>
        item.product.toString() === productId
    );

    if (!itemExists) {
      return Response.json(
        { message: "Product not in cart" },
        { status: 404 }
      );
    }

    cart.items = cart.items.filter(
      (item: any) =>
        item.product.toString() !== productId
    );

    await cart.save();
    await cart.populate("items.product");

    return Response.json({
      message: "Product removed from cart",
      cart,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to remove item from cart" },
      { status: 500 }
    );
  }
}