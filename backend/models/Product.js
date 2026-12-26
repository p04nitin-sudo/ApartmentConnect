const mongoose=require("mongoose");
const schema=new mongoose.Schema({name:{type:String,required:true},description:{type:String,default:""},category:{type:String,default:"Grocery"},price:{type:Number,required:true,min:0},stock:{type:Number,required:true,min:0},unit:{type:String,default:"piece"},shop:{type:mongoose.Schema.Types.ObjectId,ref:"Shop",required:true},apartmentId:{type:mongoose.Schema.Types.ObjectId,ref:"Apartment",required:true},isActive:{type:Boolean,default:true}},{timestamps:true});
module.exports=mongoose.model("Product",schema);
