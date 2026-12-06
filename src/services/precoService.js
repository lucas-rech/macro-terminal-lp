import { isDatabaseConnected } from '../config/database.js';
import {
  countPrecos,
  createPrecoDocument,
  findPrecoAtivo,
  insertPreco,
  upsertPrecoAtivo,
} from '../models/Preco.js';

function createServiceError(statusCode, message, details = '') {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (details) err.details = details;
  return err;
}

export function validarDadosPreco(dados = {}) {
  const erros = [];

  const oldPrice = dados.oldPrice !== undefined && dados.oldPrice !== null
    ? String(dados.oldPrice).trim()
    : '';
  const newPrice = dados.newPrice !== undefined && dados.newPrice !== null
    ? String(dados.newPrice).trim()
    : '';

  if (!oldPrice) erros.push('O preço antigo (oldPrice) é obrigatório.');
  if (oldPrice.length > 30) erros.push('O preço antigo deve ter no máximo 30 caracteres.');
  if (!newPrice) erros.push('O preço promocional (newPrice) é obrigatório.');
  if (newPrice.length > 30) erros.push('O preço promocional deve ter no máximo 30 caracteres.');

  return {
    valido: erros.length === 0,
    erros,
    dadosLimpos: { oldPrice, newPrice, ativo: true },
  };
}

export async function buscarPrecoAtivoService() {
  if (!isDatabaseConnected()) {
    throw createServiceError(
      503,
      'Banco de dados MongoDB não conectado.',
      'Inicie o MongoDB ou configure MONGODB_URI no arquivo .env para carregar os preços.'
    );
  }

  const preco = await findPrecoAtivo();
  if (!preco) {
    throw createServiceError(404, 'Nenhum preço cadastrado na coleção "precos".');
  }

  return {
    data: {
      oldPrice: preco.oldPrice,
      newPrice: preco.newPrice,
      atualizadoEm: preco.atualizadoEm || preco.criadoEm,
    },
  };
}

export async function atualizarPrecoService(dados) {
  if (!isDatabaseConnected()) {
    throw createServiceError(
      503,
      'Banco de dados MongoDB não conectado. Não foi possível atualizar os preços.'
    );
  }

  const validacao = validarDadosPreco(dados);
  if (!validacao.valido) {
    throw createServiceError(400, validacao.erros.join(' '));
  }

  const documento = createPrecoDocument(validacao.dadosLimpos);
  const atualizado = await upsertPrecoAtivo(documento);

  return {
    oldPrice: atualizado.oldPrice,
    newPrice: atualizado.newPrice,
    atualizadoEm: atualizado.atualizadoEm,
  };
}

export async function popularPrecoInicialService(precoInicial) {
  const existentes = await countPrecos();
  if (existentes > 0) {
    return { inserido: false, existentes };
  }

  const documento = createPrecoDocument(precoInicial);
  await insertPreco(documento);
  return { inserido: true, existentes: 0 };
}
