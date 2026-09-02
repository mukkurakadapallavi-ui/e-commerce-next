import connectDB from "@/lib/mongodb";
import User from "@/lib/models/user";
import bcrypt from "bcryptjs";
import { jwtVerify } from "jose";

export async function POST(request: Request) {
  try {
    await connectDB();

    const { token, newPassword } = await request.json();

    if (!token || !newPassword) {
      return Response.json(
        { message: "Token and new password are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return Response.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);

    let payload;

    try {
      const result = await jwtVerify(token, secret);
      payload = result.payload;
    } catch {
      return Response.json(
        { message: "Invalid or expired reset token" },
        { status: 401 }
      );
    }

    if (payload.purpose !== "password-reset" || !payload.userId) {
      return Response.json(
        { message: "Invalid reset token" },
        { status: 401 }
      );
    }

    const user = await User.findById(payload.userId);

    if (!user) {
      return Response.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    await user.save();

    return Response.json({
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to reset password" },
      { status: 500 }
    );
  }
}