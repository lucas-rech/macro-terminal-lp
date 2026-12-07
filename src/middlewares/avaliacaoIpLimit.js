import { isDatabaseConnected } from '../config/database.js';
import { findAvaliacaoByIp } from '../models/Avaliacao.js';

const ipsEmProcessamento = new Set();

export function extrairIpCliente(req) {
  const rawIp = req.ip || req.socket?.remoteAddress || '';
  if (!rawIp) return 'unknown';

  // Normaliza IPv4 mapeado em IPv6 (ex.: ::ffff:127.0.0.1 -> 127.0.0.1)
  return rawIp.startsWith('::ffff:') ? rawIp.slice(7) : rawIp;
}

export async function limitarAvaliacaoPorIp(req, res, next) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      error: 'Banco de dados MongoDB não conectado. Não foi possível salvar a avaliação.',
    });
  }

  const ip = extrairIpCliente(req);

  if (ipsEmProcessamento.has(ip)) {
    return res.status(429).json({
      error: 'Já existe uma avaliação em processamento para este endereço IP.',
    });
  }

  ipsEmProcessamento.add(ip);
  res.on('finish', () => {
    ipsEmProcessamento.delete(ip);
  });
  res.on('close', () => {
    ipsEmProcessamento.delete(ip);
  });

  try {
    const avaliacaoExistente = await findAvaliacaoByIp(ip);
    if (avaliacaoExistente) {
      return res.status(429).json({
        error: 'Você já enviou uma avaliação. É permitida apenas uma avaliação por IP.',
      });
    }

    req.clientIp = ip;
    return next();
  } catch (error) {
    console.error('[Middleware limitarAvaliacaoPorIp] Erro:', error.message);
    return res.status(500).json({
      error: 'Erro ao validar limite de avaliações por IP.',
    });
  }
}
