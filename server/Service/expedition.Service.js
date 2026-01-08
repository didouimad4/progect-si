const prisma = require("../db/prismaClient");
const { createInvoice } = require("./invoice.service");

async function createExpedition(data) {
  if (!data.clientId || !data.destinationId || !data.driverid || !data.typeService || !data.weight) {
    throw new Error("Missing required expedition data");
  }

  const pricing = await prisma.pricing.findFirst({
    where: {
      destinationId: Number(data.destinationId),
      typeService: data.typeService, // "STANDARD" or "EXPRESS"
    },
    include: {
      destination: true,
    },
  });

  if (!pricing) {
    throw new Error("Pricing not found for this destination and service type");
  }

  const amountHT = pricing.destination.basePrice + Number(data.weight) * pricing.weightRate;

  const expedition = await prisma.expedition.create({
    data: {
      clientId: Number(data.clientId),
      destinationId: Number(data.destinationId),
      driverid: Number(data.driverid),
      typeService: data.typeService,
      weight: Number(data.weight),
      amountHT,
      status: "CREATED",
    },
    select: { id: true },
  });

  return expedition.id;
}

async function getAllExpeditions() {
  return prisma.expedition.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      weight: true,
      amountHT: true,
      typeService: true,
      createdAt: true,
      destination: { select: {  city: true } },
      client: { select: { id: true, name: true } },
      Driver: { select: { id: true, fullName: true } },
    },
  });
}

async function getExpeditionStatus(id) {
  return prisma.expedition.findUnique({
    where: { id: Number(id) },
    select: { id: true, status: true },
  });
}

async function setSortingCenter(id) {
  return prisma.expedition.update({
    where: { id: Number(id) },
    data: { status: "SORTING_CENTER" },
    select: { id: true, status: true },
  });
}

async function setOutForDelivery(id) {
  return prisma.expedition.update({
    where: { id: Number(id) },
    data: { status: "OUT_FOR_DELIVERY" },
    select: { id: true, status: true },
  });
}

async function setDelivered(id) {
  return prisma.expedition.update({
    where: { id: Number(id) },
    data: { status: "DELIVERED" },
    select: { id: true, status: true },
  });
}

async function setFailed(id) {
  return prisma.expedition.update({
    where: { id: Number(id) },
    data: { status: "FAILED" },
    select: { id: true, status: true },
  });
}
async function deleteExpedition(id) {
  if (!id) throw new Error("Id is required");

  return prisma.expedition.delete({
    where: { id: Number(id) },
    select: { id: true },
  });
}


module.exports = {
  createExpedition,
  getAllExpeditions,
  getExpeditionStatus,
  setSortingCenter,
  setOutForDelivery,
  setDelivered,
  setFailed,
  deleteExpedition,
};
