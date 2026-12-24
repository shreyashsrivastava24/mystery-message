import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { User } from "next-auth";
import mongoose from "mongoose";

export async function GET(request: Request) {
  await dbConnect();

  const session = await getServerSession(authOptions);
  const user: User = session?.user as User;

  if (!session || !session.user) {
    return Response.json(
      {
        success: false,
        message: "Not authenticated",
      },
      { status: 401 },
    );
  }

  //   const userId = user._id;
  //aggregation pipeline likhte time issue aa skta hai as options me hmne userId ko string bna diya tha
  // Mongoose automatically casts string IDs to ObjectId in methods like findById() and findOne().
  // But aggregation pipelines do not perform automatic type casting.
  // Therefore, convert string IDs to mongoose.Types.ObjectId before using them in aggregation.
  const userId = new mongoose.Types.ObjectId(user._id);
  try {
    const user = await UserModel.aggregate([
      { $match: { id: userId } },
      { $unwind: "$messages" },
      { $sort: { "messages.createdAt": -1 } },
      //field hain id,messages us object me
      { $group: { _id: "$id", messages: { $push: "$messages" } } },
    ]);
    if (!user || user.length === 0) {
      return Response.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 401 }
      )
    }

    return Response.json(
        {
          success: true,
          messages: user[0].messages
        },
        { status: 200 }
      )
  } catch (error) {
    console.log("An unexpected error occured: ",error)
    return Response.json(
        {
          success: false,
          message: "Not Authenticated",
        },
        { status: 500 },
      )
  }
}
