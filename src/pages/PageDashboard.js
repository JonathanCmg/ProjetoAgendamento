import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Card, Text } from "react-native-paper";
import { useSelector } from "react-redux";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { idsEmConflito } from "../models/agendamentoRegras";
import { estaAtrasado } from "../models/execucaoRegras";
import { observarAgendamentos } from "../services/agendamentoService";
import { listarFuncionarios } from "../services/funcionarioService";
import { listarServicos } from "../services/servicoService";
import { fimDoDia } from "../utils/formatarData";

function Indicador({ titulo, valor, destaque }) {
  return (
    <Card style={[styles.card, destaque && styles.destaque]}>
      <Card.Content>
        <Text variant="headlineMedium">{valor}</Text>
        <Text variant="bodyMedium">{titulo}</Text>
      </Card.Content>
    </Card>
  );
}

export default function PageDashboard() {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const empresa = useSelector((state) => state.usuarioLogado.empresa);
  const [ags, setAgs] = useState(null);
  const [servicos, setServicos] = useState({});
  const [qtdFuncionarios, setQtdFuncionarios] = useState(0);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    Promise.all([listarServicos(usuario.empresaId), listarFuncionarios(usuario.empresaId)])
      .then(([svs, funcs]) => {
        setServicos(Object.fromEntries(svs.map((s) => [s.getId(), s])));
        setQtdFuncionarios(funcs.filter((f) => f.ativo).length);
      })
      .catch((error) => console.log("ERRO DASHBOARD:", error?.code, error?.message));
    return observarAgendamentos(usuario.empresaId, setAgs, (error) => {
      console.log("ERRO DASHBOARD:", error?.code, error?.message);
      setErro("Não foi possível carregar os dados. Verifique a conexão.");
    });
  }, [usuario]);

  if (erro) return <Text style={styles.erro}>{erro}</Text>;
  if (!ags) return <ActivityIndicator style={styles.erro} />;

  const limiteHoje = fimDoDia(new Date());
  const ativos = ags.filter((a) => [STATUS_AGENDAMENTO.AGENDADO, STATUS_AGENDAMENTO.EM_ANDAMENTO].includes(a.status));
  const hoje = ativos.filter((a) => a.inicioPrevisto && a.inicioPrevisto <= limiteHoje);
  const atrasados = ativos.filter((a) => estaAtrasado(a, servicos[a.servicoId]));
  const conflitos = idsEmConflito(ags).size;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="headlineSmall">Olá, {usuario.nome}!</Text>
      <Text variant="bodyMedium" style={styles.subtitulo}>{empresa?.nome}</Text>
      <View style={styles.grade}>
        <Indicador titulo="Para hoje" valor={hoje.length} />
        <Indicador titulo="Em andamento" valor={ags.filter((a) => a.status === STATUS_AGENDAMENTO.EM_ANDAMENTO).length} />
        <Indicador titulo="Atrasados" valor={atrasados.length} destaque={atrasados.length > 0} />
        <Indicador titulo="Conflitos de horário" valor={conflitos} destaque={conflitos > 0} />
        <Indicador titulo="Concluídos" valor={ags.filter((a) => a.status === STATUS_AGENDAMENTO.CONCLUIDO).length} />
        <Indicador titulo="Cancelados" valor={ags.filter((a) => a.status === STATUS_AGENDAMENTO.CANCELADO).length} />
        <Indicador titulo="Funcionários ativos" valor={qtdFuncionarios} />
        <Indicador titulo="Serviços cadastrados" valor={Object.keys(servicos).length} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48 },
  subtitulo: { marginBottom: 16 },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: { width: "47%" },
  destaque: { backgroundColor: "#FFDAD6" },
  erro: { textAlign: "center", marginTop: 48 },
});
