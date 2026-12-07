import { Router } from 'express';
import { limitarAvaliacaoPorIp } from '../middlewares/avaliacaoIpLimit.js';
import {
  criarAvaliacaoService,
  listarAvaliacoesService,
} from '../services/avaliacaoService.js';

export async function listarAvaliacoes(req, res) {
  try {
    const resultado = await listarAvaliacoesService(req.query.limit);
    return res.json(resultado);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        error: error.message,
        ...(error.details ? { details: error.details } : {}),
      });
    }

    console.error('[GET /api/avaliacoes] Erro:', error.message);
    return res.status(500).json({
      error: 'Erro ao buscar avaliações no banco de dados.',
    });
  }
}

export async function criarAvaliacao(req, res) {
  try {
    const novaAvaliacao = await criarAvaliacaoService({
      ...req.body,
      ip: req.clientIp,
    });
    return res.status(201).json({
      message: 'Avaliação publicada com sucesso!',
      data: novaAvaliacao,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        error: error.message,
      });
    }

    console.error('[POST /api/avaliacoes] Erro:', error.message);
    return res.status(500).json({
      error: 'Erro interno ao salvar avaliação.',
    });
  }
}

export function createAvaliacoesRouter() {
  const router = Router();
  router.get('/', listarAvaliacoes);
  router.post('/', limitarAvaliacaoPorIp, criarAvaliacao);
  return router;
}
