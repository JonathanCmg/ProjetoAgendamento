import { useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, SegmentedButtons, Text, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import CartaoServico from "../components/CartaoServico";
import EstadoVazio from "../components/EstadoVazio";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { estaAtrasado } from "../models/execucaoRegras";
import { buscarServicosPorId, listarAgendamentosDoExecutor } from "../services/execucaoService";
import { fimDoDia, formatarDuracao, formatarEndereco } from "../utils/formatarData";

const ENCERRADOS = [STATUS_AGENDAMENTO.CONCLUIDO, STATUS_AGENDAMENTO.CANCELADO];

const VAZIO = {
  hoje: { icone: "calendar-check-outline", texto: "Nenhum serviço para hoje." },
  proximos: { icone: "calendar-arrow-right", texto: "Nenhum serviço agendado para os próximos dias." },
  historico: { icone: "history", texto: "Você ainda não realizou nenhum serviço." },
};

export default function PageMeusServicos({ navigation, abaInicial = "hoje" }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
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
    return agendamentos.filter((a) => ENCERRADOS.includes(a.status)).reverse();
  }, [agendamentos, aba]);

  function renderItem({ item }) {
    const servico = servicos[item.servicoId];
    return (
      <CartaoServico
        titulo={servico?.nome ?? "Serviço"}
        horario={item.inicioPrevisto}
        status={item.status}
        atrasado={estaAtrasado(item, servico)}
        linhas={[
          { icone: "account-outline", texto: item.cliente?.nome },
          { icone: "map-marker-outline", texto: formatarEndereco(item.endereco) },
          {
            icone: "timer-outline",
            texto: servico?.duracaoEstimadaMin ? `Duração estimada: ${formatarDuracao(servico.duracaoEstimadaMin)}` : null,
          },
        ]}
        onPress={() => navigation.navigate("DetalheServico", { agendamentoId: item.id })}
      />
    );
  }

  return (
    <View style={styles.container}>
      <SegmentedButtons
        value={aba}
        onValueChange={setAba}
        buttons={[
          { value: "hoje", label: "Hoje", icon: "calendar-today" },
          { value: "proximos", label: "Próximos", icon: "calendar-arrow-right" },
          { value: "historico", label: "Histórico", icon: "history" },
        ]}
        style={styles.abas}
      />

      {carregando ? (
        <ActivityIndicator style={styles.centro} />
      ) : erro ? (
        <View style={styles.centro}>
          <EstadoVazio icone="wifi-off" texto={erro} />
          <Button mode="contained" onPress={carregar} style={styles.botao}>
            Tentar novamente
          </Button>
        </View>
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={[styles.lista, { paddingBottom: 32 + insets.bottom }]}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => {
                setAtualizando(true);
                carregar();
              }}
            />
          }
          ListHeaderComponent={
            lista.length > 0 ? (
              <Text variant="labelLarge" style={[styles.contador, { color: colors.onSurfaceVariant }]}>
                {lista.length} {lista.length === 1 ? "serviço" : "serviços"}
              </Text>
            ) : null
          }
          ListEmptyComponent={<EstadoVazio icone={VAZIO[aba].icone} texto={VAZIO[aba].texto} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  abas: { margin: 16, marginBottom: 8 },
  lista: { padding: 16, paddingTop: 8, paddingBottom: 32 },
  contador: { marginBottom: 8 },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  botao: { marginTop: 16 },
});