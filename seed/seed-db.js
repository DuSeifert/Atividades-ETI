import User from "../db/user.model.js";
import { closeDB, connectDB } from "../db/connection.js";
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

async function insertUsersFromFile(filePath, batchSize = 1000) {
  const stream = createReadStream(filePath, { encoding: "utf8" });
  const rl = createInterface({ input: stream, crlfDelay: Infinity });

  let batch = [];
  try {
    for await (const line of rl) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      const userParsedJSON = JSON.parse(trimmed);
      userParsedJSON.name = userParsedJSON.name.toUpperCase();

      batch.push(userParsedJSON);
      if (batch.length >= batchSize) {
        try {
          await User.bulkCreate(batch);
        } catch (error) {
          console.error("error ao inserir lote 1", error);
        }
        batch = [];
      }
    }

    if (batch.length > 0) {
      await User.bulkCreate(batch);
    }
  } catch (error) {
    console.error("Erro ao inserir lote de dados", error);
  } finally {
    rl.close();
  }
}

(async () => {
  await connectDB();
  console.time("db-insert");
  await insertUsersFromFile("users-streams.ndjson", 1000);
  console.timeEnd("db-insert");
  await closeDB();
})();
