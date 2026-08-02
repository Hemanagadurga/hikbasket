const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Admin = require("./models/Admin");

async function checkAdminPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const admin = await Admin.findOne({
      email: "admin@hikbasket.com",
    });

    if (!admin) {
      console.log("Admin not found.");
      return;
    }

    const passwordToTest = "Durga@12345";

    const matches = await bcrypt.compare(
      passwordToTest,
      admin.password
    );

    console.log("Password matches:", matches);
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.connection.close();
  }
}

checkAdminPassword();