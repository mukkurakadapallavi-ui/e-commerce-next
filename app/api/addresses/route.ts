import connectDB from "@/lib/mongodb";
import Address from "@/lib/models/Address";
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

    const addresses = await Address.find({
      user: user.userId,
    }).sort({ isDefault: -1, createdAt: -1 });

    return Response.json({
      addresses,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to fetch addresses" },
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

    const {
      name,
      phone,
      address,
      city,
      state,
      pincode,
      isDefault,
    } = await request.json();

    if (!name || !phone || !address || !city || !state || !pincode) {
      return Response.json(
        { message: "All address fields are required" },
        { status: 400 }
      );
    }

    if (isDefault) {
      await Address.updateMany(
        { user: user.userId },
        { isDefault: false }
      );
    }

    const newAddress = await Address.create({
      user: user.userId,
      name,
      phone,
      address,
      city,
      state,
      pincode,
      isDefault: Boolean(isDefault),
    });

    return Response.json(
      {
        message: "Address added successfully",
        address: newAddress,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to add address" },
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

    const {
      id,
      name,
      phone,
      address,
      city,
      state,
      pincode,
      isDefault,
    } = await request.json();

    if (!id) {
      return Response.json(
        { message: "Address ID is required" },
        { status: 400 }
      );
    }

    if (!name || !phone || !address || !city || !state || !pincode) {
      return Response.json(
        { message: "All address fields are required" },
        { status: 400 }
      );
    }

    const existingAddress = await Address.findOne({
      _id: id,
      user: user.userId,
    });

    if (!existingAddress) {
      return Response.json(
        { message: "Address not found" },
        { status: 404 }
      );
    }

    if (isDefault) {
      await Address.updateMany(
        { user: user.userId },
        { isDefault: false }
      );
    }

    existingAddress.name = name;
    existingAddress.phone = phone;
    existingAddress.address = address;
    existingAddress.city = city;
    existingAddress.state = state;
    existingAddress.pincode = pincode;
    existingAddress.isDefault = Boolean(isDefault);

    await existingAddress.save();

    return Response.json({
      message: "Address updated successfully",
      address: existingAddress,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to update address" },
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

    const { id } = await request.json();

    if (!id) {
      return Response.json(
        { message: "Address ID is required" },
        { status: 400 }
      );
    }

    const address = await Address.findOneAndDelete({
      _id: id,
      user: user.userId,
    });

    if (!address) {
      return Response.json(
        { message: "Address not found" },
        { status: 404 }
      );
    }

    return Response.json({
      message: "Address deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Failed to delete address" },
      { status: 500 }
    );
  }
}