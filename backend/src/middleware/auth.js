import jwt from "jsonwebtoken";
export function protect(req,res,next) {
  const token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7) : null;
  if (!token) return res.status(401).json({message:"Please sign in"});
  try {
    const payload = jwt.verify(token,process.env.JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch { return res.status(401).json({message:"Session expired. Please sign in again."}); }
}
