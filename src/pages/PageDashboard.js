import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Avatar, Card, Text } from "react-native-paper";
import { useSelector } from "react-redux";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { idsEmConflito } from "../models/agendamentoRegras";
import { estaAtrasado } from "../models/execucaoRegras";
import { observarAgendamentos } from "../services/agendamentoService";
import { listarFuncionarios } from "../services/funcionarioService";
import { listarServicos } from "../services/servicoService";
import { fimDoDia } from "../utils/formatarData";

function Indicador({ titulo, valor, icon, destaque }) {
  return (
    <Card style={[styles.card, destaque && styles.destaque]}>
      <Card.Content>
        <Avatar.Icon
          size={38}
          icon={icon}
          style={[styles.icone, destaque && styles.iconeDestaque]}
        />
        <Text variant="headlineMedium" style={[styles.valor, destaque && styles.valorDestaque]}>{valor}</Text>
        <Text variant="bodySmall" style={styles.rotulo}>{titulo}</Text>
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
      <View style={styles.cabecalho}>
        <View style={styles.cabecalhoTexto}>
          <Text variant="labelLarge" style={styles.saudacao}>PAINEL DE CONTROLE</Text>
          <Text variant="headlineSmall" style={styles.titulo}>Olá, {usuario.nome}!</Text>
          <Text variant="bodyMedium" style={styles.subtitulo}>{empresa?.nome}</Text>
        </View>
        <Avatar.Icon size={52} icon="view-dashboard-outline" style={styles.iconeCabecalho} />
      </View>
      <Text variant="titleMedium" style={styles.tituloResumo}>Resumo geral</Text>
      <View style={styles.grade}>
        <Indicador titulo="Para hoje" valor={hoje.length} icon="calendar-today" />
        <Indicador titulo="Em andamento" valor={ags.filter((a) => a.status === STATUS_AGENDAMENTO.EM_ANDAMENTO).length} icon="progress-clock" />
        <Indicador titulo="Atrasados" valor={atrasados.length} icon="clock-alert-outline" destaque={atrasados.length > 0} />
        <Indicador titulo="Conflitos de horário" valor={conflitos} icon="calendar-alert" destaque={conflitos > 0} />
        <Indicador titulo="Concluídos" valor={ags.filter((a) => a.status === STATUS_AGENDAMENTO.CONCLUIDO).length} icon="check-circle-outline" />
        <Indicador titulo="Cancelados" valor={ags.filter((a) => a.status === STATUS_AGENDAMENTO.CANCELADO).length} icon="close-circle-outline" />
        <Indicador titulo="Funcionários ativos" valor={qtdFuncionarios} icon="account-group-outline" />
        <Indicador titulo="Serviços cadastrados" valor={Object.keys(servicos).length} icon="briefcase-outline" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48 },
  cabecalho: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#E2F2EF", borderRadius: 20, padding: 20, marginBottom: 24 },
  cabecalhoTexto: { flex: 1, paddingRight: 12 },
  saudacao: { color: "#176B62", letterSpacing: 1, marginBottom: 4 },
  titulo: { fontWeight: "700" },
  subtitulo: { color: "#52666D", marginTop: 4 },
  iconeCabecalho: { backgroundColor: "#C9EEE7" },
  tituloResumo: { fontWeight: "700", marginBottom: 12 },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: { width: "48%", borderRadius: 18, backgroundColor: "#FFFFFF" },
  icone: { backgroundColor: "#E2F2EF", marginBottom: 10 },
  valor: { fontWeight: "700", marginBottom: 2 },
  rotulo: { color: "#52666D", minHeight: 36 },
  destaque: { backgroundColor: "#FFF1EF" },
  iconeDestaque: { backgroundColor: "#FFDAD6" },
  valorDestaque: { color: "#BA1A1A" },
  erro: { textAlign: "center", marginTop: 48 },
});
