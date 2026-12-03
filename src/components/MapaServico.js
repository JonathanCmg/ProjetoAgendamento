import { useRef, useState } from "react";
import { Alert, Linking, Platform, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Text } from "react-native-paper";
import MapView, { Marker, Polyline, UrlTile } from "react-native-maps";
import { buscarRota, geocodificarEndereco, obterLocalizacaoAtual } from "../services/mapaService";

export default function MapaServico({ endereco }) {
  const mapaRef = useRef(null);
  const [aberto, setAberto] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const [destino, setDestino] = useState(null);
  const [origem, setOrigem] = useState(null);
  const [rota, setRota] = useState(null);
  const [tracando, setTracando] = useState(false);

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

  function ajustarMapa(pontos) {
    mapaRef.current?.fitToCoordinates(pontos, {
      edgePadding: { top: 48, right: 48, bottom: 48, left: 48 },
      animated: true,
    });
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
        const resultado = await buscarRota(local.coordenadas, destino);
        setRota(resultado);
        ajustarMapa(resultado.coordenadas);
      } catch (error) {
        // RN29: se a API de rotas cair, o mapa continua funcionando
        console.log("ERRO ROTA:", error?.message);
        setRota(null);
        ajustarMapa([local.coordenadas, destino]);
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
      <MapView
        ref={mapaRef}
        style={styles.mapa}
        initialRegion={{ ...destino, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
        mapType={Platform.OS === "android" ? "none" : "standard"}
      >
        <UrlTile
          urlTemplate="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
          maximumZ={19}
          flipY={false}
          shouldReplaceMapContent={true}
        />
        <Marker coordinate={destino} title="Local do serviço" />
        {origem && <Marker coordinate={origem} title="Você está aqui" pinColor="blue" />}
        {rota && <Polyline coordinates={rota.coordenadas} strokeWidth={4} strokeColor="#1565C0" />}
      </MapView>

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
  mapa: { height: 260, width: "100%", borderRadius: 8 },
  info: { marginTop: 8, textAlign: "center" },
});