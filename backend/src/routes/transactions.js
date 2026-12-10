import {Router} from "express";
import {Transaction} from "../models.js";
import {protect} from "../middleware/auth.js";
const router=Router(); router.use(protect);
router.get("/",async(req,res,next)=>{
 try{
  const q={user:req.userId};
  if(req.query.type)q.type=req.query.type;
  if(req.query.category)q.category=req.query.category;
  if(req.query.from||req.query.to){q.date={};if(req.query.from)q.date.$gte=new Date(req.query.from);if(req.query.to)q.date.$lte=new Date(req.query.to)}
  if(req.query.search)q.$or=[{description:{$regex:req.query.search,$options:"i"}},{category:{$regex:req.query.search,$options:"i"}}];
  res.json(await Transaction.find(q).sort({date:-1}).limit(500));
 }catch(e){next(e)}
});
router.post("/",async(req,res,next)=>{
 try{const {type,amount,category,date}=req.body;if(!["income","expense"].includes(type)||!(Number(amount)>0)||!category||!date)return res.status(400).json({message:"Valid type, amount, category and date are required"});res.status(201).json(await Transaction.create({...req.body,amount:Number(amount),user:req.userId}))}catch(e){next(e)}
});
router.put("/:id",async(req,res,next)=>{
 try{const doc=await Transaction.findOneAndUpdate({_id:req.params.id,user:req.userId},req.body,{new:true,runValidators:true});if(!doc)return res.status(404).json({message:"Transaction not found"});res.json(doc)}catch(e){next(e)}
});
router.delete("/:id",async(req,res,next)=>{
 try{const doc=await Transaction.findOneAndDelete({_id:req.params.id,user:req.userId});if(!doc)return res.status(404).json({message:"Transaction not found"});res.json({message:"Transaction deleted"})}catch(e){next(e)}
});
export default router;
