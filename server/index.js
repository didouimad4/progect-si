const express = require("express");
const cors = require("cors");
const app = express();


app.use(cors());
app.use(express.json());



app.get("/hello",(req,res) =>{
    res.send("server seems to run");
});

app.use("/api/clients", require("./routes/client.route"));
app.use("/api/destinations", require("./routes/destination.route"));
app.use("/api/pricing", require("./routes/pricing.route"));
app.use("/api/drivers", require("./routes/driver.route"));
app.use("/api/expeditions", require("./routes/expedition.route"));
app.use("/api/invoices", require("./routes/invoice.route"));
app.use("/api/complaints", require("./routes/complaints.route"));
app.use("/api/users", require("./routes/user.route"));



app.listen(5000,()=>{
    console.log("server running on port 5000");
});

