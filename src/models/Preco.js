import { getCollection } from '../config/database.js';

export const PRECOS_COLLECTION = 'precos';

export function createPrecoDocument({ oldPrice, newPrice, ativo = true }) {
  const agora = new Date();
  return {
    oldPrice: String(oldPrice).trim(),
    newPrice: String(newPrice).trim(),
    ativo: Boolean(ativo),
    criadoEm: agora,
    atualizadoEm: agora,
  };
}

export async function findPrecoAtivo() {
  const collection = getCollection(PRECOS_COLLECTION);
  const ativo = await collection.findOne(
    { ativo: true },
    { sort: { atualizadoEm: -1, criadoEm: -1 } }
  );
  if (ativo) return ativo;

  return collection.findOne({}, { sort: { atualizadoEm: -1, criadoEm: -1 } });
}

export async function upsertPrecoAtivo(documento) {
  const collection = getCollection(PRECOS_COLLECTION);
  const { criadoEm, ...camposAtualizados } = documento;

  const result = await collection.findOneAndUpdate(
    { ativo: true },
    {
      $set: camposAtualizados,
      $setOnInsert: { criadoEm },
    },
    { upsert: true, returnDocument: 'after' }
  );

  return result;
}

export async function countPrecos() {
  const collection = getCollection(PRECOS_COLLECTION);
  return collection.countDocuments();
}

export async function insertPreco(documento) {
  const collection = getCollection(PRECOS_COLLECTION);
  const result = await collection.insertOne(documento);
  return { _id: result.insertedId, ...documento };
}
