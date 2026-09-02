import connectDB from "@/lib/mongodb";
import User from "@/lib/models/user";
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

    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return Response.json({
      users,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch users" },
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
        { message: "User ID is required" },
        { status: 400 }
      );
    }

    if (id === user.userId) {
      return Response.json(
        { message: "Admin cannot delete their own account" },
        { status: 400 }
      );
    }

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return Response.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return Response.json({
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to delete user" },
      { status: 500 }
    );
  }
}