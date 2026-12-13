const jwt = require("jsonwebtoken");

const secretKey = process.env.JWT_SECRET;

if (!secretKey || secretKey.length < 32) {
  throw new Error(
    "JWT_SECRET must be configured and at least 32 characters long.",
  );
}

function generateToken(userid, role, department) {
  const token = jwt.sign({ userid, role, department }, secretKey, {
    expiresIn: "2h",
  });
  return token;
}

function verifyToken(token, callback) {
  jwt.verify(token, secretKey, { algorithms: ["HS256"] }, (err, tokendata) => {
    callback(err, tokendata);
  });
}

module.exports = { generateToken, verifyToken };
