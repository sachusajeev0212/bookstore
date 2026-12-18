const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  noOfPages: { type: Number, default: 0 },
  imgURl: { type: String, required: true },
  price: { type: Number },
  discountedPrice: { type: Number, default: 0 },
  abstract: { type: String, default: "" },
  publisher: { type: String, required: true },
  language: { type: String, rquired: true },
  ISBN: { type: String, required: true },
  category: { type: String, required: true },
  uploadedImages: { type: Array, required: true },
  sellerMail: { type: String, required: true },
  buyerMail: { type:String, default: "" },
});

const bookModel = new mongoose.model("books", bookSchema);
module.exports = bookModel;