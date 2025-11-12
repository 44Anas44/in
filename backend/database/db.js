import mongoose from "mongoose"

const connectDB = async()=>{
    try{
        await mongoose.connect(`${process.env.MONGO_URL}BMS`)
        console.log("MongoDB connection succeeded")
    } catch(error){
        console.log("MongoDB connection failed",error)
    }
}
export default connectDB