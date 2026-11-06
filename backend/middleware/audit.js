const AuditLog=require('../models/AuditLog');
const audit=(action,module,description='')=>async(req,res,next)=>{try{await AuditLog.create({userId:req.user?._id,action,module,description,ip:req.ip});}catch(e){} next();};
module.exports=audit;
