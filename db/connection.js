import { Sequelize } from "sequelize";

const sequelize = new Sequelize("postgres", "postgres", "123", {
  host: "localhost",
  port: 5432,
  dialect: "postgres",
  define: {
    schema: "public",
  },
  logging: false,
});

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log("Conexão foi um sucesso");
    await sequelize.sync({ alter: true });
  } catch (error) {
    console.error("erro ao conectar no banco", error);
    process.exit(1);
  }
}

async function closeDB() {
  await sequelize.close();
  console.log("Fechou");
}

async function validateOrCreateTable(sequelize, validatedUser) {
  console.log("Preparando banco de dados");
  await sequelize.authenticate();
  const tableExists = await sequelize.query(
    "SELECT to_regclass(public.validatedUsers);",
  );

  if (!tableExists[0][0].to_regclass) {
    await validatedUser.sync();
    console.log("Tabela Criada");
  } else {
    console.log("Tabela já existe");
  }
}

export { sequelize, connectDB, closeDB, validateOrCreateTable };
