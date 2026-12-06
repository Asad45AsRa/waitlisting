const { MongoClient } = require("mongodb");

const URI = "mongodb+srv://prepay:prepy12345@cluster0.ehhbc4q.mongodb.net/?retryWrites=true&w=majority";
const DB = "perpeye"; // jo MONGODB_DB ho, warna yehi default hai

(async () => {
  const client = await MongoClient.connect(URI);
  await client.db(DB).dropDatabase();
  console.log("DB clear ho gaya");
  await client.close();
})();