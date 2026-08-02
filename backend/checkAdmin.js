const mongoose = require("mongoose");
require("dotenv").config();

const Admin = require("./models/Admin");

async function checkAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log(
      "Connected database:",
      mongoose.connection.name
    );

    const admins = await Admin.find().select(
      "name email"
    );

    console.log("Admin count:", admins.length);
    console.log("Admins:", admins);
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.connection.close();
  }
}

checkAdmin();