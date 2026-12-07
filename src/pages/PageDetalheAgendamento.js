import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Chip, Divider, Text } from "react-native-paper";
import { useSelector } from "react-redux";
import ClimaServico from "../components/ClimaServico";
import FotosExecucao from "../components/FotosExecucao";
import MapaServico from "../components/MapaServico";
import { podeEditar } from "../models/agendamentoRegras";
import { estaAtrasado } from "../models/execucaoRegras";
import { PERMISSOES, temPermissao } from "../models/permissoes";
import UsuarioRepository from "../repositories/UsuarioRepository";
import { cancelarAgendamento, observarAgendamentos } from "../services/agendamentoService";
import { buscarServico } from "../services/execucaoService";
import { formatarDataHora, formatarDuracao, formatarEndereco, ROTULOS_STATUS } from "../utils/formatarData";
import { mensagemDeErro } from "../utils/tratarErro";

export default function PageDetalheAgendamento({ route, navigation }) {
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

  if (erro) return <Text style={styles.centro}>{erro}</Text>;
  if (!ag) return <ActivityIndicator style={styles.centro} />;

  const e = ag.execucao;
  const atrasado = estaAtrasado(ag, servico);
  const gerencia = temPermissao(usuario, PERMISSOES.GERENCIAR_AGENDAMENTOS) && podeEditar(ag);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="headlineSmall">{servico?.nome ?? "Serviço"}</Text>
      <View style={styles.chips}>
        <Chip>{ROTULOS_STATUS[ag.status] ?? ag.status}</Chip>
        {atrasado && <Chip icon="clock-alert-outline" style={styles.atraso}>Atrasado</Chip>}
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium">Agendamento</Text>
          <Text style={styles.linha}>Responsável: {executor}</Text>
          <Text>Início previsto: {formatarDataHora(ag.inicioPrevisto)}</Text>
          <Text>Fim previsto: {formatarDataHora(ag.fimPrevisto)}</Text>
          {!!servico?.prazoMaximoMin && <Text>Prazo máximo: {formatarDuracao(servico.prazoMaximoMin)}</Text>}
          <Text style={styles.linha}>Cliente: {ag.cliente.nome}</Text>
          {!!ag.cliente.telefone && <Text>Telefone: {ag.cliente.telefone}</Text>}
          {!!formatarEndereco(ag.endereco) && <Text style={styles.linha}>{formatarEndereco(ag.endereco)}</Text>}
          {!!ag.observacoes && <Text style={styles.linha}>Observações: {ag.observacoes}</Text>}
          {!!formatarEndereco(ag.endereco) && <MapaServico endereco={ag.endereco} />}
          {!!formatarEndereco(ag.endereco) && !!ag.inicioPrevisto && <ClimaServico endereco={ag.endereco} data={ag.inicioPrevisto} />}
        </Card.Content>
      </Card>

      {!!e && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium">Execução</Text>
            <Text style={styles.linha}>Início: {formatarDataHora(e.inicioReal)}</Text>
            <Text>Término: {formatarDataHora(e.fimReal)}</Text>
            {e.tempoRealMin != null && (
              <Text>
                Tempo real: {formatarDuracao(e.tempoRealMin)}
                {!!servico?.duracaoEstimadaMin && ` (estimado ${formatarDuracao(servico.duracaoEstimadaMin)})`}
              </Text>
            )}
            {!!e.observacoes && <Text style={styles.linha}>Observações: {e.observacoes}</Text>}
            {!!e.justificativaAtraso && <Text style={styles.linha}>Justificativa do atraso: {e.justificativaAtraso}</Text>}
            <FotosExecucao empresaId={usuario.empresaId} agendamentoId={agendamentoId} usuario={usuario} fotos={e.fotos ?? []} podeAdicionar={false} />
          </Card.Content>
        </Card>
      )}

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium">Histórico</Text>
          {ag.historico.length === 0 && <Text style={styles.linha}>Sem registros.</Text>}
          {[...ag.historico].reverse().map((h, i) => (
            <View key={i} style={styles.linha}>
              <Text variant="labelLarge">{formatarDataHora(h.em)}</Text>
              <Text>{h.texto}{h.porNome ? ` (${h.porNome})` : ""}</Text>
              {i < ag.historico.length - 1 && <Divider style={styles.divisor} />}
            </View>
          ))}
        </Card.Content>
      </Card>

      {gerencia && (
        <View>
          <Button mode="contained" icon="calendar-edit" onPress={() => navigation.navigate("FormAgendamento", { agendamentoId })} style={styles.botao}>
            Editar / reagendar
          </Button>
          <Button mode="outlined" icon="cancel" onPress={cancelar} style={styles.botao}>Cancelar agendamento</Button>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48 },
  chips: { flexDirection: "row", gap: 8, marginTop: 8, marginBottom: 12 },
  atraso: { backgroundColor: "#FFDAD6" },
  card: { marginBottom: 12 },
  linha: { marginTop: 8 },
  divisor: { marginTop: 8 },
  botao: { marginTop: 12 },
  centro: { textAlign: "center", marginTop: 48 },
});
