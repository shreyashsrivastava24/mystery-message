import mongoose from "mongoose";

// TS me type bana liya taaki pata rahe connection hai ya nahi.
type ConnectionObject = {
    // ? => Ye property optional hai.
    // Initially object empty hoga.
    isConnected?: number;
}

// Connection status store karne ke liye object
// connection string me isConnected rhta 
const connection: ConnectionObject = {};


// async kyunki DB connect hone me time lagta hai.
// Promise<void> => Ye function kuch v return kre i dont care
async function dbConnect(): Promise<void> {

    // Next.js me har API route dbConnect() call karti hai.
    // Agar pehle se connection hai to dubara connect mat karo.
    if (connection.isConnected) {
        console.log("Already connected to database");
        return;
    }

    try {

        // MongoDB se connection banao.
        const db = await mongoose.connect(process.env.MONGODB_URI || "", {});

        // Connection ban gaya to uska status save kar lo.
        // Next request pe isi se pata chalega ki DB already connected hai.
        connection.isConnected = db.connections[0].readyState;

        console.log("DB connected successfully");

    } catch (error) {

        console.log("DB connection failed", error);

        // Agar DB connect hi na ho to app band kar do.
        process.exit(1);
    }
}

export default dbConnect;