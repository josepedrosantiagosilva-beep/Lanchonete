/**
 * delivery.js
 * Geocodificação de endereço (API pública Nominatim/OpenStreetMap, gratuita)
 * + cálculo de distância (fórmula de Haversine) + cálculo da taxa de entrega.
 */

import { STORE_INFO } from './data/products.js';
import { fetchGeocode } from '../api/deliveryApi.js';

/**
 * Converte um endereço em coordenadas { lat, lon } usando a API pública
 * e gratuita do OpenStreetMap (Nominatim). Não requer chave de API.
 */
export async function geocodeAddress(addressParts) {
  const query = [
    addressParts.street,
    addressParts.number,
    addressParts.neighborhood,
    addressParts.city || 'Brasil',
    addressParts.cep
  ]
    .filter(Boolean)
    .join(', ');

  return fetchGeocode(query);
}

/**
 * Distância em km entre dois pontos geográficos (fórmula de Haversine).
 */
export function haversineDistanceKm(pointA, pointB) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // raio da Terra em km

  const dLat = toRad(pointB.lat - pointA.lat);
  const dLon = toRad(pointB.lon - pointA.lon);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(pointA.lat)) * Math.cos(toRad(pointB.lat)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calcula a taxa de entrega com base na distância, usando a regra
 * configurável em STORE_INFO.delivery (taxa fixa mínima + valor por km).
 */
export function calculateDeliveryFee(distanceKm) {
  const { baseFee, perKm, freeAboveKm } = STORE_INFO.delivery;

  if (freeAboveKm > 0 && distanceKm >= freeAboveKm) {
    return 0;
  }

  const calculated = baseFee + perKm * distanceKm;
  return Math.round(calculated * 100) / 100;
}

/**
 * Fluxo completo: recebe o endereço, geocodifica, calcula distância até a
 * loja e retorna a taxa de entrega junto com os dados usados no cálculo.
 */
export async function resolveDeliveryQuote(addressParts) {
  const destination = await geocodeAddress(addressParts);
  const distanceKm = haversineDistanceKm(STORE_INFO.coords, destination);

  if (distanceKm > STORE_INFO.delivery.maxKm) {
    const err = new Error(
      `Infelizmente ainda não entregamos nesse endereço (distância aproximada de ${distanceKm.toFixed(
        1
      )} km, limite atual de ${STORE_INFO.delivery.maxKm} km).`
    );
    err.outOfRange = true;
    throw err;
  }

  const fee = calculateDeliveryFee(distanceKm);

  return { distanceKm, fee, destination };
}
