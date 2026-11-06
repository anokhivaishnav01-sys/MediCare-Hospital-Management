const mongoose=require('mongoose');
const schema=new mongoose.Schema({patientId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},doctorId:{type:mongoose.Schema.Types.ObjectId,ref:'User'},bedId:{type:mongoose.Schema.Types.ObjectId,ref:'Bed'},admissionDate:{type:Date,default:Date.now},dischargeDate:Date,reason:String,diagnosis:String,dischargeSummary:String,status:{type:String,enum:['admitted','transferred','discharged'],default:'admitted'}},{timestamps:true});
module.exports=mongoose.model('Admission',schema);
