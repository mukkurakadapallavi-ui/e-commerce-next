import connectDB from "@/lib/mongodb";
import User from "@/lib/models/user";
import { SignJWT } from "jose";

export async function POST(request: Request) {
  try {
    await connectDB();

    const { email } = await request.json();

    if (!email) {
      return Response.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });

    if (!user) {
      return Response.json(
        { message: "If the email exists, a reset link has been generated" }
      );
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);

    const resetToken = await new SignJWT({
      userId: user._id.toString(),
      purpose: "password-reset",
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(secret);

    return Response.json({
      message: "Password reset token generated",
      resetToken,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to process forgot password request" },
      { status: 500 }
    );
  }
}