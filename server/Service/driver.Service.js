const prisma = require("../db/prismaClient");


async function createDriver(data) {
  const { fullName, status } = data;

  if (!fullName) throw new Error("fullName is required");

  return prisma.driver.create({
    data: {
      fullName,
      status: status || "AVAILABLE",
    },
    select: { id: true, fullName: true, status: true },
  });
}


async function getAllDrivers() {
  return prisma.driver.findMany({
    orderBy: { id: "asc" },
    select: { id: true, fullName: true, status: true },
  });
}


async function getAvailableDrivers() {
  return prisma.driver.findMany({
    where: { status: "AVAILABLE" },
    orderBy: { fullName: "asc" },
    select: { id: true, fullName: true },
  });
}

module.exports = {
  createDriver,
  getAllDrivers,
  getAvailableDrivers,
};
