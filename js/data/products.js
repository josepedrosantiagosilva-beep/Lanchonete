/**
 * products.js (data)
 * Catálogo da pizzaria e configuração da loja.
 * Edite este arquivo para trocar cardápio, preços, imagens e dados da loja.
 */

// Coordenadas da pizzaria — troque pelas coordenadas reais do seu endereço.
// Você pode obter lat/lon reais em https://nominatim.openstreetmap.org
export const STORE_INFO = {
  name: 'Casa da Pizza',
  phoneDisplay: '(88) 99642-7319',
  whatsappNumber: '5588996427319', // formato internacional, apenas dígitos
  coords: { lat: -5.1997, lon: -39.2919 }, // Quixeramobim - CE (ajustar para o endereço real)
  delivery: {
    baseFee: 3.0,       // taxa fixa mínima
    perKm: 1.8,          // valor cobrado por km
    freeAboveKm: 0,       // 0 = desativado; defina um valor para frete grátis acima da distância
    maxKm: 12             // distância máxima atendida
  }
};

export const CATEGORIES = [
  { id: 'pizzas', label: 'Pizzas', emoji: '🍕' },
  { id: 'bebidas', label: 'Bebidas', emoji: '🥤' },
  { id: 'porcoes', label: 'Porções', emoji: '🍟' },
  { id: 'sobremesas', label: 'Sobremesas', emoji: '🍰' }
];

// type: 'pizza' habilita seletor de tamanho (P/M/G) com multiplicador de preço.
export const PRODUCTS = [
  {
    id: 'pz-calabresa',
    category: 'pizzas',
    type: 'pizza',
    name: 'Calabresa Especial',
    description: 'Molho de tomate artesanal, calabresa fatiada, cebola roxa e azeitonas.',
    price: 42.9,
    emoji: '🍕',
    promo: false
  },
  {
    id: 'pz-mussarela',
    category: 'pizzas',
    type: 'pizza',
    name: 'Mussarela',
    description: 'Muçarela de búfala, molho de tomate, orégano fresco e manjericão.',
    price: 39.9,
    emoji: '🍕',
    promo: false
  },
  {
    id: 'pz-portuguesa',
    category: 'pizzas',
    type: 'pizza',
    name: 'Portuguesa',
    description: 'Presunto, ovos, cebola, pimentão, ervilha e azeitonas.',
    price: 44.9,
    emoji: '🍕',
    promo: true
  },
  {
    id: 'pz-frango-catupiry',
    category: 'pizzas',
    type: 'pizza',
    name: 'Frango com Catupiry',
    description: 'Frango desfiado temperado com catupiry cremoso original.',
    price: 45.9,
    emoji: '🍕',
    promo: false
  },
  {
    id: 'pz-quatro-queijos',
    category: 'pizzas',
    type: 'pizza',
    name: 'Quatro Queijos',
    description: 'Muçarela, provolone, parmesão e gorgonzola.',
    price: 47.9,
    emoji: '🍕',
    promo: false
  },
  {
    id: 'pz-chocolate',
    category: 'pizzas',
    type: 'pizza',
    name: 'Chocolate com Morango',
    description: 'Chocolate ao leite derretido com morangos frescos fatiados.',
    price: 38.9,
    emoji: '🍕',
    promo: false
  },
  {
    id: 'beb-coca-lata',
    category: 'bebidas',
    type: 'simples',
    name: 'Coca-Cola Lata 350ml',
    description: 'Gelada, direto da geladeira.',
    price: 6.5,
    emoji: '🥤'
  },
  {
    id: 'beb-guarana-2l',
    category: 'bebidas',
    type: 'simples',
    name: 'Guaraná 2L',
    description: 'Ideal para dividir com a família.',
    price: 12.0,
    emoji: '🧃'
  },
  {
    id: 'beb-suco',
    category: 'bebidas',
    type: 'simples',
    name: 'Suco Natural 500ml',
    description: 'Sabor laranja, feito na hora.',
    price: 8.0,
    emoji: '🍊'
  },
  {
    id: 'beb-agua',
    category: 'bebidas',
    type: 'simples',
    name: 'Água Mineral 500ml',
    description: 'Com ou sem gás.',
    price: 4.0,
    emoji: '💧'
  },
  {
    id: 'por-batata',
    category: 'porcoes',
    type: 'simples',
    name: 'Batata Frita Grande',
    description: 'Crocante por fora, macia por dentro, porção para 2 pessoas.',
    price: 24.9,
    emoji: '🍟'
  },
  {
    id: 'por-frango',
    category: 'porcoes',
    type: 'simples',
    name: 'Frango a Passarinho',
    description: 'Bem temperado e frito na hora, acompanha molho especial.',
    price: 32.9,
    emoji: '🍗'
  },
  {
    id: 'por-pao-alho',
    category: 'porcoes',
    type: 'simples',
    name: 'Pão de Alho (6 un.)',
    description: 'Assado na brasa com manteiga de alho da casa.',
    price: 16.9,
    emoji: '🥖'
  },
  {
    id: 'sob-brownie',
    category: 'sobremesas',
    type: 'simples',
    name: 'Brownie com Sorvete',
    description: 'Brownie de chocolate meio amargo com bola de sorvete de creme.',
    price: 18.9,
    emoji: '🍫'
  },
  {
    id: 'sob-petit-gateau',
    category: 'sobremesas',
    type: 'simples',
    name: 'Petit Gâteau',
    description: 'Bolo quente com recheio cremoso de chocolate e sorvete.',
    price: 21.9,
    emoji: '🍰'
  }
];

// Multiplicadores de preço por tamanho (aplicado apenas a produtos type: 'pizza')
export const PIZZA_SIZES = [
  { id: 'P', label: 'Pequena', sub: '4 fatias', multiplier: 0.82 },
  { id: 'M', label: 'Média', sub: '6 fatias', multiplier: 1 },
  { id: 'G', label: 'Grande', sub: '8 fatias', multiplier: 1.28 }
];
