import { MongoClient } from "mongodb";
import { E2E_DATABASE_NAME, E2E_DATABASE_URI } from "./constants";

export async function clearDatabase() {
  const client = new MongoClient(E2E_DATABASE_URI);
  await client.connect();
  try {
    await client.db(E2E_DATABASE_NAME).dropDatabase();
  } finally {
    await client.close();
  }
}
