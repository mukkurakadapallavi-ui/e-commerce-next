import connectDB from "@/lib/mongodb";
import Category from "@/lib/models/Category";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();

    const categories = await Category.find().sort({ name: 1 });

    return Response.json({
      categories,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch categories" },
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

    const { name, description } = await request.json();

    if (!name) {
      return Response.json(
        { message: "Category name is required" },
        { status: 400 }
      );
    }

    const existingCategory = await Category.findOne({ name });

    if (existingCategory) {
      return Response.json(
        { message: "Category already exists" },
        { status: 409 }
      );
    }

    const category = await Category.create({
      name,
      description,
    });

    return Response.json(
      {
        message: "Category created successfully",
        category,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to create category" },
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

    const { id, name, description } = await request.json();

    if (!id) {
      return Response.json(
        { message: "Category ID is required" },
        { status: 400 }
      );
    }

    const category = await Category.findByIdAndUpdate(
      id,
      {
        name,
        description,
      },
      { new: true, runValidators: true }
    );

    if (!category) {
      return Response.json(
        { message: "Category not found" },
        { status: 404 }
      );
    }

    return Response.json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to update category" },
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
        { message: "Category ID is required" },
        { status: 400 }
      );
    }

    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      return Response.json(
        { message: "Category not found" },
        { status: 404 }
      );
    }

    return Response.json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to delete category" },
      { status: 500 }
    );
  }
}