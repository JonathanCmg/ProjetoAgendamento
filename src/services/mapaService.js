import * as Location from "expo-location";
import { formatarEndereco } from "../utils/formatarData";

// RNF13: pede a permissão de localização. Retorna "concedida", "negada" (pode pedir de novo) ou "bloqueada".
// No Android, até a geocodificação (endereço -> coordenadas) exige essa permissão.
export async function garantirPermissaoLocalizacao() {
  const atual = await Location.getForegroundPermissionsAsync();
  if (atual.granted) return "concedida";
  if (!atual.canAskAgain) return "bloqueada";
  const pedido = await Location.requestForegroundPermissionsAsync();
  if (pedido.granted) return "concedida";
  return pedido.canAskAgain ? "negada" : "bloqueada";
}

// Usa lat/lng do agendamento se existirem; senão converte o endereço em coordenadas.
// Retorna { status: "ok", coordenadas } ou { status: "negada" | "bloqueada" | "nao_encontrado" }.
export async function geocodificarEndereco(endereco) {
  if (endereco?.lat != null && endereco?.lng != null) {
    return { status: "ok", coordenadas: { latitude: endereco.lat, longitude: endereco.lng } };
  }
  const texto = formatarEndereco(endereco);
  if (!texto) return { status: "nao_encontrado" };

  const permissao = await garantirPermissaoLocalizacao();
  if (permissao !== "concedida") return { status: permissao };

  const resultados = await Location.geocodeAsync(`${texto}, Brasil`);
  if (!resultados.length) return { status: "nao_encontrado" };
  return {
    status: "ok",
    coordenadas: { latitude: resultados[0].latitude, longitude: resultados[0].longitude },
  };
}

// RF46, RN25: só acessa a posição do aparelho depois da permissão do usuário.
// Retorna { status: "ok", coordenadas } ou { status: "negada" | "bloqueada" }.
export async function obterLocalizacaoAtual() {
  const permissao = await garantirPermissaoLocalizacao();
  if (permissao !== "concedida") return { status: permissao };
  const posicao = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return {
    status: "ok",
    coordenadas: { latitude: posicao.coords.latitude, longitude: posicao.coords.longitude },
  };
}

// RF45: rota de carro pelo OSRM (serviço público e gratuito, sem chave).
export async function buscarRota(origem, destino) {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${origem.longitude},${origem.latitude};${destino.longitude},${destino.latitude}` +
    `?overview=full&geometries=geojson`;

  const controlador = new AbortController();
  const limite = setTimeout(() => controlador.abort(), 10000);
  try {
    const resposta = await fetch(url, { signal: controlador.signal });
    if (!resposta.ok) throw new Error("Serviço de rotas indisponível.");
    const dados = await resposta.json();
    const rota = dados.routes?.[0];
    if (!rota) throw new Error("Nenhuma rota encontrada.");
    return {
      coordenadas: rota.geometry.coordinates.map(([lng, lat]) => ({ latitude: lat, longitude: lng })),
      distanciaKm: rota.distance / 1000,
      duracaoMin: Math.round(rota.duration / 60),
    };
  } finally {
    clearTimeout(limite);
  }
}