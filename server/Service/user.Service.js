const md5=require("md5");   // --->npm i md-5 bach t installer mn npm
const prisma = require("../db/prismaClient");

//sign upp
async function signup(data) {
  const { email, password } = data;

  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("email already exists");
  }

  const user = await prisma.user.create({
    data: {
      email,
      password: md5(password),
    },
  });

  return {
    id: user.id,
    email: user.email,
  };
}
//signin
async function login(data) {
  const { email, password } = data;

  if (!email || !password) {
    throw new Error("Email and password are required");
     return false;
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error("Invalid email ");
     return false;
  }

  const hashedPassword = md5(password);

  if (user.password !== hashedPassword) {
    throw new Error(" \password");
    return false;
  }

  return true;
}





module.exports = {
  signup,
  login,
};