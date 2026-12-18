const express = require("express");
const {
  loginUser,
  googleLogin,
  registerController,
} = require("./controllers/authController");
const jwtMiddleware = require("./middlewares/JWTMiddleware");
const jwtAdminMiddleware = require("./middlewares/JWTAdminMiddleware");
const multerConfig = require("./middlewares/multerMiddleware");
const {
  updateProfile,
  getAllUsers,
  deleteUser,
} = require("./controllers/userController");
const {
  addBook,
  getAllBooks,
  getAllBooksAdmin,
  getSingleBook,
  getLimitedBooks,
  buyBook,
  confirmBookPurchase,
} = require("./controllers/bookController");

const routes = new express.Router();

routes.post("/register", registerController);
routes.post("/login", loginUser);
routes.post("/googleLogin", googleLogin);
routes.post("/googleLoginApi", googleLogin);
routes.patch("/:id/getPayment", jwtMiddleware, buyBook);
routes.get("/payment/confirm", jwtMiddleware, confirmBookPurchase);
routes.patch(
  "/updateProfile",
  jwtMiddleware,
  multerConfig.single("profilePic"),
  updateProfile,
);
routes.get("/getAllUsers", jwtAdminMiddleware, getAllUsers);
routes.get("/admin/getAllBooks", jwtAdminMiddleware, getAllBooksAdmin);
routes.delete("/:id/deleteUser", jwtAdminMiddleware, deleteUser);
routes.post(
  "/addBook",
  jwtMiddleware,
  multerConfig.array("uploadedImages"),
  addBook,
);
routes.get("/getAllBooks", jwtMiddleware, getAllBooks);
routes.get("/getLimitedBooks", jwtMiddleware, getLimitedBooks);
routes.get("/:bookId/getBook", jwtMiddleware, getSingleBook);

module.exports = routes;
