const mongoose=require("mongoose");
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true},category:{type:String,default:"Grocery"},description:{type:String,default:""},owner:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},apartmentId:{type:mongoose.Schema.Types.ObjectId,ref:"Apartment",required:true},isActive:{type:Boolean,default:true}},{timestamps:true});
module.exports=mongoose.model("Shop",schema);
