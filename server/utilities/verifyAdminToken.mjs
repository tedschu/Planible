import jwt from "jsonwebtoken";

const verifyAdminToken = (req, res, next) => {
  const token = req.cookies.adminAuthToken; // Different cookie name

  if (!token) {
    return res
      .status(401)
      .json({ message: "Access denied. No admin token provided." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Verify this is an admin token
    if (decoded.data.type !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Admin privileges required." });
    }

    req.user = decoded.data; // Contains id, email, role, type
    next();
  } catch (error) {
    return res.status(400).json({ message: "Invalid admin token." });
  }
};

export default verifyAdminToken;
