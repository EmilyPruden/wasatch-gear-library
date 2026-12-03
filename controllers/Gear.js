// controllers/Gear.js
const postgres = require("../app-data-source");
const GearTable = require("../entities/Gear.entities");
const CheckoutTable = require("../entities/Checkout.entities");

const gearRepo = postgres.manager.getRepository(GearTable);
const checkoutRepo = postgres.manager.getRepository(CheckoutTable);

const index = async (req, res) => {
    const selectedCategory = req.query.category;

    // the filtered, name-sorted list for the table
    const gearList = await gearRepo.find({
        where: selectedCategory ? { category: selectedCategory } : {},
        order: { name: "ASC" }
    });

    // the category buttons come from ALL gear, not the filtered list,
    // otherwise filtering would make the other buttons disappear
    const allGear = await gearRepo.find();
    const categories = [...new Set(allGear.map(g => g.category))].sort();

    // gear ids that have an open checkout
    const checkedOut = await checkoutRepo.find({
        where: { returnedOn: IsNull() },
        relations: { gear: true }
    });
    const checkedOutIds = checkedOut.map(c => c.gear.id);

    res.render("Gear/index", { title: "Gear Catalog", gearList, categories, selectedCategory, checkedOutIds });
};

const show = async (req, res) => {
    const id = req.params.id;
    const checkouts = await checkoutRepo.find({
        where: { gear: { id: Number(id) } },
        relations: { gear: true, member: true },
        order: { checkedOutOn: "DESC" }
    });
    // check id is a number, find gear, find its checkouts, render Gear/show
};

const gearForm = async (req, res) => {
    res.render("Gear/form", { title: "Add Gear" });
}

module.exports = { index, show, gearForm };