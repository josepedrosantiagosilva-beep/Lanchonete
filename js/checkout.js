/**
 * checkout.js
 * Orquestra o fluxo de finalização do pedido em etapas:
 * dados do cliente -> retirada/entrega -> endereço (se entrega) ->
 * pagamento -> confirmação -> envio via WhatsApp.
 */

import { qs, qsa, formatCurrency, isValidName, isValidPhone, maskPhone, maskCep, showToast } from './utils.js';
import { getItems, getSubtotal, clearCart } from './cart.js';
import { resolveDeliveryQuote } from './delivery.js';
import { openWhatsAppWithOrder } from './whatsapp.js';

const STEPS = ['customer', 'deliveryType', 'address', 'payment', 'review'];

const checkoutSheet = qs('#checkoutSheet');
const checkoutOverlay = qs('#checkoutOverlay');
const checkoutBody = qs('#checkoutBody');
const checkoutFooter = qs('#checkoutFooter');
const checkoutStepDots = qs('#checkoutStepProgress');
const checkoutTitle = qs('#checkoutTitle');

let currentStepIndex = 0;
let order = createEmptyOrder();

function createEmptyOrder() {
  return {
    customer: { name: '', phone: '' },
    deliveryType: '', // 'retirada' | 'entrega'
    address: { cep: '', street: '', number: '', complement: '', neighborhood: '' },
    distanceKm: null,
    deliveryFee: 0,
    payment: { method: '', changeFor: '' }
  };
}

export function initCheckout() {
  qs('#startCheckoutBtn').addEventListener('click', openCheckout);
  qs('#checkoutClose').addEventListener('click', closeCheckout);
  checkoutOverlay.addEventListener('click', closeCheckout);
}

function openCheckout() {
  if (getItems().length === 0) {
    showToast('Seu carrinho está vazio');
    return;
  }
  order = createEmptyOrder();
  currentStepIndex = 0;
  checkoutOverlay.classList.add('open');
  checkoutSheet.classList.add('open');
  renderStep();
}

function closeCheckout() {
  checkoutOverlay.classList.remove('open');
  checkoutSheet.classList.remove('open');
}

function getActiveSteps() {
  // remove a etapa de endereço quando for retirada
  return STEPS.filter((s) => s !== 'address' || order.deliveryType === 'entrega');
}

function goNext() {
  const steps = getActiveSteps();
  if (currentStepIndex < steps.length - 1) {
    currentStepIndex += 1;
    renderStep();
  }
}

function goBack() {
  const steps = getActiveSteps();
  if (currentStepIndex > 0) {
    currentStepIndex -= 1;
    renderStep();
  } else {
    closeCheckout();
  }
}

function renderProgress() {
  const steps = getActiveSteps();
  checkoutStepDots.innerHTML = steps
    .map((_, idx) => `<span class="dot ${idx <= currentStepIndex ? 'done' : ''}"></span>`)
    .join('');
}

function renderStep() {
  const steps = getActiveSteps();
  const step = steps[currentStepIndex];
  renderProgress();

  const renderers = {
    customer: renderCustomerStep,
    deliveryType: renderDeliveryTypeStep,
    address: renderAddressStep,
    payment: renderPaymentStep,
    review: renderReviewStep
  };

  renderers[step]();
}

/* ---------------------- Etapa 1: Dados do cliente ---------------------- */

function renderCustomerStep() {
  checkoutTitle.textContent = 'Seus dados';
  checkoutBody.innerHTML = `
    <div class="field" id="fieldName">
      <label for="inputName">Nome completo</label>
      <input type="text" id="inputName" placeholder="Como podemos te chamar?" value="${order.customer.name}" />
      <div class="field-error">Informe seu nome (mínimo 2 letras).</div>
    </div>
    <div class="field" id="fieldPhone">
      <label for="inputPhone">Telefone / WhatsApp</label>
      <input type="tel" id="inputPhone" placeholder="(00) 00000-0000" value="${order.customer.phone}" inputmode="numeric" />
      <div class="field-error">Informe um telefone válido com DDD.</div>
    </div>
  `;

  const phoneInput = qs('#inputPhone');
  phoneInput.addEventListener('input', () => {
    phoneInput.value = maskPhone(phoneInput.value);
  });

  checkoutFooter.innerHTML = `
    <div class="btn-row">
      <button class="btn btn-secondary" id="btnBack">Voltar</button>
      <button class="btn btn-primary" id="btnNext">Continuar</button>
    </div>
  `;

  qs('#btnBack').addEventListener('click', goBack);
  qs('#btnNext').addEventListener('click', () => {
    const name = qs('#inputName').value;
    const phone = qs('#inputPhone').value;

    const nameOk = isValidName(name);
    const phoneOk = isValidPhone(phone);

    qs('#fieldName').classList.toggle('invalid', !nameOk);
    qs('#fieldPhone').classList.toggle('invalid', !phoneOk);

    if (!nameOk || !phoneOk) return;

    order.customer = { name: name.trim(), phone: phone.trim() };
    goNext();
  });
}

/* ---------------------- Etapa 2: Retirada ou entrega ---------------------- */

function renderDeliveryTypeStep() {
  checkoutTitle.textContent = 'Como deseja receber?';
  checkoutBody.innerHTML = `
    <button class="option-card ${order.deliveryType === 'retirada' ? 'selected' : ''}" data-type="retirada">
      <span class="emoji">🏠</span>
      <span class="option-info">
        <span class="option-title">Retirar na pizzaria</span>
        <span class="option-sub">Sem taxa de entrega</span>
      </span>
      <span class="radio-dot"></span>
    </button>
    <button class="option-card ${order.deliveryType === 'entrega' ? 'selected' : ''}" data-type="entrega">
      <span class="emoji">🛵</span>
      <span class="option-info">
        <span class="option-title">Entrega</span>
        <span class="option-sub">Calculamos o frete pelo seu endereço</span>
      </span>
      <span class="radio-dot"></span>
    </button>
  `;

  qsa('.option-card', checkoutBody).forEach((card) => {
    card.addEventListener('click', () => {
      order.deliveryType = card.dataset.type;
      if (order.deliveryType === 'retirada') {
        order.deliveryFee = 0;
        order.distanceKm = null;
      }
      renderDeliveryTypeStep();
    });
  });

  checkoutFooter.innerHTML = `
    <div class="btn-row">
      <button class="btn btn-secondary" id="btnBack">Voltar</button>
      <button class="btn btn-primary" id="btnNext" ${order.deliveryType ? '' : 'disabled'}>Continuar</button>
    </div>
  `;

  qs('#btnBack').addEventListener('click', goBack);
  qs('#btnNext').addEventListener('click', () => {
    if (!order.deliveryType) return;
    goNext();
  });
}

/* ---------------------- Etapa 3: Endereço (somente entrega) ---------------------- */

function renderAddressStep() {
  checkoutTitle.textContent = 'Endereço de entrega';
  const a = order.address;

  checkoutBody.innerHTML = `
    <div class="field-row">
      <div class="field" id="fieldCep">
        <label for="inputCep">CEP</label>
        <input type="text" id="inputCep" placeholder="00000-000" value="${a.cep}" inputmode="numeric" />
      </div>
      <div class="field" id="fieldNumber">
        <label for="inputNumber">Número</label>
        <input type="text" id="inputNumber" placeholder="123" value="${a.number}" inputmode="numeric" />
      </div>
    </div>
    <div class="field" id="fieldStreet">
      <label for="inputStreet">Endereço completo (rua/avenida)</label>
      <input type="text" id="inputStreet" placeholder="Rua das Pizzas" value="${a.street}" />
      <div class="field-error">Informe o endereço.</div>
    </div>
    <div class="field" id="fieldNeighborhood">
      <label for="inputNeighborhood">Bairro</label>
      <input type="text" id="inputNeighborhood" placeholder="Centro" value="${a.neighborhood}" />
      <div class="field-error">Informe o bairro.</div>
    </div>
    <div class="field">
      <label for="inputComplement">Complemento (opcional)</label>
      <input type="text" id="inputComplement" placeholder="Apto, bloco, referência..." value="${a.complement}" />
    </div>
    <div id="calcArea"></div>
  `;

  const cepInput = qs('#inputCep');
  cepInput.addEventListener('input', () => {
    cepInput.value = maskCep(cepInput.value);
  });

  checkoutFooter.innerHTML = `
    <div class="btn-row">
      <button class="btn btn-secondary" id="btnBack">Voltar</button>
      <button class="btn btn-primary" id="btnNext">Calcular frete</button>
    </div>
  `;

  qs('#btnBack').addEventListener('click', goBack);
  qs('#btnNext').addEventListener('click', handleCalculateDelivery);
}

async function handleCalculateDelivery() {
  const street = qs('#inputStreet').value;
  const neighborhood = qs('#inputNeighborhood').value;
  const number = qs('#inputNumber').value;
  const cep = qs('#inputCep').value;
  const complement = qs('#inputComplement').value;

  const streetOk = street.trim().length >= 3;
  const neighborhoodOk = neighborhood.trim().length >= 2;

  qs('#fieldStreet').classList.toggle('invalid', !streetOk);
  qs('#fieldNeighborhood').classList.toggle('invalid', !neighborhoodOk);

  if (!streetOk || !neighborhoodOk) return;

  order.address = { cep, street: street.trim(), number: number.trim(), complement: complement.trim(), neighborhood: neighborhood.trim() };

  const calcArea = qs('#calcArea');
  const nextBtn = qs('#btnNext');
  nextBtn.disabled = true;

  calcArea.innerHTML = `
    <div class="calc-box">
      <div class="spinner"></div>
      <div class="calc-text">Calculando distância e frete até a pizzaria...</div>
    </div>
  `;

  try {
    const quote = await resolveDeliveryQuote(order.address);
    order.distanceKm = quote.distanceKm;
    order.deliveryFee = quote.fee;

    calcArea.innerHTML = `
      <div class="calc-box">
        <span style="font-size:20px;">🛵</span>
        <div class="calc-text">
          Distância estimada: <strong>${quote.distanceKm.toFixed(1)} km</strong><br/>
          Frete calculado: <strong>${formatCurrency(quote.fee)}</strong>
        </div>
      </div>
    `;

    nextBtn.disabled = false;
    nextBtn.textContent = 'Continuar';
    nextBtn.onclick = () => goNext();
  } catch (err) {
    const isOutOfRange = err && err.outOfRange;
    // Fallback: caso o serviço de geolocalização falhe, aplica taxa padrão
    // e deixa claro para o cliente que é uma estimativa.
    if (isOutOfRange) {
      calcArea.innerHTML = `
        <div class="calc-box">
          <span style="font-size:20px;">⚠️</span>
          <div class="calc-text">${err.message}</div>
        </div>
      `;
      nextBtn.disabled = true;
    } else {
      order.distanceKm = null;
      order.deliveryFee = 8.0; // taxa padrão de contingência
      calcArea.innerHTML = `
        <div class="calc-box">
          <span style="font-size:20px;">⚠️</span>
          <div class="calc-text">
            Não conseguimos calcular automaticamente (${err.message}).<br/>
            Aplicamos uma taxa padrão de <strong>${formatCurrency(order.deliveryFee)}</strong>, que pode ser ajustada pela pizzaria na confirmação.
          </div>
        </div>
      `;
      nextBtn.disabled = false;
      nextBtn.textContent = 'Continuar mesmo assim';
      nextBtn.onclick = () => goNext();
    }
  }
}

/* ---------------------- Etapa 4: Pagamento ---------------------- */

const PAYMENT_METHODS = [
  { id: 'pix', label: 'Pix', emoji: '💠' },
  { id: 'dinheiro', label: 'Dinheiro', emoji: '💵' },
  { id: 'credito', label: 'Cartão de Crédito', emoji: '💳' },
  { id: 'debito', label: 'Cartão de Débito', emoji: '💳' }
];

function renderPaymentStep() {
  checkoutTitle.textContent = 'Forma de pagamento';

  const cashSelected = order.payment.method === 'dinheiro';

  checkoutBody.innerHTML = `
    ${PAYMENT_METHODS.map(
      (m) => `
      <button class="option-card ${order.payment.method === m.id ? 'selected' : ''}" data-method="${m.id}">
        <span class="emoji">${m.emoji}</span>
        <span class="option-info"><span class="option-title">${m.label}</span></span>
        <span class="radio-dot"></span>
      </button>
    `
    ).join('')}
    <div class="field" id="fieldChange" style="display:${cashSelected ? 'block' : 'none'}; margin-top: var(--space-3);">
      <label for="inputChange">Troco para quanto?</label>
      <input type="number" id="inputChange" min="0" step="0.01" placeholder="Ex: 50,00" value="${order.payment.changeFor}" />
      <div class="field-hint">Deixe em branco se não precisar de troco.</div>
    </div>
  `;

  qsa('.option-card', checkoutBody).forEach((card) => {
    card.addEventListener('click', () => {
      order.payment.method = card.dataset.method;
      if (order.payment.method !== 'dinheiro') order.payment.changeFor = '';
      renderPaymentStep();
    });
  });

  checkoutFooter.innerHTML = `
    <div class="btn-row">
      <button class="btn btn-secondary" id="btnBack">Voltar</button>
      <button class="btn btn-primary" id="btnNext" ${order.payment.method ? '' : 'disabled'}>Revisar pedido</button>
    </div>
  `;

  qs('#btnBack').addEventListener('click', goBack);
  const changeInput = qs('#inputChange');
  if (changeInput) {
    changeInput.addEventListener('input', () => {
      order.payment.changeFor = changeInput.value;
    });
  }

  qs('#btnNext').addEventListener('click', () => {
    if (!order.payment.method) return;
    goNext();
  });
}

/* ---------------------- Etapa 5: Revisão e envio ---------------------- */

function renderReviewStep() {
  checkoutTitle.textContent = 'Confirme seu pedido';
  const items = getItems();
  const subtotal = getSubtotal();
  const fee = order.deliveryType === 'entrega' ? order.deliveryFee : 0;
  const total = subtotal + fee;

  checkoutBody.innerHTML = `
    <div class="receipt-block">
      <h4>Itens</h4>
      ${items
        .map(
          (i) => `
        <div class="receipt-line">
          <span>${i.qty}x ${i.name}${i.variant ? ` (${i.variant})` : ''}</span>
          <span>${formatCurrency(i.unitPrice * i.qty)}</span>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="receipt-block">
      <h4>Cliente</h4>
      <div class="receipt-line"><span>Nome</span><span>${order.customer.name}</span></div>
      <div class="receipt-line"><span>Telefone</span><span>${order.customer.phone}</span></div>
      <div class="receipt-line"><span>Recebimento</span><span>${order.deliveryType === 'entrega' ? 'Entrega' : 'Retirada'}</span></div>
      ${
        order.deliveryType === 'entrega'
          ? `<div class="receipt-line"><span>Endereço</span><span style="text-align:right;">${order.address.street}, ${order.address.number}${order.address.neighborhood ? ` - ${order.address.neighborhood}` : ''}</span></div>`
          : ''
      }
    </div>

    <div class="summary-row">
      <span>Subtotal</span>
      <span>${formatCurrency(subtotal)}</span>
    </div>
    <div class="summary-row">
      <span>Frete</span>
      <span>${order.deliveryType === 'entrega' ? formatCurrency(fee) : 'Grátis'}</span>
    </div>
    <div class="summary-row total">
      <span>Total</span>
      <span class="value">${formatCurrency(total)}</span>
    </div>
  `;

  checkoutFooter.innerHTML = `
    <div class="btn-row">
      <button class="btn btn-secondary" id="btnBack">Voltar</button>
      <button class="btn btn-primary" id="btnSend">Enviar pedido</button>
    </div>
  `;

  qs('#btnBack').addEventListener('click', goBack);
  qs('#btnSend').addEventListener('click', () => {
    const finalOrder = {
      customer: order.customer,
      deliveryType: order.deliveryType,
      address: order.deliveryType === 'entrega' ? order.address : null,
      distanceKm: order.distanceKm,
      items,
      subtotal,
      deliveryFee: fee,
      total,
      payment: order.payment
    };

    openWhatsAppWithOrder(finalOrder);
    renderSuccessStep(finalOrder);
  });
}

function renderSuccessStep(finalOrder) {
  checkoutTitle.textContent = 'Pedido enviado!';
  checkoutStepDots.innerHTML = '';

  checkoutBody.innerHTML = `
    <div class="confirm-icon">✓</div>
    <div class="confirm-title">Pedido enviado para a pizzaria</div>
    <div class="confirm-sub">Abrimos o WhatsApp com seu pedido preenchido. Se não abriu automaticamente, toque no botão abaixo novamente.</div>
    <div class="receipt-block">
      <div class="receipt-line"><span>Total do pedido</span><span><strong>${formatCurrency(finalOrder.total)}</strong></span></div>
    </div>
  `;

  checkoutFooter.innerHTML = `
    <div class="btn-row">
      <button class="btn btn-secondary" id="btnResend">Abrir WhatsApp novamente</button>
      <button class="btn btn-primary" id="btnFinish">Concluir</button>
    </div>
  `;

  qs('#btnResend').addEventListener('click', () => openWhatsAppWithOrder(finalOrder));
  qs('#btnFinish').addEventListener('click', () => {
    clearCart();
    closeCheckout();
    document.dispatchEvent(new CustomEvent('cart:close-all'));
  });
}
