const jwt = require("jsonwebtoken");

const jwtAdminMiddleware = (req, res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Token missing, login again and try" });
  }

  const token = authorization.slice(7).trim();
  if (!token) {
    return res
      .status(401)
      .json({ message: "Token missing, login again and try" });
  }

  try {
    const decoded = jwt.verify(token, process.env.jwtSecret);
    if (typeof decoded === "string" || decoded.userType !== "admin") {
      return res
        .status(403)
        .json({ message: "Only admin can access this operation" });
    }

    req.userMail = decoded.email;
    return next();
  } catch (error) {
    console.log(error);
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    return res
      .status(500)
      .json({ message: "Something went wrong while validating token" });
  }
};

module.exports = jwtAdminMiddleware;