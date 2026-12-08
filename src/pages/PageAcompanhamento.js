import { useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import CartaoServico from "../components/CartaoServico";
import EstadoVazio from "../components/EstadoVazio";
import FormSelecao from "../components/FormSelecao";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { estaAtrasado } from "../models/execucaoRegras";
import { observarAgendamentos } from "../services/agendamentoService";
import { listarFuncionarios } from "../services/funcionarioService";
import { listarServicos } from "../services/servicoService";
import { formatarDuracao } from "../utils/formatarData";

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
  const insets = useSafeAreaInsets();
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

  if (erro) return <EstadoVazio icone="wifi-off" texto={erro} />;
  if (!ags) return <ActivityIndicator style={styles.carregando} />;

  return (
    <View style={styles.container}>
      <View style={styles.filtros}>
        <FormSelecao label="Mostrar" opcoes={FILTROS} valor={filtro} onChange={setFiltro} />
      </View>
      <FlatList
        data={lista}
        keyExtractor={(a) => a.id}
        contentContainerStyle={[styles.lista, { paddingBottom: 32 + insets.bottom }]}
        ListEmptyComponent={<EstadoVazio icone="clipboard-check-outline" texto="Nenhum serviço neste filtro." />}
        renderItem={({ item }) => {
          const servico = servicos[item.servicoId];
          return (
            <CartaoServico
              titulo={servico?.nome ?? "Serviço"}
              horario={item.inicioPrevisto}
              status={item.status}
              atrasado={estaAtrasado(item, servico)}
              linhas={[
                { icone: "account-hard-hat", texto: `Responsável: ${nomes[item.executorId] ?? "-"}` },
                { icone: "account-outline", texto: item.cliente.nome ? `Cliente: ${item.cliente.nome}` : null },
                {
                  icone: "timer-outline",
                  texto: item.execucao?.tempoRealMin != null ? `Tempo real: ${formatarDuracao(item.execucao.tempoRealMin)}` : null,
                },
              ]}
              onPress={() => navigation.navigate("DetalheAgendamento", { agendamentoId: item.id })}
            />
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
  carregando: { marginTop: 48 },
});