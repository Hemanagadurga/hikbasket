const { MongoClient } = require("mongodb");
require("dotenv").config();

async function testMongo() {
  const client = new MongoClient(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 15000,
  });

  try {
    console.log("Testing MongoDB Atlas connection...");

    await client.connect();

    console.log("✅ Connected to MongoDB Atlas!");

    await client.db("admin").command({ ping: 1 });

    console.log("✅ MongoDB ping successful!");
  } catch (error) {
    console.log("\n❌ MongoDB test failed");
    console.log("Name:", error.name);
    console.log("Message:", error.message);

    if (error.cause) {
      console.log("\nCause:");
      console.log(error.cause);
    }
  } finally {
    await client.close().catch(() => {});
  }
}

testMongo();