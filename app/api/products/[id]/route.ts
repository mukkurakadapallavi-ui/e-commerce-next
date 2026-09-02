import connectDB from "@/lib/mongodb";
import Product from "@/lib/models/Product";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    const product = await Product.findById(id);

    if (!product) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return Response.json({
      product,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch product" },
      { status: 500 }
    );
  }
}