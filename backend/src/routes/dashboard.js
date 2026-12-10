import {Router} from "express";
import mongoose from "mongoose";
import {Transaction,Budget,Goal} from "../models.js";
import {protect} from "../middleware/auth.js";
const router=Router();router.use(protect);
router.get("/dashboard",async(req,res,next)=>{
 try{
  const now=new Date(),start=new Date(now.getFullYear(),now.getMonth(),1),end=new Date(now.getFullYear(),now.getMonth()+1,1);
  const uid=new mongoose.Types.ObjectId(req.userId);
  const [all,monthly,recent,budgets,goals]=await Promise.all([
   Transaction.aggregate([{$match:{user:uid}},{$group:{_id:"$type",total:{$sum:"$amount"}}}]),
   Transaction.aggregate([{$match:{user:uid,date:{$gte:start,$lt:end}}},{$group:{_id:"$type",total:{$sum:"$amount"}}}]),
   Transaction.find({user:req.userId}).sort({date:-1}).limit(6),
   Budget.find({user:req.userId,month:now.toISOString().slice(0,7)}),
   Goal.find({user:req.userId})
  ]);
  const sum=(arr,type)=>arr.find(x=>x._id===type)?.total||0;
  const income=sum(all,"income"),expense=sum(all,"expense"),mi=sum(monthly,"income"),me=sum(monthly,"expense");
  res.json({balance:income-expense,totalIncome:income,totalExpense:expense,savings:mi-me,monthlyIncome:mi,monthlyExpense:me,recent,budgetCount:budgets.length,goalCount:goals.length});
 }catch(e){next(e)}
});
function regression(values){
 const n=values.length, xs=values.map((_,i)=>i+1), xbar=(n+1)/2, ybar=values.reduce((a,b)=>a+b,0)/n;
 const num=xs.reduce((s,x,i)=>s+(x-xbar)*(values[i]-ybar),0),den=xs.reduce((s,x)=>s+(x-xbar)**2,0);
 return Math.max(0,ybar+(den?num/den:0)*(n+1-xbar));
}
router.get("/insights",async(req,res,next)=>{
 try{
  const now=new Date(),month=now.toISOString().slice(0,7),start=new Date(now.getFullYear(),now.getMonth(),1),end=new Date(now.getFullYear(),now.getMonth()+1,1),uid=new mongoose.Types.ObjectId(req.userId);
  const [cats,months,budgets]=await Promise.all([
   Transaction.aggregate([{$match:{user:uid,type:"expense",date:{$gte:start,$lt:end}}},{$group:{_id:"$category",total:{$sum:"$amount"}}},{$sort:{total:-1}}]),
   Transaction.aggregate([{$match:{user:uid,type:"expense"}},{$group:{_id:{$dateToString:{format:"%Y-%m",date:"$date"}},total:{$sum:"$amount"}}},{$sort:{_id:1}},{$limit:12}]),
   Budget.find({user:req.userId,month})
  ]);
  const messages=[];
  const total=cats.reduce((s,c)=>s+c.total,0);
  if(cats[0])messages.push({kind:"info",title:"Top spending category",message:`${cats[0]._id} is your highest expense category this month (₹${cats[0].total.toFixed(0)}).`});
  for(const b of budgets){const spent=cats.find(c=>c._id===b.category)?.total||0;if(spent>=b.limit)messages.push({kind:"danger",title:"Budget exceeded",message:`${b.category} is over its ₹${b.limit} budget.`});else if(spent>=b.limit*.8)messages.push({kind:"warning",title:"Budget almost used",message:`You've used ${Math.round(spent/b.limit*100)}% of your ${b.category} budget.`})}
  if(total>0)messages.push({kind:"success",title:"Spending snapshot",message:`You've recorded ₹${total.toFixed(0)} in expenses this month.`});
  const vals=months.map(m=>m.total),prediction=vals.length>=3?regression(vals):vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0;
  res.json({insights:messages,prediction:Math.round(prediction),predictionMethod:vals.length>=3?"linear-regression-trend":"historical-average",months});
 }catch(e){next(e)}
});
router.get("/reports/monthly",async(req,res,next)=>{
 try{
  const month=req.query.month||new Date().toISOString().slice(0,7),start=new Date(`${month}-01`),end=new Date(start);end.setMonth(end.getMonth()+1);
  const rows=await Transaction.find({user:req.userId,date:{$gte:start,$lt:end}}).sort({date:1});
  res.json({month,transactions:rows,totals:{income:rows.filter(x=>x.type==="income").reduce((s,x)=>s+x.amount,0),expense:rows.filter(x=>x.type==="expense").reduce((s,x)=>s+x.amount,0)}});
 }catch(e){next(e)}
});
export default router;
