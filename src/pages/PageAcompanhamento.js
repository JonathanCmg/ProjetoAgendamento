import { useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, Card, Chip, Text } from "react-native-paper";
import { useSelector } from "react-redux";
import FormSelecao from "../components/FormSelecao";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { estaAtrasado } from "../models/execucaoRegras";
import { observarAgendamentos } from "../services/agendamentoService";
import { listarFuncionarios } from "../services/funcionarioService";
import { listarServicos } from "../services/servicoService";
import { formatarDataHora, formatarDuracao, ROTULOS_STATUS } from "../utils/formatarData";

const FILTROS = [
  { id: "ativos", nome: "Em aberto" },
  { id: "atrasados", nome: "Atrasados" },
  { id: STATUS_AGENDAMENTO.EM_ANDAMENTO, nome: "Em andamento" },
  { id: STATUS_AGENDAMENTO.CONCLUIDO, nome: "Concluídos" },
  { id: STATUS_AGENDAMENTO.CANCELADO, nome: "Cancelados" },
  { id: "todos", nome: "Todos" },
];

export default function PageAcompanhamento({ navigation }) {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [ags, setAgs] = useState(null);
  const [servicos, setServicos] = useState({});
  const [nomes, setNomes] = useState({});
  const [filtro, setFiltro] = useState("ativos");
  const [erro, setErro] = useState(null);

  useEffect(() => {
    Promise.all([listarServicos(usuario.empresaId), listarFuncionarios(usuario.empresaId)])
      .then(([svs, funcs]) => {
        setServicos(Object.fromEntries(svs.map((s) => [s.getId(), s])));
        setNomes(Object.fromEntries(funcs.map((f) => [f.getId(), f.nome])));
      })
      .catch((error) => console.log("ERRO ACOMPANHAMENTO:", error?.code, error?.message));
    return observarAgendamentos(usuario.empresaId, setAgs, (error) => {
      console.log("ERRO ACOMPANHAMENTO:", error?.code, error?.message);
      setErro("Não foi possível carregar os serviços. Verifique a conexão.");
    });
  }, [usuario]);

  const lista = useMemo(() => {
    const todos = ags ?? [];
    const emAberto = (a) => [STATUS_AGENDAMENTO.AGENDADO, STATUS_AGENDAMENTO.EM_ANDAMENTO].includes(a.status);
    if (filtro === "todos") return todos;
    if (filtro === "ativos") return todos.filter(emAberto);
    if (filtro === "atrasados") return todos.filter((a) => estaAtrasado(a, servicos[a.servicoId]));
    return todos.filter((a) => a.status === filtro);
  }, [ags, filtro, servicos]);

  if (erro) return <Text style={styles.centro}>{erro}</Text>;
  if (!ags) return <ActivityIndicator style={styles.centro} />;

  return (
    <View style={styles.container}>
      <View style={styles.filtros}>
        <FormSelecao label="Mostrar" opcoes={FILTROS} valor={filtro} onChange={setFiltro} />
      </View>
      <FlatList
        data={lista}
        keyExtractor={(a) => a.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.centro}>Nenhum serviço neste filtro.</Text>}
        renderItem={({ item }) => {
          const servico = servicos[item.servicoId];
          const atrasado = estaAtrasado(item, servico);
          return (
            <Card style={styles.card} onPress={() => navigation.navigate("DetalheAgendamento", { agendamentoId: item.id })}>
              <Card.Title title={servico?.nome ?? "Serviço"} subtitle={formatarDataHora(item.inicioPrevisto)} />
              <Card.Content>
                <Text>Responsável: {nomes[item.executorId] ?? "-"}</Text>
                <Text>Cliente: {item.cliente.nome}</Text>
                {item.execucao?.tempoRealMin != null && (
                  <Text>Tempo real: {formatarDuracao(item.execucao.tempoRealMin)}</Text>
                )}
                <View style={styles.chips}>
                  <Chip compact>{ROTULOS_STATUS[item.status] ?? item.status}</Chip>
                  {atrasado && <Chip compact icon="clock-alert-outline" style={styles.atraso}>Atrasado</Chip>}
                </View>
              </Card.Content>
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filtros: { padding: 16, paddingBottom: 0 },
  lista: { padding: 16, paddingBottom: 32 },
  card: { marginBottom: 12 },
  chips: { flexDirection: "row", gap: 8, marginTop: 8 },
  atraso: { backgroundColor: "#FFDAD6" },
  centro: { textAlign: "center", marginTop: 48 },
});
