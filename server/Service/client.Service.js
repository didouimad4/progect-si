const prisma = require("../db/prismaClient");
//arwa7 hna
//ahhhh ok good
async function createClient(data){
    const {name,email,phone}=data;
    if(!name ||!email ||!phone){
        throw new Error("client information are not complete!!");
    }
    const client= await prisma.client.create({
        data: {name, email, phone}
    });
    return client;
}


async function getAllClients(){
    return prisma.client.findMany();
}


async function getClient(id){
    return prisma.client.findUnique({where:{id}});
}


async function updateClient(id,data){
    return prisma.client.update({
        where:{id},
        data
    });
}

async function deleteClient(id){
    return prisma.client.delete({
        where:{id}
    });
}

module.exports = {
  createClient,
  getAllClients,
  getClient,
  updateClient,
  deleteClient,
};