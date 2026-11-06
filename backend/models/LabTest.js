const mongoose=require('mongoose');
const schema=new mongoose.Schema({name:{type:String,required:true,unique:true},category:String,price:{type:Number,default:0,min:0},normalRange:String,description:String,isActive:{type:Boolean,default:true}},{timestamps:true});
module.exports=mongoose.model('LabTest',schema);
