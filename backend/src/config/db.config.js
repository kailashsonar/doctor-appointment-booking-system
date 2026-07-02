import mongoose from "mongoose";

async function connectDatabase() {
    try {
        await mongoose.connect(process.env.DB_URL);

        console.log("DB connected");
    } catch (error) {
        console.log(error);
        console.log("DB connection failed message :", error?.message);
        process.exit(1);
    }
}

export default connectDatabase;