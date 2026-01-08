const prisma = require("../db/prismaClient");


async function createComplaint(data) {
  if (!data.clientId || !data.subject) throw new Error("Missing data");
  
  return prisma.complaint.create({
    data: {
      clientId: data.clientId,
      subject: data.subject,
      date: data.date ,
    },
  });
}

async function getAllComplaints() {
  return prisma.complaint.findMany({
    orderBy : {date: "desc"},
    select:{
        id: true,
        subject: true,
        client: {
            select: {
                id: true,
                email: true,
            },
        },
    },
  });
}


async function deleteComplaint(id) {
  return prisma.complaint.delete({ where: { id } });
}




module.exports = {
  createComplaint,
  getAllComplaints,
 
  deleteComplaint,
};
