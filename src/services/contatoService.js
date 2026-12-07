import { isDatabaseConnected } from '../config/database.js';
import {
  createContatoDocument,
  findContatos,
  insertContato,
} from '../models/Contato.js';

export const MAX_EMAIL_LENGTH = 254;
const MAX_RAW_EMAIL_INPUT = 320;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function createServiceError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export function validarEmailSeguro(rawEmail) {
  if (typeof rawEmail !== 'string') {
    return { valido: false, email: '', erro: 'O e-mail é obrigatório.' };
  }

  // Bloqueia payloads excessivamente longos antes mesmo de trim/regex (proteção anti-ReDoS)
  if (rawEmail.length > MAX_RAW_EMAIL_INPUT) {
    return {
      valido: false,
      email: '',
      erro: `O e-mail deve ter no máximo ${MAX_EMAIL_LENGTH} caracteres.`,
    };
  }

  const email = rawEmail.trim().toLowerCase();

  if (!email) {
    return { valido: false, email: '', erro: 'O e-mail é obrigatório.' };
  }

  if (email.length > MAX_EMAIL_LENGTH) {
    return {
      valido: false,
      email: '',
      erro: `O e-mail deve ter no máximo ${MAX_EMAIL_LENGTH} caracteres.`,
    };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { valido: false, email: '', erro: 'Informe um endereço de e-mail válido.' };
  }

  return { valido: true, email, erro: '' };
}

export function validarDadosContato(dados = {}) {
  const erros = [];

  const nome = typeof dados.nome === 'string' ? dados.nome.trim() : '';
  const emailCheck = validarEmailSeguro(dados.email);
  const telefone = typeof dados.telefone === 'string' ? dados.telefone.trim() : '';
  const assunto = typeof dados.assunto === 'string' ? dados.assunto.trim() : '';
  const mensagem = typeof dados.mensagem === 'string' ? dados.mensagem.trim() : '';

  if (nome.length < 2) erros.push('O nome deve ter pelo menos 2 caracteres.');
  if (nome.length > 120) erros.push('O nome deve ter no máximo 120 caracteres.');
  if (!emailCheck.valido) erros.push(emailCheck.erro);
  if (telefone.length > 30) erros.push('O telefone deve ter no máximo 30 caracteres.');
  if (!assunto) erros.push('Selecione um assunto.');
  if (assunto.length > 120) erros.push('O assunto deve ter no máximo 120 caracteres.');
  if (mensagem.length < 5) erros.push('A mensagem deve ter pelo menos 5 caracteres.');
  if (mensagem.length > 2000) erros.push('A mensagem deve ter no máximo 2000 caracteres.');

  return {
    valido: erros.length === 0,
    erros,
    dadosLimpos: { nome, email: emailCheck.email, telefone, assunto, mensagem },
  };
}

export async function listarContatosService(limit = 100) {
  if (!isDatabaseConnected()) {
    throw createServiceError(503, 'Banco de dados MongoDB não conectado.');
  }

  const contatos = await findContatos(limit);
  return {
    total: contatos.length,
    data: contatos,
  };
}

export async function criarContatoService(dados) {
  if (!isDatabaseConnected()) {
    throw createServiceError(
      503,
      'Banco de dados MongoDB não conectado. Configure MONGODB_URI no .env e tente novamente.'
    );
  }

  const validacao = validarDadosContato(dados);
  if (!validacao.valido) {
    throw createServiceError(400, validacao.erros.join(' '));
  }

  const documento = createContatoDocument(validacao.dadosLimpos);
  const salvo = await insertContato(documento);

  return {
    id: salvo._id,
    nome: salvo.nome,
    email: salvo.email,
    assunto: salvo.assunto,
    criadoEm: salvo.criadoEm,
  };
}
