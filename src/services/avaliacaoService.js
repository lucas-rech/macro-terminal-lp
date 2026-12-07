import { isDatabaseConnected } from '../config/database.js';
import {
  countAvaliacoes,
  createAvaliacaoDocument,
  findAvaliacoes,
  insertAvaliacao,
  insertManyAvaliacoes,
} from '../models/Avaliacao.js';

function createServiceError(statusCode, message, details = '') {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (details) err.details = details;
  return err;
}

export function validarDadosAvaliacao(dados = {}) {
  const erros = [];

  const nome = typeof dados.nome === 'string' ? dados.nome.trim() : '';
  const cargo = typeof dados.cargo === 'string' ? dados.cargo.trim() : '';
  const nota = Number(dados.nota);
  const comentario = typeof dados.comentario === 'string' ? dados.comentario.trim() : '';
  const avatarUrl = typeof dados.avatarUrl === 'string' ? dados.avatarUrl.trim() : '';

  if (nome.length < 2) erros.push('O nome do avaliador deve ter pelo menos 2 caracteres.');
  if (nome.length > 100) erros.push('O nome do avaliador deve ter no máximo 100 caracteres.');
  if (cargo.length > 100) erros.push('O cargo deve ter no máximo 100 caracteres.');
  if (!Number.isFinite(nota) || nota < 1 || nota > 5) {
    erros.push('A nota deve ser um número entre 1 e 5.');
  }
  if (comentario.length < 10) erros.push('O comentário deve ter pelo menos 10 caracteres.');
  if (comentario.length > 600) erros.push('O comentário deve ter no máximo 600 caracteres.');

  return {
    valido: erros.length === 0,
    erros,
    dadosLimpos: { nome, cargo, nota, comentario, avatarUrl },
  };
}

export async function listarAvaliacoesService(rawLimit) {
  if (!isDatabaseConnected()) {
    throw createServiceError(
      503,
      'Banco de dados MongoDB não conectado.',
      'Inicie o MongoDB ou configure MONGODB_URI no arquivo .env para carregar as avaliações.'
    );
  }

  const limit = Math.min(Math.max(parseInt(rawLimit, 10) || 12, 1), 50);
  const avaliacoes = await findAvaliacoes(limit);

  return {
    total: avaliacoes.length,
    data: avaliacoes,
  };
}

export async function criarAvaliacaoService(dados) {
  if (!isDatabaseConnected()) {
    throw createServiceError(
      503,
      'Banco de dados MongoDB não conectado. Não foi possível salvar a avaliação.'
    );
  }

  const validacao = validarDadosAvaliacao(dados);
  if (!validacao.valido) {
    throw createServiceError(400, validacao.erros.join(' '));
  }

  const documento = createAvaliacaoDocument({
    ...validacao.dadosLimpos,
    ip: typeof dados.ip === 'string' ? dados.ip : '',
  });
  const salva = await insertAvaliacao(documento);
  const { ip: _omittedIp, ...avaliacaoPublica } = salva;
  return avaliacaoPublica;
}

export async function popularAvaliacoesIniciaisService(lista) {
  const existentes = await countAvaliacoes();
  if (existentes > 0) {
    return { inseridas: 0, existentes };
  }

  const documentos = lista.map((item) => createAvaliacaoDocument(item));
  await insertManyAvaliacoes(documentos);
  return { inseridas: documentos.length, existentes: 0 };
}
