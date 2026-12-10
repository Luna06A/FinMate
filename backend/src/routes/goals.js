import {Router} from "express";
import {Goal} from "../models.js";
import {protect} from "../middleware/auth.js";
const router=Router();router.use(protect);
router.get("/",async(req,res,next)=>{try{res.json(await Goal.find({user:req.userId}).sort({createdAt:-1}))}catch(e){next(e)}});
router.post("/",async(req,res,next)=>{try{const {title,targetAmount,targetDate}=req.body;if(!title||!(Number(targetAmount)>0))return res.status(400).json({message:"Goal title and positive target amount are required"});res.status(201).json(await Goal.create({user:req.userId,title,targetAmount:Number(targetAmount),targetDate:targetDate||undefined}))}catch(e){next(e)}});
router.put("/:id",async(req,res,next)=>{try{const allowed={};for(const k of ["title","targetAmount","savedAmount","targetDate"])if(req.body[k]!==undefined)allowed[k]=req.body[k];const g=await Goal.findOneAndUpdate({_id:req.params.id,user:req.userId},allowed,{new:true,runValidators:true});if(!g)return res.status(404).json({message:"Goal not found"});res.json(g)}catch(e){next(e)}});
router.delete("/:id",async(req,res,next)=>{try{const g=await Goal.findOneAndDelete({_id:req.params.id,user:req.userId});if(!g)return res.status(404).json({message:"Goal not found"});res.json({message:"Goal deleted"})}catch(e){next(e)}});
export default router;
