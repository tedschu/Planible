import express from "express";
import jwt from "jsonwebtoken";

// Middleware to verify token from HTTP-only cookie
function verifyToken(req, res, next) {
  const token = req.cookies.authToken;

  if (!token) {
    return res.status(401).send({ error: "No authentication token provided." });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decodedUser) => {
    if (err) {
      console.error("JWT verification error: ", err);
      return res.status(403).send({ error: "Failed to authenticate token." });
    }

    req.user = decodedUser.data.id;
    req.email = decodedUser.data.email;

    next();
  });
}

export default verifyToken;
