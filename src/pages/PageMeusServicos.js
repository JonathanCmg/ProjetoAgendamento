import { useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Chip, SegmentedButtons, Text } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { estaAtrasado } from "../models/execucaoRegras";
import { buscarServicosPorId, listarAgendamentosDoExecutor } from "../services/execucaoService";
import { fimDoDia, formatarDataHora, formatarDuracao, formatarEndereco, ROTULOS_STATUS } from "../utils/formatarData";

const ENCERRADOS = [STATUS_AGENDAMENTO.CONCLUIDO, STATUS_AGENDAMENTO.CANCELADO];

export default function PageMeusServicos({ navigation, abaInicial = "hoje" }) {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);

  const [agendamentos, setAgendamentos] = useState([]);
  const [servicos, setServicos] = useState({});
  const [aba, setAba] = useState(abaInicial);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setErro(null);
      const [lista, mapa] = await Promise.all([
        listarAgendamentosDoExecutor(usuario.empresaId, usuario.id),
        buscarServicosPorId(usuario.empresaId),
      ]);
      setAgendamentos(lista);
      setServicos(mapa);
    } catch (error) {
      console.log("ERRO MEUS SERVICOS:", error?.code, error?.message);
      setErro("Não foi possível carregar os serviços. Verifique a conexão e tente novamente.");
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [usuario]);

  // Recarrega sempre que a tela volta a ficar em foco (ex.: depois de iniciar/finalizar).
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const lista = useMemo(() => {
    const limiteHoje = fimDoDia(new Date());
    const ativos = agendamentos.filter((a) => !ENCERRADOS.includes(a.status));
    if (aba === "hoje") return ativos.filter((a) => a.inicioPrevisto && a.inicioPrevisto <= limiteHoje);
    if (aba === "proximos") return ativos.filter((a) => a.inicioPrevisto && a.inicioPrevisto > limiteHoje);
    return agendamentos.filter((a) => ENCERRADOS.includes(a.status)).reverse(); // histórico: mais recentes primeiro
  }, [agendamentos, aba]);

  const vazio = {
    hoje: "Nenhum serviço para hoje.",
    proximos: "Nenhum serviço agendado para os próximos dias.",
    historico: "Você ainda não realizou nenhum serviço.",
  }[aba];

  function renderItem({ item }) {
    const servico = servicos[item.servicoId];
    const atrasado = estaAtrasado(item, servico);
    return (
      <Card style={styles.card} onPress={() => navigation.navigate("DetalheServico", { agendamentoId: item.id })}>
        <Card.Title title={servico?.nome ?? "Serviço"} subtitle={formatarDataHora(item.inicioPrevisto)} />
        <Card.Content>
          {!!item.cliente?.nome && <Text variant="bodyMedium">Cliente: {item.cliente.nome}</Text>}
          {!!formatarEndereco(item.endereco) && <Text variant="bodyMedium">{formatarEndereco(item.endereco)}</Text>}
          {!!servico?.duracaoEstimadaMin && (
            <Text variant="bodySmall" style={styles.linha}>
              Duração estimada: {formatarDuracao(servico.duracaoEstimadaMin)}
            </Text>
          )}
          <View style={styles.chips}>
            <Chip compact>{ROTULOS_STATUS[item.status] ?? item.status}</Chip>
            {atrasado && (
              <Chip compact icon="clock-alert-outline" style={styles.chipAtraso}>
                Atrasado
              </Chip>
            )}
          </View>
        </Card.Content>
      </Card>
    );
  }

  return (
    <View style={styles.container}>
      <SegmentedButtons
        value={aba}
        onValueChange={setAba}
        buttons={[
          { value: "hoje", label: "Hoje" },
          { value: "proximos", label: "Próximos" },
          { value: "historico", label: "Histórico" },
        ]}
        style={styles.abas}
      />

      {carregando ? (
        <ActivityIndicator style={styles.centro} />
      ) : erro ? (
        <View style={styles.centro}>
          <Text variant="bodyLarge" style={styles.textoCentro}>
            {erro}
          </Text>
          <Button mode="contained" onPress={carregar} style={styles.botao}>
            Tentar novamente
          </Button>
        </View>
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.lista}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => {
                setAtualizando(true);
                carregar();
              }}
            />
          }
          ListEmptyComponent={
            <Text variant="bodyLarge" style={[styles.textoCentro, styles.vazio]}>
              {vazio}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  abas: { margin: 16, marginBottom: 8 },
  lista: { padding: 16, paddingTop: 8, paddingBottom: 32 },
  card: { marginBottom: 12 },
  linha: { marginTop: 4 },
  chips: { flexDirection: "row", gap: 8, marginTop: 12 },
  chipAtraso: { backgroundColor: "#FFDAD6" },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  textoCentro: { textAlign: "center" },
  vazio: { marginTop: 48 },
  botao: { marginTop: 16 },
});