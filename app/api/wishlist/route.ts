import connectDB from "@/lib/mongodb";
import Wishlist from "@/lib/models/Wishlist";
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

    const wishlist = await Wishlist.findOne({
      user: user.userId,
    }).populate("products");

    return Response.json({
      wishlist: wishlist || { products: [] },
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch wishlist" },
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

    const { productId } = await request.json();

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

    let wishlist = await Wishlist.findOne({
      user: user.userId,
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: user.userId,
        products: [productId],
      });
    } else {
      const alreadyAdded = wishlist.products.some(
        (id: any) => id.toString() === productId
      );

      if (alreadyAdded) {
        return Response.json(
          { message: "Product already in wishlist" },
          { status: 409 }
        );
      }

      wishlist.products.push(productId);
      await wishlist.save();
    }

    await wishlist.populate("products");

    return Response.json({
      message: "Product added to wishlist",
      wishlist,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to add product to wishlist" },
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

    const wishlist = await Wishlist.findOne({
      user: user.userId,
    });

    if (!wishlist) {
      return Response.json(
        { message: "Wishlist not found" },
        { status: 404 }
      );
    }

    const exists = wishlist.products.some(
      (id: any) => id.toString() === productId
    );

    if (!exists) {
      return Response.json(
        { message: "Product not in wishlist" },
        { status: 404 }
      );
    }

    wishlist.products = wishlist.products.filter(
      (id: any) => id.toString() !== productId
    );

    await wishlist.save();
    await wishlist.populate("products");

    return Response.json({
      message: "Product removed from wishlist",
      wishlist,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to remove product from wishlist" },
      { status: 500 }
    );
  }
}