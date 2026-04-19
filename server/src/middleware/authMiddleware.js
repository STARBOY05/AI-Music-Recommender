import { User } from "../models/User.js";

export async function protect(req, res, next) {
  const authorizationHeader = req.headers.authorization || "";
  const [scheme, token] = authorizationHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    res.status(401);
    throw new Error("Authentication required");
  }

  const user = await User.findOne({ sessionToken: token }).select("-passwordHash -passwordSalt");

  if (!user) {
    res.status(401);
    throw new Error("Invalid or expired session");
  }

  req.user = user;
  req.authToken = token;
  next();
}
