const prisma = require("../db/prismaClient");


async function createDestination(data) {
  const { city, country, basePrice } = data;

  if (!city || !country) throw new Error("city and country are required");

  return prisma.destination.create({
    data: {
      city,
      country,
      basePrice: basePrice ?? 0,
    },
    select: { id: true, city: true, country: true, basePrice: true },
  });
}


async function getAllDestinations() {
  return prisma.destination.findMany({
    orderBy: [{ country: "asc" }, { city: "asc" }],
    select: { id:true ,city: true, basePrice: true },
  });
}

module.exports = {
  createDestination,
  getAllDestinations,
};
