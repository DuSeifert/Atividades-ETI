import { faker } from "@faker-js/faker";
import { createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

function generateUser() {
  return {
    name: faker.internet.username(),
    company: faker.company.name(),
    dateBirth: faker.date.past(),
    password: faker.internet.username() + faker.company.name(),
    createAt: faker.date.past({
      years: 10,
      refDate: new Date(),
    }),
    updatedAt: faker.date.past({
      years: 9,
      refDate: new Date(),
    }),
    lastPasswordUpdatedAt: faker.date.past({
      years: 8,
      refDate: new Date(),
    }),
  };
}
//console.log(generateUser());

async function* ndjsonLines(userNumber) {
  for (let i = 0; i < userNumber; i++) {
    const user = generateUser();
    yield `${JSON.stringify(user)}\n`;
  }
}

async function seedUsersToNdjson(outputPath = "users-streams.ndjson") {
  await pipeline(
    Readable.from(ndjsonLines(1_000_000), { encoding: "utf8" }),
    createWriteStream(outputPath, { encoding: "utf8" }),
  );
}

seedUsersToNdjson();
