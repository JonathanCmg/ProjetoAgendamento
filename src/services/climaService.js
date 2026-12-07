import { fetchComTimeout } from "../utils/http";

export function descreverClima(codigo) {
  if (codigo === 0) return "Céu limpo";
  if (codigo <= 3) return "Parcialmente nublado";
  if (codigo <= 48) return "Neblina";
  if (codigo <= 57) return "Garoa";
  if (codigo <= 67) return "Chuva";
  if (codigo <= 77) return "Neve";
  if (codigo <= 82) return "Pancadas de chuva";
  return "Tempestade";
}

const dois = (n) => String(n).padStart(2, "0");
export const dataIso = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;

export function montarUrlPrevisao({ latitude, longitude }, data) {
  const dia = dataIso(data);
  return (
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${latitude}&longitude=${longitude}` +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
    `&timezone=auto&start_date=${dia}&end_date=${dia}`
  );
}

export async function buscarPrevisao(coordenadas, data) {
  const resposta = await fetchComTimeout(montarUrlPrevisao(coordenadas, data));
  if (!resposta.ok) throw new Error("Previsão indisponível para esta data.");
  const d = (await resposta.json()).daily;
  if (!d?.time?.length) throw new Error("Previsão indisponível para esta data.");
  return {
    descricao: descreverClima(d.weather_code[0]),
    minima: Math.round(d.temperature_2m_min[0]),
    maxima: Math.round(d.temperature_2m_max[0]),
    chuvaPercentual: d.precipitation_probability_max?.[0] ?? null,
  };
}

export const DIAS_MAX_PREVISAO = 16;

export function diasAteData(data, hoje = new Date()) {
  const dia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((dia(data) - dia(hoje)) / 86400000);
}

export async function buscarCoordenadasDaCidade(cidade) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search" +
    `?name=${encodeURIComponent(cidade.trim())}&count=1&language=pt&countryCode=BR`;
  const resposta = await fetchComTimeout(url);
  if (!resposta.ok) throw new Error("Não foi possível localizar a cidade.");
  const r = (await resposta.json()).results?.[0];
  if (!r) throw new Error("Cidade não encontrada.");
  return { latitude: r.latitude, longitude: r.longitude, nome: r.name };
}

export async function buscarPrevisaoPorCidade(cidade, data) {
  const dias = diasAteData(data);
  if (dias < 0) throw new Error("Essa data já passou.");
  if (dias > DIAS_MAX_PREVISAO - 1) throw new Error(`A previsão só está disponível para os próximos ${DIAS_MAX_PREVISAO} dias.`);
  const local = await buscarCoordenadasDaCidade(cidade);
  return { ...(await buscarPrevisao(local, data)), local: local.nome };
}
