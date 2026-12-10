import {Router} from "express";
import {Budget,Transaction} from "../models.js";
import {protect} from "../middleware/auth.js";
const router=Router();router.use(protect);
router.get("/",async(req,res,next)=>{
 try{
  const month=req.query.month||new Date().toISOString().slice(0,7);
  const start=new Date(`${month}-01`),end=new Date(start);end.setMonth(end.getMonth()+1);
  const [budgets,spent]=await Promise.all([
   Budget.find({user:req.userId,month}).lean(),
   Transaction.aggregate([{$match:{user:(await import("mongoose")).default.Types.ObjectId.createFromHexString(req.userId),type:"expense",date:{$gte:start,$lt:end}}},{$group:{_id:"$category",total:{$sum:"$amount"}}}])
  ]);
  const map=Object.fromEntries(spent.map(x=>[x._id,x.total]));
  res.json(budgets.map(b=>({...b,spent:map[b.category]||0,remaining:b.limit-(map[b.category]||0)})));
 }catch(e){next(e)}
});
router.post("/",async(req,res,next)=>{
 try{const {category,month,limit}=req.body;if(!category||!month||!(Number(limit)>0))return res.status(400).json({message:"Category, month and positive limit are required"});const b=await Budget.findOneAndUpdate({user:req.userId,category,month},{limit:Number(limit)},{new:true,upsert:true,runValidators:true});res.status(201).json(b)}catch(e){next(e)}
});
router.delete("/:id",async(req,res,next)=>{try{const b=await Budget.findOneAndDelete({_id:req.params.id,user:req.userId});if(!b)return res.status(404).json({message:"Budget not found"});res.json({message:"Budget deleted"})}catch(e){next(e)}});
export default router;
