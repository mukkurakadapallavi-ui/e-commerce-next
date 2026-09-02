import connectDB from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import { getAuthUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");

    const filter: any = {};

    if (search) {
      filter.name = {
        $regex: search,
        $options: "i",
      };
    }

    if (category) {
      filter.category = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    const products = await Product.find(filter).sort({
      createdAt: -1,
    });

    return Response.json({
      products,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch products" },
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

    const { name, description, price, category, image, stock } =
      await request.json();

    if (!name || !description || price === undefined || !category) {
      return Response.json(
        { message: "Required fields are missing" },
        { status: 400 }
      );
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      image,
      stock,
    });

    return Response.json(
      {
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to create product" },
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

    const { id, name, description, price, category, image, stock } =
      await request.json();

    if (!id) {
      return Response.json(
        { message: "Product ID is required" },
        { status: 400 }
      );
    }

    const product = await Product.findByIdAndUpdate(
      id,
      {
        name,
        description,
        price,
        category,
        image,
        stock,
      },
      { new: true, runValidators: true }
    );

    if (!product) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return Response.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to update product" },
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
        { message: "Product ID is required" },
        { status: 400 }
      );
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return Response.json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to delete product" },
      { status: 500 }
    );
  }
}