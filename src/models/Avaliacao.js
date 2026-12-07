import { getCollection } from '../config/database.js';

export const AVALIACOES_COLLECTION = 'avaliacoes';

export function createAvaliacaoDocument({
  nome,
  cargo = 'Trader Independente',
  nota = 5,
  comentario,
  avatarUrl = '',
  ip = '',
}) {
  const agora = new Date();
  const doc = {
    nome: nome.trim(),
    cargo: cargo.trim() || 'Trader Independente',
    nota: Math.round(Number(nota)),
    comentario: comentario.trim(),
    avatarUrl: avatarUrl.trim(),
    criadoEm: agora,
    atualizadoEm: agora,
  };

  if (ip) {
    doc.ip = String(ip).trim();
  }

  return doc;
}

export async function findAvaliacoes(limit = 12) {
  const collection = getCollection(AVALIACOES_COLLECTION);
  return collection
    .find({}, { projection: { ip: 0 } })
    .sort({ criadoEm: -1 })
    .limit(limit)
    .toArray();
}

export async function findAvaliacaoByIp(ip) {
  if (!ip) return null;
  const collection = getCollection(AVALIACOES_COLLECTION);
  return collection.findOne({ ip: String(ip).trim() }, { projection: { _id: 1 } });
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
