import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closeDatabase, connectDatabase } from './src/config/database.js';
import { popularAvaliacoesIniciaisService } from './src/services/avaliacaoService.js';
import { popularPrecoInicialService } from './src/services/precoService.js';

export function getAvaliacoesIniciais() {
  return [
    {
      nome: 'Rafael Mendonça',
      cargo: 'Trader de Opções e Futuros (SPX / NQ)',
      nota: 5,
      comentario:
        'O mapa de Gamma Flip e Vanna mudou completamente minha leitura de abertura em Nova York. Antes eu operava no escuro; hoje consigo enxergar exatamente onde os dealers precisam fazer hedge.',
      avatarUrl: '',
    },
    {
      nome: 'Camila Vasconcelos',
      cargo: 'Gestora Quantitativa Independente',
      nota: 5,
      comentario:
        'Ter GARCH Volatility, fluxo institucional de opções e o AI Analyst no mesmo terminal economiza horas de preparação no premarket. O nível de precisão das zonas de liquidez é impressionante.',
      avatarUrl: '',
    },
    {
      nome: 'Henrique Tavares',
      cargo: 'Day Trader Profissional',
      nota: 5,
      comentario:
        'A combinação do Heatmap dinâmico com o monitor de VIX e Yields me evitou vários stops em dias de notícia. A sala de premarket e o grupo VIP entregam muito mais valor do que o preço do plano.',
      avatarUrl: '',
    },
  ];
}

export function getPrecoInicial() {
  return {
    oldPrice: '1.072',
    newPrice: '497',
    ativo: true,
  };
}

export async function seedInitialAvaliacoes() {
  const { inseridas } = await popularAvaliacoesIniciaisService(getAvaliacoesIniciais());
  if (inseridas > 0) {
    console.log(`[Seed] ${inseridas} avaliações iniciais inseridas no MongoDB.`);
  }
}

export async function seedInitialPreco() {
  const { inserido } = await popularPrecoInicialService(getPrecoInicial());
  if (inserido) {
    console.log('[Seed] Preço promocional inicial inserido na coleção "precos".');
  }
}

export async function runSeedScript() {
  const connected = await connectDatabase();
  if (!connected) {
    process.exit(1);
  }

  try {
    const { inseridas, existentes } = await popularAvaliacoesIniciaisService(
      getAvaliacoesIniciais()
    );
    if (existentes > 0) {
      console.log(
        `[Seed] A coleção "avaliacoes" já possui ${existentes} registro(s). Nenhuma duplicata inserida.`
      );
    } else {
      console.log(`[Seed] ${inseridas} avaliações inseridas com sucesso!`);
    }

    const precoResult = await popularPrecoInicialService(getPrecoInicial());
    if (precoResult.existentes > 0) {
      console.log(
        `[Seed] A coleção "precos" já possui ${precoResult.existentes} registro(s). Nenhuma duplicata inserida.`
      );
    } else {
      console.log('[Seed] Preço inicial inserido com sucesso na coleção "precos"!');
    }
  } catch (err) {
    console.error('[Seed] Erro ao popular dados iniciais:', err.message);
    process.exitCode = 1;
  } finally {
    await closeDatabase();
  }
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  runSeedScript();
}
