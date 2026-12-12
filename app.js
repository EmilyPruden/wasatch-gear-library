require("dotenv").config();
require("reflect-metadata");
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

const postgres = require("./app-data-source")

const { getRepository, IsNull, LessThan } = require("typeorm");

const GearEntity = require("./entities/Gear.entities");
const MemberEntity = require("./entities/Member.entities");
const CheckoutEntity = require("./entities/Checkout.entities");

const gearRepo = postgres.manager.getRepository(GearEntity);
const memberRepo = postgres.manager.getRepository(MemberEntity);
const checkoutRepo = postgres.manager.getRepository(CheckoutEntity);    

const gearRoutes = require("./routes/Gear");

app.set("view engine", "ejs")
app.set("views", "./views")

app.use(express.static("public"));

// Basic GET request at the root path
app.get('/', async (req, res) => {
    const today = new Date().toLocaleDateString('en-CA');
    
    const gearCount = await gearRepo.count();
    const memberCount = await memberRepo.count();
    const checkedOut = await checkoutRepo.find({
        where: { returnedOn: IsNull() },
        relations: { gear: true, member: true },
        order: { dueOn: "ASC" }
    });

    const overdueCount = await checkoutRepo.count({
        where: { returnedOn: IsNull(), dueOn: LessThan(today) }
    });

    res.render("index", { 
        title: "Dashboard", 
        gearCount, 
        memberCount, 
        checkedOutCount: checkedOut.length,
        overdueCount,
        notReturned,
        today
    });
});

app.use('/gear', gearRoutes);

// Initializing postgres before starting the app on port 3000
postgres.initialize().then(()=>{
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
})