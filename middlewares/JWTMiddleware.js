const jwt = require("jsonwebtoken");

// In Express.js next() is a callback function that process control from the current middleware to the next middleware or route handler in the stack

const jwtMiddleware = async (req, res, next) => {
  const authorization = req.headers.authorization;
  const [scheme, token] = authorization ? authorization.split(" ") : [];

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token missing, login again and try" });
  }

  try {
    const decoded = jwt.verify(token, process.env.jwtSecret);
    if (typeof decoded.email !== "string" || !decoded.email) {
      return res.status(401).json({ message: "Invalid Token, login again" });
    }

    req.userMail = decoded.email;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: "Invalid Token, login again" });
    }

    console.log(error);
    return res
      .status(500)
      .json({ message: "Something went wrong in validating token" });
  }
};
module.exports = jwtMiddleware;