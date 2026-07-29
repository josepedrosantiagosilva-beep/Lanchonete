# Casa da Pizza — App de Delivery (HTML + CSS + JS puro)

Mini aplicativo mobile-first de pedidos para a pizzaria **Casa da Pizza**,
construído sem frameworks — apenas HTML5, CSS3 e JavaScript ES6+ (módulos nativos).

## Como usar

1. Abra a pasta em um servidor local (necessário porque o projeto usa ES Modules,
   que não funcionam com `file://`). Exemplos:
   - VS Code: extensão **Live Server**
   - Terminal: `npx serve .` ou `python3 -m http.server 8080`
2. Acesse `http://localhost:PORTA/index.html` no navegador (ideal: modo celular do DevTools).

## Estrutura de pastas

```
/assets/images        imagens do cardápio (opcional — hoje usa emojis)
/assets/icons         ícones (opcional)
/css
  variables.css        tokens de design (cores, tipografia, espaçamentos)
  style.css            estilos de todos os componentes
  animations.css       keyframes e transições
  responsive.css       ajustes para 320px–480px
/js
  app.js               inicializa o app e liga o carrinho à interface
  cart.js              estado do carrinho (adicionar/remover/quantidade)
  products.js           renderização do cardápio, busca e seleção de tamanho
  checkout.js           fluxo de finalização em etapas
  delivery.js            distância (Haversine) e cálculo de frete
  whatsapp.js            montagem da mensagem e abertura do WhatsApp
  utils.js               funções auxiliares (formatação, máscaras, validação)
  /data/products.js      cardápio e configuração da loja (edite aqui)
/api
  deliveryApi.js          chamada à API pública de geolocalização (Nominatim/OSM)
index.html
```

## Configuração importante antes de publicar

Edite `js/data/products.js`:

- `STORE_INFO.coords` — coloque a **latitude/longitude reais** da pizzaria
  (pode obter em https://nominatim.openstreetmap.org buscando o endereço).
- `STORE_INFO.whatsappNumber` — já configurado como `5588996427319`
  (DDI 55 + DDD 88 + número (88) 99642-7319).
- `STORE_INFO.delivery` — taxa fixa mínima, valor por km e distância máxima atendida.
- `PRODUCTS` — cardápio completo (pizzas, bebidas, porções, sobremesas).

## Cálculo de frete

O app usa a API pública e gratuita **Nominatim (OpenStreetMap)** para converter o
endereço digitado em coordenadas, calcula a distância até a pizzaria pela fórmula
de Haversine e aplica a regra `taxa fixa + valor por km`. Caso o serviço de geolocalização
falhe, o app aplica uma taxa padrão de contingência e avisa o cliente.

> Para uso em produção com grande volume, considere trocar por uma API de geocodificação
> com SLA garantido (Google Maps, Mapbox etc.), respeitando os termos de uso do Nominatim
> para baixo volume de requisições.

## Observação sobre persistência

O carrinho é mantido em memória (estado da página) — ele é reiniciado se a página for
recarregada. Se quiser manter o carrinho entre sessões, adicione `localStorage` em `cart.js`.
