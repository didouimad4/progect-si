//dok ana ndirha ;)



const prisma = require("../db/prismaClient");


async function createPricing(data) {
  const { destinationId, typeService, weightRate } = data;

  if (!destinationId || !typeService) {
    throw new Error("destinationId and typeService are required");
  }


  const allowed = ["STANDARD", "EXPRESS"];
  if (!allowed.includes(typeService)) {
    throw new Error("Invalid typeService");
  }

  return prisma.pricing.create({
    data: {
      destinationId: Number(destinationId),
      typeService,
      weightRate: weightRate ?? 0,
    },
    select: {
      id: true,
      typeService: true,
      weightRate: true,
      destination: { select: { id: true, city: true, country: true, basePrice: true } },
    },
  });
}

async function getAllPricing() {
  return prisma.pricing.findMany({
    orderBy: { id: "desc" },
    select: {
      id: true,
      typeService: true,
      weightRate: true,
      destination: { select: { id: true, city: true, country: true, basePrice: true } },
    },
  });
}

// GET pricing for expedition calculation (destination + typeService)
async function getPricingFor(destinationId, typeService) {
  return prisma.pricing.findFirst({
    where: {
      destinationId: Number(destinationId),
      typeService,
    },
    include: { destination: true },
  });
}

// UPDATE weightRate
async function updatePricingRate(id, weightRate) {
  return prisma.pricing.update({
    where: { id: Number(id) },
    data: { weightRate: Number(weightRate) },
    select: { id: true, typeService: true, weightRate: true },
  });
}

// DELETE pricing
async function deletePricing(id) {
  return prisma.pricing.delete({
    where: { id: Number(id) },
    select: { id: true },
  });
}

module.exports = {
  createPricing,
  getAllPricing,
  getPricingFor,
  updatePricingRate,
  deletePricing,
};

