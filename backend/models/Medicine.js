const mongoose=require('mongoose');
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true},category:String,manufacturer:String,batchNumber:String,expiryDate:Date,quantity:{type:Number,default:0,min:0},reorderLevel:{type:Number,default:10,min:0},purchasePrice:{type:Number,default:0,min:0},sellingPrice:{type:Number,default:0,min:0},isActive:{type:Boolean,default:true}},{timestamps:true});
schema.index({name:1}); module.exports=mongoose.model('Medicine',schema);
