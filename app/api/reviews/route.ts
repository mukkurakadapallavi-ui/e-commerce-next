import connectDB from "@/lib/mongodb";
import Review from "@/lib/models/Review";
import Product from "@/lib/models/Product";
import User from "@/lib/models/user";
import { getAuthUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");

    if (!productId) {
      return Response.json(
        { message: "Product ID is required" },
        { status: 400 }
      );
    }

    const reviews = await Review.find({
      product: productId,
    })
      .populate({
        path: "user",
        select: "name",
        model: User,
      })
      .sort({ createdAt: -1 });

    return Response.json({ reviews });
  } catch (error) {
    console.error("GET REVIEWS ERROR:", error);

    return Response.json(
      { message: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Please login to write a review" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const { productId, rating, comment } = body;

    if (!productId || !rating || !comment?.trim()) {
      return Response.json(
        { message: "Product, rating and comment are required" },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return Response.json(
        { message: "Rating must be between 1 and 5" },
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

    const existingReview = await Review.findOne({
      user: user.userId,
      product: productId,
    });

    if (existingReview) {
      return Response.json(
        { message: "You have already reviewed this product" },
        { status: 409 }
      );
    }

    const review = await Review.create({
      user: user.userId,
      product: productId,
      rating,
      comment: comment.trim(),
    });

    const reviews = await Review.find({
      product: productId,
    });

    const totalRating = reviews.reduce(
      (sum, item) => sum + item.rating,
      0
    );

    const averageRating =
      reviews.length > 0 ? totalRating / reviews.length : 0;

    product.rating = Number(averageRating.toFixed(1));

    await product.save();

    const populatedReview = await Review.findById(review._id).populate({
      path: "user",
      select: "name",
      model: User,
    });

    return Response.json(
      {
        message: "Review added successfully",
        review: populatedReview,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST REVIEW ERROR:", error);

    return Response.json(
      { message: "Failed to add review" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Please login to edit your review" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const { reviewId, rating, comment } = body;

    if (!reviewId || !rating || !comment?.trim()) {
      return Response.json(
        { message: "Review ID, rating and comment are required" },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return Response.json(
        { message: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    const review = await Review.findOne({
      _id: reviewId,
      user: user.userId,
    });

    if (!review) {
      return Response.json(
        { message: "Review not found" },
        { status: 404 }
      );
    }

    review.rating = rating;
    review.comment = comment.trim();

    await review.save();

    const reviews = await Review.find({
      product: review.product,
    });

    const totalRating = reviews.reduce(
      (sum, item) => sum + item.rating,
      0
    );

    const averageRating =
      reviews.length > 0 ? totalRating / reviews.length : 0;

    await Product.findByIdAndUpdate(review.product, {
      rating: Number(averageRating.toFixed(1)),
    });

    const updatedReview = await Review.findById(review._id).populate({
      path: "user",
      select: "name",
      model: User,
    });

    return Response.json({
      message: "Review updated successfully",
      review: updatedReview,
    });
  } catch (error) {
    console.error("PUT REVIEW ERROR:", error);

    return Response.json(
      { message: "Failed to update review" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await connectDB();

    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Please login to delete your review" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const reviewId = searchParams.get("reviewId");

    if (!reviewId) {
      return Response.json(
        { message: "Review ID is required" },
        { status: 400 }
      );
    }

    const review = await Review.findOne({
      _id: reviewId,
      user: user.userId,
    });

    if (!review) {
      return Response.json(
        { message: "Review not found" },
        { status: 404 }
      );
    }

    const productId = review.product;

    await Review.deleteOne({
      _id: reviewId,
      user: user.userId,
    });

    const reviews = await Review.find({
      product: productId,
    });

    const totalRating = reviews.reduce(
      (sum, item) => sum + item.rating,
      0
    );

    const averageRating =
      reviews.length > 0 ? totalRating / reviews.length : 0;

    await Product.findByIdAndUpdate(productId, {
      rating: Number(averageRating.toFixed(1)),
    });

    return Response.json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("DELETE REVIEW ERROR:", error);

    return Response.json(
      { message: "Failed to delete review" },
      { status: 500 }
    );
  }
}