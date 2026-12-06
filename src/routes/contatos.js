import { Router } from 'express';
import {
  criarContatoService,
  listarContatosService,
} from '../services/contatoService.js';

export async function listarContatos(req, res) {
  try {
    const resultado = await listarContatosService(100);
    return res.json(resultado);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        error: error.message,
      });
    }

    console.error('[GET /api/contatos] Erro:', error.message);
    return res.status(500).json({
      error: 'Erro ao consultar contatos.',
    });
  }
}

export async function criarContato(req, res) {
  try {
    const novoContato = await criarContatoService(req.body);
    return res.status(201).json({
      message: 'Mensagem enviada com sucesso! Nossa equipe entrará em contato em breve.',
      data: novoContato,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        error: error.message,
      });
    }

    console.error('[POST /api/contatos] Erro:', error.message);
    return res.status(500).json({
      error: 'Erro interno ao salvar sua mensagem. Tente novamente.',
    });
  }
}

export function createContatosRouter() {
  const router = Router();
  router.get('/', listarContatos);
  router.post('/', criarContato);
  return router;
}
