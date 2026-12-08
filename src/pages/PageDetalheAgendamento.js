import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Divider, Text, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CorpoCartao from "../components/CorpoCartao";
import { useSelector } from "react-redux";
import ChipStatus, { ChipAtrasado } from "../components/ChipStatus";
import ClimaServico from "../components/ClimaServico";
import EstadoVazio from "../components/EstadoVazio";
import FotosExecucao from "../components/FotosExecucao";
import InfoLinha from "../components/InfoLinha";
import MapaServico from "../components/MapaServico";
import TituloSecao from "../components/TituloSecao";
import { podeEditar } from "../models/agendamentoRegras";
import { estaAtrasado } from "../models/execucaoRegras";
import { PERMISSOES, temPermissao } from "../models/permissoes";
import UsuarioRepository from "../repositories/UsuarioRepository";
import { cancelarAgendamento, observarAgendamentos } from "../services/agendamentoService";
import { buscarServico } from "../services/execucaoService";
import { formatarDataHora, formatarDuracao, formatarEndereco } from "../utils/formatarData";
import { mensagemDeErro } from "../utils/tratarErro";

export default function PageDetalheAgendamento({ route, navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { agendamentoId } = route.params;
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [ag, setAg] = useState(null);
  const [servico, setServico] = useState(null);
  const [executor, setExecutor] = useState("-");
  const [erro, setErro] = useState(null);

  useEffect(() => {
    return observarAgendamentos(
      usuario.empresaId,
      (lista) => {
        const a = lista.find((x) => x.getId() === agendamentoId);
        if (a) setAg(a);
        else setErro("Agendamento não encontrado.");
      },
      (error) => {
        console.log("ERRO DETALHE AGENDAMENTO:", error?.code, error?.message);
        setErro("Não foi possível carregar o agendamento.");
      }
    );
  }, [usuario, agendamentoId]);

  useEffect(() => {
    if (!ag) return;
    buscarServico(usuario.empresaId, ag.servicoId).then(setServico).catch(() => {});
    new UsuarioRepository().buscarId(ag.executorId).then((u) => setExecutor(u?.nome ?? "-")).catch(() => {});
  }, [ag?.servicoId, ag?.executorId]);

  function cancelar() {
    Alert.alert("Cancelar agendamento", "Deseja cancelar este agendamento?", [
      { text: "Não", style: "cancel" },
      {
        text: "Cancelar agendamento",
        style: "destructive",
        onPress: () => cancelarAgendamento(usuario, agendamentoId).catch((e) => Alert.alert("Atenção", mensagemDeErro(e))),
      },
    ]);
  }

  if (erro) return <EstadoVazio icone="alert-circle-outline" texto={erro} />;
  if (!ag) return <ActivityIndicator style={styles.carregando} />;

  const e = ag.execucao;
  const atrasado = estaAtrasado(ag, servico);
  const gerencia = temPermissao(usuario, PERMISSOES.GERENCIAR_AGENDAMENTOS) && podeEditar(ag);

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 48 + insets.bottom }]}>
      <View style={[styles.cabecalho, { backgroundColor: colors.primary }]}>
        <Text variant="headlineSmall" style={styles.tituloCabecalho}>
          {servico?.nome ?? "Serviço"}
        </Text>
        <View style={styles.chips}>
          <ChipStatus status={ag.status} />
          {atrasado && <ChipAtrasado />}
        </View>
      </View>

      <Card style={styles.card}>
        <CorpoCartao>
          <TituloSecao icone="calendar-clock" texto="Agendamento" />
          <InfoLinha icone="account-hard-hat" texto={`Responsável: ${executor}`} />
          <InfoLinha icone="calendar-start" texto={`Início previsto: ${formatarDataHora(ag.inicioPrevisto)}`} />
          <InfoLinha icone="calendar-end" texto={`Fim previsto: ${formatarDataHora(ag.fimPrevisto)}`} />
          <InfoLinha icone="flag-outline" texto={servico?.prazoMaximoMin ? `Prazo máximo: ${formatarDuracao(servico.prazoMaximoMin)}` : null} />
          <InfoLinha icone="account-outline" texto={`Cliente: ${ag.cliente.nome}`} />
          <InfoLinha icone="phone-outline" texto={ag.cliente.telefone ? `Telefone: ${ag.cliente.telefone}` : null} />
          <InfoLinha icone="map-marker-outline" texto={formatarEndereco(ag.endereco)} />
          <InfoLinha icone="note-text-outline" texto={ag.observacoes ? `Observações: ${ag.observacoes}` : null} />
          {!!formatarEndereco(ag.endereco) && <MapaServico endereco={ag.endereco} />}
          {!!formatarEndereco(ag.endereco) && !!ag.inicioPrevisto && <ClimaServico endereco={ag.endereco} data={ag.inicioPrevisto} />}
        </CorpoCartao>
      </Card>

      {!!e && (
        <Card style={styles.card}>
          <CorpoCartao>
            <TituloSecao icone="clipboard-check-outline" texto="Execução" />
            <InfoLinha icone="play-circle-outline" texto={`Início: ${formatarDataHora(e.inicioReal)}`} />
            <InfoLinha icone="stop-circle-outline" texto={`Término: ${formatarDataHora(e.fimReal)}`} />
            <InfoLinha
              icone="timer-outline"
              texto={
                e.tempoRealMin != null
                  ? `Tempo real: ${formatarDuracao(e.tempoRealMin)}${servico?.duracaoEstimadaMin ? ` (estimado ${formatarDuracao(servico.duracaoEstimadaMin)})` : ""}`
                  : null
              }
            />
            <InfoLinha icone="note-text-outline" texto={e.observacoes ? `Observações: ${e.observacoes}` : null} />
            <InfoLinha icone="alert-circle-outline" texto={e.justificativaAtraso ? `Justificativa do atraso: ${e.justificativaAtraso}` : null} />
            <FotosExecucao empresaId={usuario.empresaId} agendamentoId={agendamentoId} usuario={usuario} fotos={e.fotos ?? []} podeAdicionar={false} />
          </CorpoCartao>
        </Card>
      )}

      <Card style={styles.card}>
        <CorpoCartao>
          <TituloSecao icone="history" texto="Histórico" />
          {ag.historico.length === 0 && <InfoLinha icone="information-outline" texto="Sem registros." />}
          {[...ag.historico].reverse().map((h, i) => (
            <View key={i} style={styles.registro}>
              <Text variant="labelLarge" style={{ color: colors.primary }}>{formatarDataHora(h.em)}</Text>
              <Text>{h.texto}{h.porNome ? ` (${h.porNome})` : ""}</Text>
              {i < ag.historico.length - 1 && <Divider style={styles.divisor} />}
            </View>
          ))}
        </CorpoCartao>
      </Card>

      {gerencia && (
        <View>
          <Button mode="contained" icon="calendar-edit" onPress={() => navigation.navigate("FormAgendamento", { agendamentoId })} style={styles.botao}>
            Editar / reagendar
          </Button>
          <Button mode="outlined" icon="cancel" textColor={colors.error} onPress={cancelar} style={styles.botao}>
            Cancelar agendamento
          </Button>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48 },
  cabecalho: { padding: 20, borderRadius: 20, marginBottom: 12 },
  tituloCabecalho: { color: "#FFFFFF", fontWeight: "700" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  card: { marginBottom: 12 },
  registro: { marginTop: 10 },
  divisor: { marginTop: 10 },
  botao: { marginTop: 12 },
  carregando: { marginTop: 48 },
});