// schema v import kr liya taki bar bar mongoose.schema na likhna pde
import mongoose, { Schema, Document } from "mongoose";

// JS me interface nahi hota,TS me interface object ka blueprint hota hai...Ye batata hai object me kaun-kaun si fields hongi aur unka type kya hoga.
// extends Document isliye use kiya hai kyunki actual MongoDB document me sirf content aur createdAt hi nahi hote, balki _id, save(), deleteOne() jaise Mongoose ke built-in methods aur properties bhi hoti hain,TypeScript ko ye batana padta hai, JS me iski zarurat nahi.
// Fix: Used Omit to resolve ObjectId vs string conflict on _id
// (Document se baaki saare methods/properties lo, bas _id chhod do)

export interface Message extends Omit<Document, "_id"> {
  _id: string;
  content: string;
  createdAt: Date;
}

// TS me Schema<Message> likha hai taaki TypeScript check kar sake ki schema Message interface ko follow kar raha hai ya nahi.
const MessageSchema: Schema<Message> = new Schema({

  content: {
    type: String,
    required: true,
  },

  createdAt: {
    type: Date,
    required: true,
    default: Date.now,
  },
});

// User object ka blueprint
// Message ki tarah yaha bhi Document extend kiya hai taaki _id, save(), etc. ka type bhi mil sake.
export interface User extends Document {
  username: string;
  email: string;
  password: string;
  verifyCode: string;
  verifyCodeExpiry: Date;
  isVerified: boolean;
  isAcceptingMessage: boolean;

  // Message[] => Message type ka array
  messages: Message[];
}

// TS me Schema<User> likha hai taaki schema User interface ko follow kare.
const UserSchema: Schema<User> = new Schema({

  username: {
    type: String,
    //if true nhi then ye custom message pass ho jayega error me
    required: [true, "Username is required"],
    trim: true,
    unique: true,
  },

  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    match: [/.+\@.+\..+/, "Please use a valid email address"],
  },

  password: {
    type: String,
    required: [true, "Password is required"],
  },

  verifyCode: {
    type: String,
    required: [true, "Verify Code is required"],
  },

  verifyCodeExpiry: {
    type: Date,
    required: [true, "Verify Code Expiry is required"],
  },

  isVerified: {
    type: Boolean,
    default: false,
  },

  isAcceptingMessage: {
    type: Boolean,
    default: true,
  },

  // User ke andar MessageSchema ki array store hogi
  messages: [MessageSchema],
});

// Agar model pehle se bana hua hai to wahi use karo,
// warna naya model create karo.
const UserModel =
  (mongoose.models.User as mongoose.Model<User>) ||
  mongoose.model<User>("User", UserSchema);

export default UserModel;