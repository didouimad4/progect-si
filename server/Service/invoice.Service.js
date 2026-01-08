const prisma = require("../db/prismaClient");


async function createInvoice(data) {
  const { expeditionid } = data;

  if (!expeditionid) throw new Error("expeditionid is required");

  const expedition = await prisma.expedition.findUnique({
    where: { id: Number(expeditionid) },
    select: { id: true, amountHT: true, clientId: true },
  });

  if (!expedition) throw new Error("Expedition not found");

  const totalHT = expedition.amountHT;
  const rate = 0.19;
  const totalTTC = totalHT * (1 + rate);

  return prisma.invoice.create({
    data: {
      clientId: expedition.clientId,      // ✅ from expedition
      expeditionid: expedition.id,        // ✅
      totalHT,
      vatRate: rate,
      totalTTC,
      status: "OPEN",
    },
    select: { id: true, status: true, totalTTC: true },
  });
}





async function getInvoiceById(id) {
  return prisma.invoice.findUnique({
    where: { id: Number(id) },
    select: {
      id: true,
      date: true,
      status: true,
      totalHT: true,
      vatRate: true,
      totalTTC: true,
      client: { select: { name: true, email: true } },
      expedition: {
        select: {
          id: true,
          createdAt: true,
          weight: true,
          amountHT: true,
          typeService: true,
          destination: { select: { city: true, country: true } },
          Driver: { select: { fullName: true } },
        },
      },
    },
  });
}


async function payInvoice(id) {
  return prisma.invoice.update({
    where: { id: Number(id) },
    data: {
      status: "PAID",
    },
    select: {
      id: true,
      status: true,
    },
  });
}


module.exports = {
  createInvoice,
  getInvoiceById,
  payInvoice,
};



