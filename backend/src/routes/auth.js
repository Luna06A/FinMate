import {Router} from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {User} from "../models.js";
import {protect} from "../middleware/auth.js";
const router=Router();
const makeToken=id=>jwt.sign({id},process.env.JWT_SECRET,{expiresIn:"7d"});
router.post("/register",async(req,res,next)=>{
 try {
  const {name,email,password}=req.body;
  if(!name?.trim()||!email||!password||password.length<8) return res.status(400).json({message:"Enter your name, email and a password of at least 8 characters."});
  if(await User.findOne({email})) return res.status(409).json({message:"An account with this email already exists."});
  const user=await User.create({name,email,password:await bcrypt.hash(password,12)});
  res.status(201).json({token:makeToken(user.id),user:{id:user.id,name:user.name,email:user.email}});
 }catch(e){next(e)}
});
router.post("/login",async(req,res,next)=>{
 try {
  const {email,password}=req.body; const user=await User.findOne({email});
  if(!user||!await bcrypt.compare(password||"",user.password)) return res.status(401).json({message:"Invalid email or password"});
  res.json({token:makeToken(user.id),user:{id:user.id,name:user.name,email:user.email}});
 }catch(e){next(e)}
});
router.get("/me",protect,async(req,res,next)=>{
 try{const u=await User.findById(req.userId).select("name email"); if(!u)return res.status(404).json({message:"User not found"});res.json({user:{id:u.id,name:u.name,email:u.email}})}catch(e){next(e)}
});
export default router;
