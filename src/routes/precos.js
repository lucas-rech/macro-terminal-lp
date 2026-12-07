import { Router } from 'express';
import { basicAuthPrecos } from '../middlewares/basicAuth.js';
import {
  atualizarPrecoService,
  buscarPrecoAtivoService,
} from '../services/precoService.js';

export async function obterPreco(req, res) {
  try {
    const resultado = await buscarPrecoAtivoService();
    return res.json(resultado);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        error: error.message,
        ...(error.details ? { details: error.details } : {}),
      });
    }

    console.error('[GET /api/precos] Erro:', error.message);
    return res.status(500).json({
      error: 'Erro ao buscar preços no banco de dados.',
    });
  }
}

export async function salvarPreco(req, res) {
  try {
    const precoAtualizado = await atualizarPrecoService(req.body);
    return res.json({
      message: 'Preços atualizados com sucesso!',
      data: precoAtualizado,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        error: error.message,
      });
    }

    console.error('[PUT /api/precos] Erro:', error.message);
    return res.status(500).json({
      error: 'Erro interno ao atualizar preços.',
    });
  }
}

export function createPrecosRouter() {
  const router = Router();
  router.get('/', obterPreco);
  router.put('/', basicAuthPrecos, salvarPreco);
  return router;
}
