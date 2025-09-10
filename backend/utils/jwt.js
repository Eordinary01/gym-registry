const jwt = require('jsonwebtoken');

const generateToken = (payload) => {
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
  // console.log("🔑 Generated JWT:", token); // Debug log
  return token;
};

const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // console.log("✅ Verified JWT Payload:", decoded); // Debug log
    return decoded;
  } catch (error) {
    console.error("❌ JWT Verification Failed:", error.message);
    throw error;
  }
};

module.exports = {
  generateToken,
  verifyToken
};
