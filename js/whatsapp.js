/**
 * whatsapp.js
 * Monta a mensagem final do pedido e abre o WhatsApp da pizzaria
 * com o texto já preenchido, usando a URL oficial (api.whatsapp.com).
 */

import { STORE_INFO } from './data/products.js';
import { formatCurrency } from './utils.js';

const PAYMENT_LABELS = {
  pix: 'Pix',
  dinheiro: 'Dinheiro',
  credito: 'Cartão de Crédito',
  debito: 'Cartão de Débito'
};

/**
 * Monta o texto do pedido em formato organizado, pronto para ser enviado.
 */
export function buildOrderMessage(order) {
  const { customer, deliveryType, address, items, subtotal, deliveryFee, total, payment, distanceKm } = order;

  const lines = [];

  lines.push(`🍕 *${STORE_INFO.name.toUpperCase()}*`);
  lines.push('*NOVO PEDIDO*');
  lines.push('');
  lines.push(`👤 *Cliente:* ${customer.name}`);
  lines.push(`📞 *Telefone:* ${customer.phone}`);
  lines.push(`📍 *Tipo:* ${deliveryType === 'entrega' ? 'Entrega' : 'Retirar na pizzaria'}`);

  if (deliveryType === 'entrega' && address) {
    const addressLine = [
      `${address.street}, ${address.number}`,
      address.complement,
      address.neighborhood,
      address.cep
    ]
      .filter(Boolean)
      .join(' - ');
    lines.push(`📍 *Endereço:* ${addressLine}`);
    if (typeof distanceKm === 'number') {
      lines.push(`🛵 *Distância estimada:* ${distanceKm.toFixed(1)} km`);
    }
  }

  lines.push('');
  lines.push('*ITENS*');
  items.forEach((item) => {
    const variantText = item.variant ? ` (${item.variant})` : '';
    lines.push(`${item.qty}x ${item.name}${variantText} — ${formatCurrency(item.unitPrice * item.qty)}`);
  });

  lines.push('');
  lines.push(`*Subtotal:* ${formatCurrency(subtotal)}`);
  lines.push(`*Frete:* ${deliveryType === 'entrega' ? formatCurrency(deliveryFee) : 'Grátis (retirada)'}`);
  lines.push(`*Total:* ${formatCurrency(total)}`);
  lines.push('');
  lines.push(`💳 *Pagamento:* ${PAYMENT_LABELS[payment.method] || payment.method}`);

  if (payment.method === 'dinheiro' && payment.changeFor) {
    lines.push(`💵 *Troco para:* ${formatCurrency(parseFloat(payment.changeFor))}`);
  }

  lines.push('');
  lines.push('Obrigado pela preferência! 🍕');

  return lines.join('\n');
}

/**
 * Abre o WhatsApp (app ou web) com a mensagem do pedido já preenchida,
 * usando o número oficial da pizzaria.
 */
export function openWhatsAppWithOrder(order) {
  const message = buildOrderMessage(order);
  const url = `https://api.whatsapp.com/send?phone=${STORE_INFO.whatsappNumber}&text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
  return message;
}
