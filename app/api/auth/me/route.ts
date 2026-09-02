import { getAuthUser } from "@/lib/auth";

export async function GET() {
  const user = await getAuthUser();

  if (!user) {
    return Response.json(
      { message: "Not authenticated" },
      { status: 401 }
    );
  }

  return Response.json({
    message: "Authenticated",
    user,
  });
}