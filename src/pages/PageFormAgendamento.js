import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { Button, Card, TextInput } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import FormSelecao from "../components/FormSelecao";
import { PERFIS } from "../models/perfis";
import Agendamento from "../models/Agendamento";
import { fimPrevisto } from "../models/agendamentoRegras";
import AgendamentoRepository from "../repositories/AgendamentoRepository";
import { salvarAgendamento } from "../services/agendamentoService";
import { listarFuncionarios } from "../services/funcionarioService";
import { listarServicos } from "../services/servicoService";
import CampoDataHora from "../components/CampoDataHora";
import ClimaAgendamento from "../components/ClimaAgendamento";
import CorpoCartao from "../components/CorpoCartao";
import InfoLinha from "../components/InfoLinha";
import TituloSecao from "../components/TituloSecao";
import { mascararCep, mascararCpf, mascararTelefone } from "../utils/mascaras";

export default function PageFormAgendamento({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const agendamentoId = route.params?.agendamentoId;
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [ag, setAg] = useState(new Agendamento());
  const [servicos, setServicos] = useState([]);
  const [funcionarios, setFuncionarios] = useState([]);
  const [data, setData] = useState(null);
  const [hora, setHora] = useState(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: agendamentoId ? "Editar / reagendar" : "Novo agendamento" });
    (async () => {
      setServicos(await listarServicos(usuario.empresaId));
      setFuncionarios((await listarFuncionarios(usuario.empresaId)).filter((f) => f.ativo));
      if (!agendamentoId) return;
      const existente = await new AgendamentoRepository(usuario.empresaId).buscarId(agendamentoId);
      if (!existente) return navigation.goBack();
      setAg(existente);
      setData(existente.inicioPrevisto);
      setHora(existente.inicioPrevisto);
    })().catch(() => Alert.alert("Erro", "Não foi possível carregar os dados."));
  }, [agendamentoId]);

  const mudar = (campo, valor) => setAg(Object.assign(Object.create(Object.getPrototypeOf(ag)), ag, { [campo]: valor }));
  const mudarAninhado = (grupo, campo, valor) => mudar(grupo, { ...ag[grupo], [campo]: valor });

  const servico = servicos.find((s) => s.getId() === ag.servicoId);

  const candidatos = funcionarios.filter((f) => f.perfil !== PERFIS.AGENDADOR);

  async function salvar() {
    setSalvando(true);
    try {
      const inicio = data && hora ? new Date(data.getFullYear(), data.getMonth(), data.getDate(), hora.getHours(), hora.getMinutes()) : null;
      ag.inicioPrevisto = inicio;
      ag.fimPrevisto = inicio && servico ? fimPrevisto(inicio, servico) : null;
      await salvarAgendamento(usuario, ag);
      navigation.goBack();
    } catch (error) {
      console.log("ERRO SALVAR AGENDAMENTO:", error?.code, error?.message);
      Alert.alert("Atenção", error?.code ? "Não foi possível salvar. Verifique a conexão." : error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 48 + insets.bottom }]} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <CorpoCartao>
            <TituloSecao icone="wrench-outline" texto="Serviço e responsável" />
            <FormSelecao label="Serviço *" opcoes={servicos.map((s) => ({ id: s.getId(), nome: s.nome }))}
              valor={ag.servicoId} onChange={(id) => setAg(Object.assign(Object.create(Object.getPrototypeOf(ag)), ag, { servicoId: id, executorId: null }))}
              vazio="Cadastre um serviço primeiro." />
            {!!ag.servicoId && (
              <FormSelecao label="Funcionário responsável *" opcoes={candidatos.map((f) => ({ id: f.getId(), nome: f.nome }))}
                valor={ag.executorId} onChange={(id) => mudar("executorId", id)}
                vazio="Cadastre um funcionário executor primeiro." />
            )}
          </CorpoCartao>
        </Card>

        <Card style={styles.card}>
          <CorpoCartao>
            <TituloSecao icone="calendar-clock" texto="Data e horário" />
            <CampoDataHora label="Data *" modo="date" valor={data} onChange={setData} minimo={agendamentoId ? undefined : new Date()} />
            <CampoDataHora label="Hora *" modo="time" valor={hora} onChange={setHora} />
            {!!servico && (
              <InfoLinha icone="timer-outline" texto={`Duração prevista: ${servico.duracaoEstimadaMin} min (o término é calculado automaticamente)`} />
            )}
          </CorpoCartao>
        </Card>

        <Card style={styles.card}>
          <CorpoCartao>
            <TituloSecao icone="account-outline" texto="Cliente" />
            <TextInput label="Nome do cliente *" mode="outlined" value={ag.cliente.nome} onChangeText={(t) => mudarAninhado("cliente", "nome", t)}
              left={<TextInput.Icon icon="account-outline" />} style={styles.campo} />
            <TextInput label="CPF do cliente" mode="outlined" value={ag.cliente.cpf} onChangeText={(t) => mudarAninhado("cliente", "cpf", mascararCpf(t))} keyboardType="numeric"
              left={<TextInput.Icon icon="card-account-details-outline" />} style={styles.campo} />
            <TextInput label="Telefone do cliente" mode="outlined" value={ag.cliente.telefone} onChangeText={(t) => mudarAninhado("cliente", "telefone", mascararTelefone(t))} keyboardType="phone-pad"
              left={<TextInput.Icon icon="phone-outline" />} style={styles.campo} />
          </CorpoCartao>
        </Card>

        <Card style={styles.card}>
          <CorpoCartao>
            <TituloSecao icone="map-marker-outline" texto="Endereço do serviço" />
            <TextInput label="CEP" mode="outlined" value={ag.endereco.cep} onChangeText={(t) => mudarAninhado("endereco", "cep", mascararCep(t))} keyboardType="numeric"
              left={<TextInput.Icon icon="mailbox-outline" />} style={styles.campo} />
            <TextInput label="Logradouro *" mode="outlined" value={ag.endereco.logradouro} onChangeText={(t) => mudarAninhado("endereco", "logradouro", t)}
              left={<TextInput.Icon icon="road-variant" />} style={styles.campo} />
            <TextInput label="Número" mode="outlined" value={ag.endereco.numero} onChangeText={(t) => mudarAninhado("endereco", "numero", t)}
              left={<TextInput.Icon icon="numeric" />} style={styles.campo} />
            <TextInput label="Cidade" mode="outlined" value={ag.endereco.cidade} onChangeText={(t) => mudarAninhado("endereco", "cidade", t)}
              left={<TextInput.Icon icon="city-variant-outline" />} style={styles.campo} />
            <ClimaAgendamento cidade={ag.endereco.cidade} data={data} />
          </CorpoCartao>
        </Card>

        <Card style={styles.card}>
          <CorpoCartao>
            <TituloSecao icone="note-text-outline" texto="Observações" />
            <TextInput label="Observações" mode="outlined" multiline value={ag.observacoes} onChangeText={(t) => mudar("observacoes", t)} style={styles.campo} />
          </CorpoCartao>
        </Card>

        <Button mode="contained" icon="content-save-outline" onPress={salvar} loading={salvando} disabled={salvando}
          contentStyle={styles.botaoConteudo} style={styles.botao}>
          Salvar
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16 },
  card: { marginBottom: 12 },
  campo: { marginBottom: 12 },
  botao: { marginTop: 4 },
  botaoConteudo: { paddingVertical: 6 },
});