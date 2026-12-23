const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const publicUser = u => ({id:u._id, name:u.name, email:u.email});
exports.register = async (req,res) => {
  const {name,email,password} = req.body || {};
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72)
    return res.status(400).json({message:"Enter a name, valid email and password (8+ characters, max 72 bytes)"});
  try {
    const user = await User.create({name:name.trim(), email:email.trim().toLowerCase(), password:await bcrypt.hash(password,12)});
    return res.status(201).json({user:publicUser(user)});
  } catch (e) {
    return res.status(e.code === 11000 ? 409 : 500).json({message:e.code === 11000 ? "Email already registered" : "Registration failed"});
  }
};
exports.login = async (req,res) => {
  const {email,password} = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password)
    return res.status(400).json({message:"Email and password required"});
  try {
    const user = await User.findOne({email:email.trim().toLowerCase()}).select("+password");
    if (!user || !(await bcrypt.compare(password,user.password)))
      return res.status(401).json({message:"Invalid email or password"});
    const token = jwt.sign({id:user._id.toString()},process.env.JWT_SECRET,{expiresIn:"1h"});
    return res.json({token,user:publicUser(user)});
  } catch { return res.status(500).json({message:"Login failed"}); }
};
