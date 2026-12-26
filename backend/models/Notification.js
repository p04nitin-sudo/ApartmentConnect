const mongoose=require("mongoose");
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},apartmentId:{type:mongoose.Schema.Types.ObjectId,ref:"Apartment",required:true},title:String,message:String,type:{type:String,default:"announcement"},relatedPost:{type:mongoose.Schema.Types.ObjectId,ref:"CommunityPost"},read:{type:Boolean,default:false}},{timestamps:true});
module.exports=mongoose.model("Notification",schema);
