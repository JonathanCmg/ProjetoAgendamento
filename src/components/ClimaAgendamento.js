import { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import { ActivityIndicator, Card, Text } from "react-native-paper";
import { buscarPrevisaoPorCidade } from "../services/climaService";
import { formatarData } from "../utils/formatarData";

export default function ClimaAgendamento({ cidade, data }) {
  const [carregando, setCarregando] = useState(false);
  const [previsao, setPrevisao] = useState(null);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    setPrevisao(null);
    if (!cidade?.trim() || !data) {
      setAviso("Informe a data e a cidade para ver a previsão do tempo.");
      return;
    }
    setAviso(null);
    let ativo = true;

    const espera = setTimeout(async () => {
      setCarregando(true);
      try {
        const resultado = await buscarPrevisaoPorCidade(cidade, data);
        if (ativo) setPrevisao(resultado);
      } catch (error) {
        console.log("ERRO CLIMA AGENDAMENTO:", error?.message);
        if (ativo) setAviso(error?.name === "AbortError" ? "A previsão demorou demais. Tente novamente." : error.message);
      } finally {
        if (ativo) setCarregando(false);
      }
    }, 800);
    return () => {
      ativo = false;
      clearTimeout(espera);
    };
  }, [cidade, data?.getTime()]);

  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleSmall">Clima no dia</Text>
        {carregando && <ActivityIndicator style={styles.espaco} />}
        {!carregando && !!previsao && (
          <Text style={styles.espaco}>
            {formatarData(data)} em {previsao.local}: {previsao.descricao}, {previsao.minima}° a {previsao.maxima}°C
            {previsao.chuvaPercentual != null ? `, chance de chuva ${previsao.chuvaPercentual}%` : ""}
          </Text>
        )}
        {!carregando && !previsao && !!aviso && <Text style={styles.espaco}>{aviso}</Text>}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  espaco: { marginTop: 6 },
});
