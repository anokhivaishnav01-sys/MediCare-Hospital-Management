const mongoose=require('mongoose');
const schema=new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},title:String,message:String,type:{type:String,default:'info'},read:{type:Boolean,default:false}},{timestamps:true});
module.exports=mongoose.model('Notification',schema);
