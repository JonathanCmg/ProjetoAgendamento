import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Text } from "react-native-paper";
import { buscarPrevisao } from "../services/climaService";
import { geocodificarEndereco } from "../services/mapaService";
import { formatarData } from "../utils/formatarData";

export default function ClimaServico({ endereco, data }) {
  const [carregando, setCarregando] = useState(false);
  const [previsao, setPrevisao] = useState(null);
  const [erro, setErro] = useState(null);

  async function consultar() {
    setCarregando(true);
    setErro(null);
    try {
      const local = await geocodificarEndereco(endereco);
      if (local.status !== "ok") {
        setErro("Não foi possível localizar o endereço (ou a permissão de localização foi negada).");
        return;
      }
      setPrevisao(await buscarPrevisao(local.coordenadas, data));
    } catch (error) {

      console.log("ERRO CLIMA:", error?.message);
      setErro(error?.name === "AbortError" ? "A previsão demorou demais. Tente novamente." : error.message);
    } finally {
      setCarregando(false);
    }
  }

  if (carregando) return <ActivityIndicator style={styles.topo} />;

  return (
    <View style={styles.topo}>
      {previsao ? (
        <Text>
          Previsão para {formatarData(data)}: {previsao.descricao}, {previsao.minima}° a {previsao.maxima}°C
          {previsao.chuvaPercentual != null ? `, chuva ${previsao.chuvaPercentual}%` : ""}
        </Text>
      ) : (
        !!erro && <Text>{erro}</Text>
      )}
      <Button icon="weather-partly-cloudy" mode="outlined" onPress={consultar} style={styles.topo}>
        {previsao || erro ? "Atualizar previsão" : "Ver previsão do tempo"}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({ topo: { marginTop: 12 } });
