import { useCallback, useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Chip, Divider, Text, TextInput } from "react-native-paper";
import { useSelector } from "react-redux";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { estaAtrasado } from "../models/execucaoRegras";
import {
  buscarAgendamento,
  buscarServico,
  finalizarServico,
  iniciarServico,
  registrarNaExecucao,
} from "../services/execucaoService";
import { formatarDataHora, formatarDuracao, formatarEndereco, ROTULOS_STATUS } from "../utils/formatarData";
import FotosExecucao from "../components/FotosExecucao";
import MapaServico from "../components/MapaServico";

function mensagemDeErro(error) {
  // Erros das regras (Error simples) têm texto próprio; erros do Firebase têm `code`.
  return error?.code ? "Não foi possível concluir a operação. Verifique a conexão e tente novamente." : error.message;
}

export default function PageDetalheServico({ route }) {
  const { agendamentoId } = route.params;
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);

  const [agendamento, setAgendamento] = useState(null);
  const [servico, setServico] = useState(null);
  const [observacoes, setObservacoes] = useState("");
  const [justificativa, setJustificativa] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const [agora, setAgora] = useState(new Date());

  const carregar = useCallback(async () => {
    try {
      setErro(null);
      const ag = await buscarAgendamento(usuario.empresaId, agendamentoId);
      if (!ag) {
        setErro("Serviço não encontrado.");
        return;
      }
      setAgendamento(ag);
      setServico(await buscarServico(usuario.empresaId, ag.servicoId));
      setObservacoes(ag.execucao?.observacoes ?? "");
      setJustificativa(ag.execucao?.justificativaAtraso ?? "");
    } catch (error) {
      console.log("ERRO DETALHE SERVICO:", error?.code, error?.message);
      setErro("Não foi possível carregar o serviço. Verifique a conexão e tente novamente.");
    } finally {
      setCarregando(false);
    }
  }, [usuario, agendamentoId]);

  // Recarrega só o agendamento (fotos), sem apagar o que o executor está digitando.
  async function recarregarAgendamento() {
    const ag = await buscarAgendamento(usuario.empresaId, agendamentoId);
    if (ag) setAgendamento(ag);
  }

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Atualiza o "há X min" e o atraso enquanto o serviço está em andamento.
  useEffect(() => {
    if (agendamento?.status !== STATUS_AGENDAMENTO.EM_ANDAMENTO) return;
    const id = setInterval(() => setAgora(new Date()), 30000);
    return () => clearInterval(id);
  }, [agendamento?.status]);

  async function executar(acao) {
    setSalvando(true);
    try {
      await acao();
      await carregar();
    } catch (error) {
      console.log("ERRO EXECUCAO:", error?.code, error?.message);
      Alert.alert("Atenção", mensagemDeErro(error));
    } finally {
      setSalvando(false);
    }
  }

  function confirmar(titulo, mensagem, acao) {
    Alert.alert(titulo, mensagem, [
      { text: "Cancelar", style: "cancel" },
      { text: "Confirmar", onPress: acao },
    ]);
  }

  const iniciar = () =>
    confirmar("Iniciar serviço", "O horário de início será registrado agora.", () =>
      executar(() => iniciarServico(usuario.empresaId, agendamentoId, usuario))
    );

  const finalizar = () =>
    confirmar("Finalizar serviço", "O horário de término será registrado agora.", () =>
      executar(() =>
        finalizarServico(usuario.empresaId, agendamentoId, usuario, {
          observacoes,
          justificativaAtraso: justificativa,
        })
      )
    );

  const salvarRegistro = () =>
    executar(async () => {
      await registrarNaExecucao(usuario.empresaId, agendamentoId, usuario, {
        observacoes,
        justificativaAtraso: justificativa,
      });
      Alert.alert("Pronto", "Informações salvas.");
    });

  // RF45: rota até o endereço no app de mapas do celular (sem chave de API).
  function abrirRota() {
    const { lat, lng } = agendamento.endereco;
    const destino = lat != null && lng != null ? `${lat},${lng}` : formatarEndereco(agendamento.endereco);
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`);
  }

  if (carregando) return <ActivityIndicator style={styles.centro} />;
  if (erro) {
    return (
      <View style={styles.centro}>
        <Text variant="bodyLarge" style={styles.textoCentro}>
          {erro}
        </Text>
        <Button mode="contained" onPress={carregar} style={styles.botao}>
          Tentar novamente
        </Button>
      </View>
    );
  }

  const { status, execucao } = agendamento;
  const emAndamento = status === STATUS_AGENDAMENTO.EM_ANDAMENTO;
  const concluido = status === STATUS_AGENDAMENTO.CONCLUIDO;
  const podeRegistrar = !!execucao && status !== STATUS_AGENDAMENTO.CANCELADO; // RF32: durante ou após
  const atrasado = estaAtrasado(agendamento, servico, agora);
  const minutosEmAndamento = emAndamento
    ? Math.max(0, Math.round((agora - execucao.inicioReal) / 60000))
    : null;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text variant="headlineSmall">{servico?.nome ?? "Serviço"}</Text>
        <View style={styles.chips}>
          <Chip>{ROTULOS_STATUS[status] ?? status}</Chip>
          {atrasado && (
            <Chip icon="clock-alert-outline" style={styles.chipAtraso}>
              Atrasado
            </Chip>
          )}
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium">Agendamento</Text>
            <Text style={styles.linha}>Início previsto: {formatarDataHora(agendamento.inicioPrevisto)}</Text>
            <Text>Fim previsto: {formatarDataHora(agendamento.fimPrevisto)}</Text>
            {!!servico?.duracaoEstimadaMin && <Text>Duração estimada: {formatarDuracao(servico.duracaoEstimadaMin)}</Text>}
            {!!servico?.prazoMaximoMin && <Text>Prazo máximo: {formatarDuracao(servico.prazoMaximoMin)}</Text>}
            {!!agendamento.cliente?.nome && <Text style={styles.linha}>Cliente: {agendamento.cliente.nome}</Text>}
            {!!agendamento.cliente?.telefone && <Text>Telefone: {agendamento.cliente.telefone}</Text>}
            {!!formatarEndereco(agendamento.endereco) && <Text style={styles.linha}>{formatarEndereco(agendamento.endereco)}</Text>}
            {!!formatarEndereco(agendamento.endereco) && <MapaServico endereco={agendamento.endereco} />}
            {!!formatarEndereco(agendamento.endereco) && (
              <Button icon="map-marker-outline" mode="outlined" onPress={abrirRota} style={styles.botao}>
                Abrir rota no mapa
              </Button>
            )}
          </Card.Content>
        </Card>

        {(!!servico?.descricao || !!servico?.informacoesAdicionais || !!agendamento.observacoes || servico?.tarefas?.length > 0) && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium">Detalhes do serviço</Text>
              {!!servico?.descricao && <Text style={styles.linha}>{servico.descricao}</Text>}
              {!!servico?.informacoesAdicionais && <Text style={styles.linha}>{servico.informacoesAdicionais}</Text>}
              {servico?.tarefas?.length > 0 && (
                <View style={styles.linha}>
                  {servico.tarefas.map((t, i) => (
                    <Text key={i}>• {t.titulo}</Text>
                  ))}
                </View>
              )}
              {!!agendamento.observacoes && (
                <>
                  <Divider style={styles.divisor} />
                  <Text variant="labelLarge">Observações do agendador</Text>
                  <Text>{agendamento.observacoes}</Text>
                </>
              )}
            </Card.Content>
          </Card>
        )}

        {!!execucao && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium">Execução</Text>
              <Text style={styles.linha}>Início: {formatarDataHora(execucao.inicioReal)}</Text>
              {emAndamento && <Text>Em andamento há {formatarDuracao(minutosEmAndamento)}</Text>}
              {concluido && (
                <>
                  <Text>Término: {formatarDataHora(execucao.fimReal)}</Text>
                  <Text>Tempo real: {formatarDuracao(execucao.tempoRealMin)}</Text>
                </>
              )}
              <FotosExecucao
                empresaId={usuario.empresaId}
                agendamentoId={agendamentoId}
                usuario={usuario}
                fotos={execucao.fotos ?? []}
                podeAdicionar={status !== STATUS_AGENDAMENTO.CANCELADO}
                onAlterado={recarregarAgendamento}
              />
            </Card.Content>
          </Card>
        )}

        {podeRegistrar && (
          <View>
            <TextInput
              label="Descrição / observações"
              mode="outlined"
              multiline
              numberOfLines={4}
              value={observacoes}
              onChangeText={setObservacoes}
              style={styles.campo}
            />
            {(atrasado || !!justificativa) && (
              <TextInput
                label="Justificativa do atraso"
                mode="outlined"
                multiline
                numberOfLines={3}
                value={justificativa}
                onChangeText={setJustificativa}
                style={styles.campo}
              />
            )}
            <Button mode="outlined" onPress={salvarRegistro} disabled={salvando} style={styles.botao}>
              Salvar informações
            </Button>
          </View>
        )}

        {status === STATUS_AGENDAMENTO.AGENDADO && (
          <Button mode="contained" icon="play" onPress={iniciar} loading={salvando} disabled={salvando} style={styles.botaoPrincipal}>
            Iniciar serviço
          </Button>
        )}
        {emAndamento && (
          <Button mode="contained" icon="check" onPress={finalizar} loading={salvando} disabled={salvando} style={styles.botaoPrincipal}>
            Finalizar serviço
          </Button>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16, paddingBottom: 48 },
  chips: { flexDirection: "row", gap: 8, marginTop: 8, marginBottom: 12 },
  chipAtraso: { backgroundColor: "#FFDAD6" },
  card: { marginBottom: 12 },
  linha: { marginTop: 8 },
  divisor: { marginVertical: 12 },
  campo: { marginBottom: 12 },
  botao: { marginTop: 12 },
  botaoPrincipal: { marginTop: 16, paddingVertical: 4 },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  textoCentro: { textAlign: "center" },
});