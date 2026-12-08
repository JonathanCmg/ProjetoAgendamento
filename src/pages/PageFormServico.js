import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Button, IconButton, Switch, Text, TextInput } from "react-native-paper";
import { useSelector } from "react-redux";
import Servico from "../models/Servico";
import ServicoRepository from "../repositories/ServicoRepository";
import { salvarServico } from "../services/servicoService";

export default function PageFormServico({ route, navigation }) {
  const servicoId = route.params?.servicoId;
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [servico, setServico] = useState(new Servico());
  const [duracao, setDuracao] = useState("");
  const [prazo, setPrazo] = useState("");
  const [novaTarefa, setNovaTarefa] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: servicoId ? "Editar serviço" : "Novo serviço" });
    (async () => {
      if (!servicoId) return;
      const s = await new ServicoRepository(usuario.empresaId).buscarId(servicoId);
      if (!s) return navigation.goBack();
      setServico(s);
      setDuracao(String(s.duracaoEstimadaMin || ""));
      setPrazo(String(s.prazoMaximoMin || ""));
    })().catch(() => Alert.alert("Erro", "Não foi possível carregar os dados."));
  }, [servicoId]);

  const mudar = (campo, valor) => setServico(new Servico({ ...servico, [campo]: valor, id: servico.getId() }));

  function adicionarTarefa() {
    if (!novaTarefa.trim()) return;
    mudar("tarefas", [...servico.tarefas, { titulo: novaTarefa.trim() }]);
    setNovaTarefa("");
  }

  async function salvar() {
    setSalvando(true);
    try {
      servico.duracaoEstimadaMin = parseInt(duracao, 10) || 0;
      servico.prazoMaximoMin = parseInt(prazo, 10) || 0;
      await salvarServico(usuario, servico);
      navigation.goBack();
    } catch (error) {
      console.log("ERRO SALVAR SERVICO:", error?.code, error?.message);
      Alert.alert("Atenção", error?.code ? "Não foi possível salvar. Verifique a conexão." : error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TextInput label="Nome *" mode="outlined" value={servico.nome} onChangeText={(t) => mudar("nome", t)} style={styles.campo} />
        <TextInput label="Descrição" mode="outlined" multiline value={servico.descricao} onChangeText={(t) => mudar("descricao", t)} style={styles.campo} />
        <TextInput label="Duração estimada (minutos) *" mode="outlined" value={duracao} onChangeText={setDuracao} keyboardType="numeric" style={styles.campo} />
        <TextInput label="Prazo máximo de execução (minutos)" mode="outlined" value={prazo} onChangeText={setPrazo} keyboardType="numeric" style={styles.campo} />
        <TextInput label="Informações adicionais" mode="outlined" multiline value={servico.informacoesAdicionais} onChangeText={(t) => mudar("informacoesAdicionais", t)} style={styles.campo} />

        <View style={styles.linha}>
          <Text>Exigir descrição ao finalizar</Text>
          <Switch value={servico.exigeDescricao} onValueChange={(v) => mudar("exigeDescricao", v)} />
        </View>
        <View style={styles.linha}>
          <Text>Exigir fotografia ao finalizar</Text>
          <Switch value={servico.exigeFotos} onValueChange={(v) => mudar("exigeFotos", v)} />
        </View>

        <Text variant="labelLarge">Tarefas personalizadas</Text>
        {servico.tarefas.map((t, i) => (
          <View key={i} style={styles.linha}>
            <Text style={styles.flex}>• {t.titulo}</Text>
            <IconButton icon="close" size={18} onPress={() => mudar("tarefas", servico.tarefas.filter((_, j) => j !== i))} />
          </View>
        ))}
        <TextInput label="Nova tarefa" mode="outlined" value={novaTarefa} onChangeText={setNovaTarefa}
          right={<TextInput.Icon icon="plus" onPress={adicionarTarefa} />} onSubmitEditing={adicionarTarefa} style={styles.campo} />

        <Button mode="contained" onPress={salvar} loading={salvando} disabled={salvando} style={styles.botao}>Salvar</Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16, paddingBottom: 48 },
  campo: { marginBottom: 12 },
  linha: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  botao: { marginTop: 8 },
});
