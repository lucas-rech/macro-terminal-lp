import { getCollection } from '../config/database.js';

export const CONTATOS_COLLECTION = 'contatos';

export function createContatoDocument({
  nome,
  email,
  telefone = '',
  assunto,
  mensagem,
}) {
  const agora = new Date();
  return {
    nome: nome.trim(),
    email: email.trim().toLowerCase(),
    telefone: telefone.trim(),
    assunto: assunto.trim(),
    mensagem: mensagem.trim(),
    criadoEm: agora,
    atualizadoEm: agora,
  };
}

export async function findContatos(limit = 100) {
  const collection = getCollection(CONTATOS_COLLECTION);
  return collection.find({}).sort({ criadoEm: -1 }).limit(limit).toArray();
}

export async function insertContato(documento) {
  const collection = getCollection(CONTATOS_COLLECTION);
  const result = await collection.insertOne(documento);
  return { _id: result.insertedId, ...documento };
}
