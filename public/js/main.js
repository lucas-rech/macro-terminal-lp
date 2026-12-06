import { initCharts } from './charts.js';

// ==================== UTILITÁRIOS ====================
export function getInitials(name) {
  if (!name) return 'MT';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function showAlert(container, type, message) {
  if (!container) return;
  container.className = `alert alert-${type} d-flex align-items-center gap-2 rounded-3 mb-3`;
  container.innerHTML = '';

  const icon = document.createElement('i');
  icon.className =
    type === 'success'
      ? 'bi bi-check-circle-fill fs-5 flex-shrink-0'
      : type === 'warning'
      ? 'bi bi-exclamation-triangle-fill fs-5 flex-shrink-0'
      : 'bi bi-x-circle-fill fs-5 flex-shrink-0';

  const span = document.createElement('span');
  span.textContent = message;

  container.appendChild(icon);
  container.appendChild(span);
}

export function setButtonLoading(button, isLoading) {
  if (!button) return;
  const spinner = button.querySelector('.spinner-border');
  const icon = button.querySelector('.btn-icon');
  button.disabled = isLoading;
  if (spinner) spinner.classList.toggle('d-none', !isLoading);
  if (icon) icon.classList.toggle('d-none', isLoading);
}

export function formatPhoneBR(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

// ==================== AVALIAÇÕES (MONGODB) ====================
export function createAvaliacaoCard(item) {
  const col = document.createElement('div');
  col.className = 'col';

  const card = document.createElement('article');
  card.className = 'testimonial-card h-100';

  const header = document.createElement('div');
  header.className = 'd-flex align-items-center gap-3';

  const avatar = document.createElement('div');
  avatar.className = 'testimonial-avatar';
  if (item.avatarUrl) {
    const img = document.createElement('img');
    img.src = item.avatarUrl;
    img.alt = item.nome || 'Avaliador';
    img.loading = 'lazy';
    avatar.appendChild(img);
  } else {
    avatar.textContent = getInitials(item.nome);
  }

  const meta = document.createElement('div');
  meta.className = 'min-w-0';

  const author = document.createElement('h3');
  author.className = 'testimonial-author mb-1 text-truncate';
  author.textContent = item.nome || 'Trader';

  const stars = document.createElement('div');
  stars.className = 'testimonial-stars mb-1';
  const nota = Math.max(1, Math.min(5, Math.round(Number(item.nota) || 5)));
  stars.setAttribute('aria-label', `Nota ${nota} de 5 estrelas`);
  for (let i = 1; i <= 5; i++) {
    const star = document.createElement('i');
    star.className = i <= nota ? 'bi bi-star-fill' : 'bi bi-star-fill star-empty';
    stars.appendChild(star);
  }

  const role = document.createElement('div');
  role.className = 'testimonial-role text-truncate';
  role.textContent = item.cargo || 'Trader Independente';

  meta.appendChild(author);
  meta.appendChild(stars);
  meta.appendChild(role);

  header.appendChild(avatar);
  header.appendChild(meta);

  const comment = document.createElement('p');
  comment.className = 'testimonial-comment';
  comment.textContent = item.comentario || '';

  card.appendChild(header);
  card.appendChild(comment);
  col.appendChild(card);

  return col;
}

export async function carregarAvaliacoes() {
  const grid = document.getElementById('avaliacoes-grid');
  const statusBox = document.getElementById('avaliacoes-status');
  if (!grid) return;

  try {
    const response = await fetch('/api/avaliacoes');
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.details || payload.error || 'Não foi possível carregar as avaliações.');
    }

    if (statusBox) statusBox.classList.add('d-none');
    grid.innerHTML = '';

    const avaliacoes = Array.isArray(payload.data) ? payload.data : [];

    if (avaliacoes.length === 0) {
      grid.innerHTML = `
        <div class="col-12 col-md-8 text-center">
          <div class="testimonial-card py-4">
            <p class="mb-0 text-secondary">
              Ainda não há avaliações cadastradas no MongoDB. Seja o primeiro profissional a avaliar a plataforma!
            </p>
          </div>
        </div>
      `;
      return;
    }

    avaliacoes.forEach((item) => {
      grid.appendChild(createAvaliacaoCard(item));
    });
  } catch (error) {
    grid.innerHTML = '';
    if (statusBox) {
      showAlert(
        statusBox,
        'warning',
        `Não foi possível carregar as avaliações do MongoDB: ${error.message}`
      );
    }
  }
}

// ==================== MODAL DE NOVA AVALIAÇÃO ====================
export function setupAvaliacaoForm() {
  const form = document.getElementById('form-avaliacao');
  const feedback = document.getElementById('avaliacao-form-feedback');
  const submitBtn = document.getElementById('btn-enviar-avaliacao');
  const modalEl = document.getElementById('modalAvaliacao');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    setButtonLoading(submitBtn, true);
    if (feedback) feedback.classList.add('d-none');

    const body = {
      nome: form.nome.value.trim(),
      cargo: form.cargo.value.trim(),
      nota: Number(form.nota.value),
      comentario: form.comentario.value.trim(),
    };

    try {
      const response = await fetch('/api/avaliacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || 'Erro ao publicar avaliação.');
      }

      showAlert(feedback, 'success', payload.message || 'Avaliação publicada com sucesso!');
      form.reset();
      form.classList.remove('was-validated');

      await carregarAvaliacoes();

      setTimeout(() => {
        if (modalEl && window.bootstrap) {
          const modalInstance = window.bootstrap.Modal.getInstance(modalEl);
          if (modalInstance) modalInstance.hide();
        }
        if (feedback) feedback.classList.add('d-none');
      }, 1200);
    } catch (error) {
      showAlert(feedback, 'danger', error.message);
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
}

// ==================== FORMULÁRIO DE CONTATO (MONGODB) ====================
export function setupContatoForm() {
  const form = document.getElementById('form-contato');
  const feedback = document.getElementById('contato-feedback');
  const submitBtn = document.getElementById('btn-enviar-contato');
  const telefoneInput = document.getElementById('contato-telefone');
  if (!form) return;

  if (telefoneInput) {
    telefoneInput.addEventListener('input', (e) => {
      e.target.value = formatPhoneBR(e.target.value);
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    setButtonLoading(submitBtn, true);
    if (feedback) feedback.classList.add('d-none');

    const body = {
      nome: form.nome.value.trim(),
      email: form.email.value.trim(),
      telefone: form.telefone.value.trim(),
      assunto: form.assunto.value,
      mensagem: form.mensagem.value.trim(),
    };

    try {
      const response = await fetch('/api/contatos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || 'Não foi possível enviar sua mensagem.');
      }

      showAlert(
        feedback,
        'success',
        payload.message || 'Mensagem salva com sucesso! Em breve nossa equipe retornará.'
      );
      form.reset();
      form.classList.remove('was-validated');
    } catch (error) {
      showAlert(feedback, 'danger', error.message);
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
}

// ==================== CTA & MODAIS LEGAIS ====================
export function setupInteractions() {
  const btnGarantir = document.getElementById('btn-garantir-agora');
  const assuntoSelect = document.getElementById('contato-assunto');
  const nomeInput = document.getElementById('contato-nome');

  if (btnGarantir && assuntoSelect) {
    btnGarantir.addEventListener('click', () => {
      assuntoSelect.value = 'Quero garantir o Plano Vitalício (R$497/mês)';
      setTimeout(() => {
        if (nomeInput) nomeInput.focus({ preventScroll: true });
      }, 550);
    });
  }

  const legalContents = {
    privacidade: {
      title: 'Política de Privacidade',
      body: 'Os dados informados no formulário de contato (nome, e-mail, telefone e mensagem) e nas avaliações são armazenados com segurança em nossa base MongoDB exclusivamente para atendimento ao cliente, suporte técnico e exibição de depoimentos autorizados, em conformidade com a LGPD.',
    },
    termos: {
      title: 'Termos de Serviço',
      body: 'A assinatura promocional vitalícia de R$497/mês garante a manutenção do valor mensal enquanto a assinatura permanecer ativa e adimplente. Caso o usuário cancele a assinatura e deseje retornar posteriormente, será aplicado o valor vigente sem desconto promocional.',
    },
    disclaimer: {
      title: 'Disclaimer de Risco',
      body: 'O MacroTerminal fornece ferramentas analíticas, métricas quantitativas de opções e sinais educacionais baseados em inteligência artificial. Nenhuma informação exibida na plataforma constitui recomendação personalizada de compra ou venda de ativos financeiros. Operações de Day Trade envolvem riscos elevados.',
    },
  };

  const modalLegal = document.getElementById('modalLegal');
  if (modalLegal) {
    modalLegal.addEventListener('show.bs.modal', (event) => {
      const trigger = event.relatedTarget;
      const type = trigger ? trigger.getAttribute('data-legal-type') : 'privacidade';
      const info = legalContents[type] || legalContents.privacidade;
      const titleEl = document.getElementById('modalLegalTitle');
      const bodyEl = document.getElementById('modalLegalBody');
      if (titleEl) titleEl.textContent = info.title;
      if (bodyEl) bodyEl.textContent = info.body;
    });
  }
}

// ==================== PREÇOS (MONGODB) ====================
export async function setPrices() {
  const oldPriceEl = document.getElementById('pricing-old-price');
  const currentPriceEl = document.getElementById('pricing-current-price');
  if (!oldPriceEl && !currentPriceEl) return;

  try {
    const response = await fetch('/api/precos');
    if (!response.ok) return;

    const payload = await response.json();
    const oldPrice = payload?.data?.oldPrice;
    const newPrice = payload?.data?.newPrice;

    if (oldPrice && oldPriceEl) oldPriceEl.textContent = `R$${oldPrice}`;
    if (newPrice && currentPriceEl) currentPriceEl.textContent = `R$${newPrice}`;
  } catch {
    // Mantém os preços padrão do HTML caso a API esteja indisponível
  }
}

export function initApp() {
  initCharts();
  carregarAvaliacoes();
  setupAvaliacaoForm();
  setupContatoForm();
  setupInteractions();
  setPrices();
}

document.addEventListener('DOMContentLoaded', initApp);
