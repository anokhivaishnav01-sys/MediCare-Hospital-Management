const mongoose = require('mongoose');
const schema = new mongoose.Schema({ name:{type:String,required:true,unique:true,trim:true}, code:{type:String,required:true,unique:true,uppercase:true,trim:true}, description:String, headDoctor:{type:mongoose.Schema.Types.ObjectId,ref:'User'}, isActive:{type:Boolean,default:true} },{timestamps:true});
module.exports=mongoose.model('Department',schema);
