const mongoose=require('mongoose');
const schema=new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User'},action:{type:String,required:true},module:String,description:String,ip:String},{timestamps:true});
schema.index({createdAt:-1}); module.exports=mongoose.model('AuditLog',schema);
