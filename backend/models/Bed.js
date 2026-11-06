const mongoose=require('mongoose');
const schema=new mongoose.Schema({ward:{type:String,required:true},roomNumber:{type:String,required:true},bedNumber:{type:String,required:true},type:{type:String,enum:['general','private','icu','semi-private'],default:'general'},status:{type:String,enum:['available','occupied','maintenance'],default:'available'},dailyCharge:{type:Number,default:0}},{timestamps:true});
schema.index({roomNumber:1,bedNumber:1},{unique:true}); module.exports=mongoose.model('Bed',schema);
