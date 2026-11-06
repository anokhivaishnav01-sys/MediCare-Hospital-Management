const mongoose=require('mongoose');
const medicineSchema=new mongoose.Schema({medicine:{type:String,required:true},dosage:String,frequency:String,duration:String,instructions:String},{_id:false});
const schema=new mongoose.Schema({patientId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},doctorId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},visitId:{type:mongoose.Schema.Types.ObjectId,ref:'Visit'},diagnosis:String,medicines:[medicineSchema],notes:String,status:{type:String,enum:['active','dispensed','cancelled'],default:'active'}},{timestamps:true});
module.exports=mongoose.model('Prescription',schema);
