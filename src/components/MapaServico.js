
// Mapa com Leaflet dentro de um WebView: não usa o SDK do Google Maps, então não precisa de chave de API.

import { useMemo, useState } from "react";
import { Alert, Linking, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Text } from "react-native-paper";
import { WebView } from "react-native-webview";
import { buscarRota, geocodificarEndereco, obterLocalizacaoAtual } from "../services/mapaService";

function gerarHtml({ destino, origem, rota }) {
  const dados = JSON.stringify({ destino, origem, rota: rota ? rota.coordenadas : null });
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
  <style>
    html, body, #mapa { height: 100%; margin: 0; padding: 0; }
    .aviso { font-family: sans-serif; padding: 16px; color: #333; }
  </style>
</head>
<body>
  <div id="mapa"></div>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
  <script>
    if (typeof L === "undefined") {
      document.body.innerHTML = '<p class="aviso">Não foi possível carregar o mapa. Verifique a conexão.</p>';
    } else {
      var d = ${dados};
      var mapa = L.map("mapa").setView([d.destino.latitude, d.destino.longitude], 16);
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: "Esri"
      }).addTo(mapa);

      L.circleMarker([d.destino.latitude, d.destino.longitude], {
        radius: 11, color: "#FFFFFF", weight: 3, fillColor: "#D96C0F", fillOpacity: 1
      }).addTo(mapa).bindTooltip("Local do serviço");

      var pontos = [[d.destino.latitude, d.destino.longitude]];

      if (d.origem) {
        L.circleMarker([d.origem.latitude, d.origem.longitude], {
          radius: 9, color: "#FFFFFF", weight: 3, fillColor: "#1565C0", fillOpacity: 1
        }).addTo(mapa).bindTooltip("Você está aqui");
        pontos.push([d.origem.latitude, d.origem.longitude]);
      }

      if (d.rota && d.rota.length > 0) {
        var linha = L.polyline(d.rota.map(function (c) { return [c.latitude, c.longitude]; }), {
          color: "#1565C0", weight: 5, opacity: 0.9
        }).addTo(mapa);
        mapa.fitBounds(linha.getBounds(), { padding: [30, 30] });
      } else if (pontos.length > 1) {
        mapa.fitBounds(pontos, { padding: [40, 40] });
      }
    }
  </script>
</body>
</html>`;
}

export default function MapaServico({ endereco }) {
  const [aberto, setAberto] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const [destino, setDestino] = useState(null);
  const [origem, setOrigem] = useState(null);
  const [rota, setRota] = useState(null);
  const [tracando, setTracando] = useState(false);

  const html = useMemo(() => (destino ? gerarHtml({ destino, origem, rota }) : null), [destino, origem, rota]);

  async function abrirMapa() {
    setAberto(true);
    if (destino) return;
    setCarregando(true);
    setErro(null);
    try {
      const r = await geocodificarEndereco(endereco);
      if (r.status === "ok") {
        setDestino(r.coordenadas);
      } else if (r.status === "nao_encontrado") {
        setErro("Não foi possível localizar este endereço no mapa.");
      } else if (r.status === "negada") {
        setErro("Para mostrar o endereço no mapa, o app precisa da permissão de localização. Toque em tentar novamente.");
      } else {
        setErro("A localização está bloqueada para o app. Libere nas configurações do aparelho e tente novamente.");
        Alert.alert("Localização bloqueada", "Libere a localização nas configurações do aparelho.", [
          { text: "Cancelar", style: "cancel" },
          { text: "Abrir configurações", onPress: () => Linking.openSettings() },
        ]);
      }
    } catch (error) {
      console.log("ERRO GEOCODIFICAR:", error?.code, error?.message);
      setErro("Não foi possível carregar o mapa. Verifique a conexão e tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  async function tracarRota() {
    setTracando(true);
    try {
      const local = await obterLocalizacaoAtual();
      if (local.status === "negada") {
        Alert.alert("Permissão necessária", "Para traçar a rota, o app precisa da sua localização.");
        return;
      }
      if (local.status === "bloqueada") {
        Alert.alert("Localização bloqueada", "Libere a localização nas configurações do aparelho.", [
          { text: "Cancelar", style: "cancel" },
          { text: "Abrir configurações", onPress: () => Linking.openSettings() },
        ]);
        return;
      }
      setOrigem(local.coordenadas);
      try {
        setRota(await buscarRota(local.coordenadas, destino));
      } catch (error) {
        // RN29: se a API de rotas cair, o mapa continua funcionando (mostra só os dois pontos)
        console.log("ERRO ROTA:", error?.message);
        setRota(null);
        Alert.alert("Rota indisponível", "Não foi possível calcular a rota agora. Você pode tentar abrir no Google Maps.");
      }
    } catch (error) {
      console.log("ERRO LOCALIZACAO:", error?.code, error?.message);
      Alert.alert("Erro", "Não foi possível obter a sua localização.");
    } finally {
      setTracando(false);
    }
  }

  if (!aberto) {
    return (
      <Button icon="map" mode="outlined" onPress={abrirMapa} style={styles.botao}>
        Ver no mapa
      </Button>
    );
  }

  if (carregando) return <ActivityIndicator style={styles.botao} />;

  if (erro) {
    return (
      <View style={styles.botao}>
        <Text>{erro}</Text>
        <Button onPress={abrirMapa} style={styles.botao}>
          Tentar novamente
        </Button>
      </View>
    );
  }

  if (!destino) return null;

  return (
    <View style={styles.botao}>
      <View style={styles.mapa}>
        <WebView
          originWhitelist={["*"]}
          source={{ html }}
          javaScriptEnabled
          scrollEnabled={false}
          nestedScrollEnabled
          overScrollMode="never"
          onError={() => setErro("Não foi possível carregar o mapa. Verifique a conexão e tente novamente.")}
        />
      </View>

      {rota && (
        <Text style={styles.info}>
          {rota.distanciaKm.toFixed(1).replace(".", ",")} km · cerca de {rota.duracaoMin} min de carro
        </Text>
      )}

      <Button icon="navigation-variant" mode="contained-tonal" onPress={tracarRota} loading={tracando} disabled={tracando} style={styles.botao}>
        Traçar rota da minha localização
      </Button>
      <Button onPress={() => setAberto(false)}>Ocultar mapa</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  botao: { marginTop: 12 },
  mapa: { height: 260, width: "100%", borderRadius: 12, overflow: "hidden" },
  info: { marginTop: 8, textAlign: "center" },
});