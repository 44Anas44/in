import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId,Ref:'User'}
},{timestamps:true})

export const Session = mongoose.model("Session",sessionSchema )