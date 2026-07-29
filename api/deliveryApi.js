/**
 * api/deliveryApi.js
 * Camada de acesso a serviços externos de geolocalização.
 * Usa a API pública e gratuita do OpenStreetMap (Nominatim) — sem chave de API.
 * Documentação: https://nominatim.org/release-docs/latest/api/Search/
 */

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

/**
 * Consulta a API de geocodificação e retorna a coordenada mais provável
 * para o endereço informado.
 */
export async function fetchGeocode(query) {
  const url = `${NOMINATIM_URL}?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(query)}`;

  const response = await fetch(url, {
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) {
    throw new Error('Falha ao consultar o serviço de geolocalização.');
  }

  const results = await response.json();
  if (!results || results.length === 0) {
    throw new Error('Endereço não encontrado. Verifique os dados informados.');
  }

  return {
    lat: parseFloat(results[0].lat),
    lon: parseFloat(results[0].lon),
    displayName: results[0].display_name
  };
}
