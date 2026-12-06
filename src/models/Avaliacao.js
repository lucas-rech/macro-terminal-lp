import { getCollection } from '../config/database.js';

export const AVALIACOES_COLLECTION = 'avaliacoes';

export function createAvaliacaoDocument({
  nome,
  cargo = 'Trader Independente',
  nota = 5,
  comentario,
  avatarUrl = '',
}) {
  const agora = new Date();
  return {
    nome: nome.trim(),
    cargo: cargo.trim() || 'Trader Independente',
    nota: Math.round(Number(nota)),
    comentario: comentario.trim(),
    avatarUrl: avatarUrl.trim(),
    criadoEm: agora,
    atualizadoEm: agora,
  };
}

export async function findAvaliacoes(limit = 12) {
  const collection = getCollection(AVALIACOES_COLLECTION);
  return collection.find({}).sort({ criadoEm: -1 }).limit(limit).toArray();
}

export async function insertAvaliacao(documento) {
  const collection = getCollection(AVALIACOES_COLLECTION);
  const result = await collection.insertOne(documento);
  return { _id: result.insertedId, ...documento };
}

export async function countAvaliacoes() {
  const collection = getCollection(AVALIACOES_COLLECTION);
  return collection.countDocuments();
}

export async function insertManyAvaliacoes(documentos) {
  const collection = getCollection(AVALIACOES_COLLECTION);
  return collection.insertMany(documentos);
}
