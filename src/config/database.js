import { MongoClient } from 'mongodb';

let client = null;
let database = null;
let connected = false;

function resolveDatabaseName(uri) {
  if (process.env.MONGODB_DB_NAME) {
    return process.env.MONGODB_DB_NAME;
  }

  try {
    const parsed = new URL(uri);
    const dbFromPath = parsed.pathname.replace(/^\//, '').trim();
    if (dbFromPath) return dbFromPath;
  } catch {
  }

  return 'macro_terminal';
}

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('[MongoDB] A variável MONGODB_URI não foi definida no arquivo .env.');
    connected = false;
    return false;
  }

  try {
    client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    await client.connect();
    const dbName = resolveDatabaseName(uri);
    database = client.db(dbName);
    await database.command({ ping: 1 });
    connected = true;

    console.log(`[MongoDB] Conectado com sucesso ao banco: ${database.databaseName}`);
    return true;
  } catch (error) {
    connected = false;
    database = null;
    if (client) {
      await client.close().catch(() => {});
      client = null;
    }
    console.error('[MongoDB] Falha ao conectar:', error.message);
    console.warn(
      '[MongoDB] Verifique se o serviço do MongoDB está rodando ou configure MONGODB_URI no arquivo .env.'
    );
    return false;
  }
}

export function isDatabaseConnected() {
  return connected && database !== null;
}

export function getDb() {
  if (!isDatabaseConnected()) {
    throw new Error('Banco de dados MongoDB não conectado.');
  }
  return database;
}

export function getCollection(collectionName) {
  return getDb().collection(collectionName);
}

export async function closeDatabase() {
  connected = false;
  database = null;
  if (client) {
    await client.close();
    client = null;
  }
}
