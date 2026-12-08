import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Card, Text, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CorpoCartao from "../components/CorpoCartao";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import EstadoVazio from "../components/EstadoVazio";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { idsEmConflito } from "../models/agendamentoRegras";
import { estaAtrasado } from "../models/execucaoRegras";
import { observarAgendamentos } from "../services/agendamentoService";
import { listarFuncionarios } from "../services/funcionarioService";
import { listarServicos } from "../services/servicoService";
import { coresStatus } from "../theme/tema";
import { fimDoDia } from "../utils/formatarData";

function Indicador({ titulo, valor, icone, cor, destaque }) {
  const { colors } = useTheme();
  return (
    <Card style={[styles.card, destaque && { backgroundColor: colors.errorContainer }]}>
      <CorpoCartao>
        <View style={[styles.icone, { backgroundColor: cor + "22" }]}>
          <MaterialCommunityIcons name={icone} size={22} color={cor} />
        </View>
        <Text variant="headlineMedium" style={styles.valor}>
          {valor}
        </Text>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {titulo}
        </Text>
      </CorpoCartao>
    </Card>
  );
}

export default function PageDashboard() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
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

  if (erro) return <EstadoVazio icone="wifi-off" texto={erro} />;
  if (!ags) return <ActivityIndicator style={styles.carregando} />;

  const limiteHoje = fimDoDia(new Date());
  const ativos = ags.filter((a) => [STATUS_AGENDAMENTO.AGENDADO, STATUS_AGENDAMENTO.EM_ANDAMENTO].includes(a.status));
  const hoje = ativos.filter((a) => a.inicioPrevisto && a.inicioPrevisto <= limiteHoje);
  const atrasados = ativos.filter((a) => estaAtrasado(a, servicos[a.servicoId]));
  const conflitos = idsEmConflito(ags).size;

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 48 + insets.bottom }]}>
      <View style={[styles.banner, { backgroundColor: colors.primary }]}>
        <Text variant="headlineSmall" style={styles.saudacao}>
          Olá, {usuario.nome}!
        </Text>
        <Text variant="bodyMedium" style={styles.empresa}>
          {empresa?.nome}
        </Text>
      </View>

      <View style={styles.grade}>
        <Indicador titulo="Para hoje" valor={hoje.length} icone="calendar-today" cor={coresStatus.agendado.barra} />
        <Indicador
          titulo="Em andamento"
          valor={ags.filter((a) => a.status === STATUS_AGENDAMENTO.EM_ANDAMENTO).length}
          icone="progress-clock"
          cor={coresStatus.em_andamento.barra}
        />
        <Indicador titulo="Atrasados" valor={atrasados.length} icone="clock-alert-outline" cor={coresStatus.atrasado.barra} destaque={atrasados.length > 0} />
        <Indicador titulo="Conflitos de horário" valor={conflitos} icone="calendar-alert" cor={coresStatus.atrasado.barra} destaque={conflitos > 0} />
        <Indicador
          titulo="Concluídos"
          valor={ags.filter((a) => a.status === STATUS_AGENDAMENTO.CONCLUIDO).length}
          icone="check-circle-outline"
          cor={coresStatus.concluido.barra}
        />
        <Indicador
          titulo="Cancelados"
          valor={ags.filter((a) => a.status === STATUS_AGENDAMENTO.CANCELADO).length}
          icone="close-circle-outline"
          cor={coresStatus.cancelado.barra}
        />
        <Indicador titulo="Funcionários ativos" valor={qtdFuncionarios} icone="account-group-outline" cor={colors.primary} />
        <Indicador titulo="Serviços cadastrados" valor={Object.keys(servicos).length} icone="wrench-outline" cor={colors.secondary} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48 },
  banner: { padding: 20, borderRadius: 20, marginBottom: 16 },
  saudacao: { color: "#FFFFFF", fontWeight: "700" },
  empresa: { color: "#CDEBE7", marginTop: 2 },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: { width: "47.5%" },
  icone: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  valor: { fontWeight: "700" },
  carregando: { marginTop: 48 },
});