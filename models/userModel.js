const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
  userName: { type: String, required: true },
  password: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  bio: { type: String, default: "" },
  profilePic: { type: String, default: "" },
  userType:{type:String,default:'user'}
});

const userModel = new mongoose.model('users',userSchema)

module.exports = userModel