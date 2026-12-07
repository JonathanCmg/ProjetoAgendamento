import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Chip, Text } from "react-native-paper";
import { useSelector } from "react-redux";
import { podeEditar } from "../models/agendamentoRegras";
import { cancelarAgendamento, observarAgendamentos } from "../services/agendamentoService";
import { listarFuncionarios } from "../services/funcionarioService";
import { listarServicos } from "../services/servicoService";
import { formatarDataHora, formatarEndereco, ROTULOS_STATUS } from "../utils/formatarData";

export default function PageAgendamentos({ navigation }) {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [lista, setLista] = useState([]);
  const [servicos, setServicos] = useState({});
  const [nomes, setNomes] = useState({});
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    Promise.all([listarServicos(usuario.empresaId), listarFuncionarios(usuario.empresaId)])
      .then(([svs, funcs]) => {
        setServicos(Object.fromEntries(svs.map((s) => [s.getId(), s.nome])));
        setNomes(Object.fromEntries(funcs.map((f) => [f.getId(), f.nome])));
      })
      .catch((error) => console.log("ERRO NOMES:", error?.code, error?.message));
    return observarAgendamentos(
      usuario.empresaId,
      (ags) => { setLista(ags); setErro(null); setCarregando(false); },
      (error) => { console.log("ERRO AGENDAMENTOS:", error?.code, error?.message); setErro("Não foi possível carregar os agendamentos."); setCarregando(false); }
    );
  }, [usuario]);

  function cancelar(ag) {
    Alert.alert("Cancelar agendamento", "Deseja cancelar este agendamento?", [
      { text: "Não", style: "cancel" },
      {
        text: "Cancelar agendamento",
        style: "destructive",
        onPress: async () => {
          try {
            await cancelarAgendamento(usuario, ag.getId());
          } catch (error) {
            Alert.alert("Atenção", error.message);
          }
        },
      },
    ]);
  }

  if (carregando) return <ActivityIndicator style={styles.centro} />;

  return (
    <View style={styles.container}>
      <Button mode="contained" icon="plus" onPress={() => navigation.navigate("FormAgendamento")} style={styles.botao}>
        Novo agendamento
      </Button>
      {!!erro && <Text style={styles.erro}>{erro}</Text>}
      <FlatList
        data={lista}
        keyExtractor={(a) => a.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.erro}>Nenhum agendamento.</Text>}
        renderItem={({ item }) => (
          <Card style={styles.card} onPress={() => navigation.navigate("DetalheAgendamento", { agendamentoId: item.id })}>
            <Card.Title title={servicos[item.servicoId] ?? "Serviço"} subtitle={formatarDataHora(item.inicioPrevisto)} />
            <Card.Content>
              <Text>Cliente: {item.cliente.nome}</Text>
              <Text>Responsável: {nomes[item.executorId] ?? "-"}</Text>
              {!!formatarEndereco(item.endereco) && <Text>{formatarEndereco(item.endereco)}</Text>}
              <Chip compact style={styles.chip}>{ROTULOS_STATUS[item.status] ?? item.status}</Chip>
            </Card.Content>
            {podeEditar(item) && (
              <Card.Actions>
                <Button onPress={() => navigation.navigate("FormAgendamento", { agendamentoId: item.id })}>Reagendar / editar</Button>
                <Button onPress={() => cancelar(item)}>Cancelar</Button>
              </Card.Actions>
            )}
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  botao: { margin: 16, marginBottom: 0 },
  lista: { padding: 16, paddingBottom: 32 },
  card: { marginBottom: 12 },
  chip: { alignSelf: "flex-start", marginTop: 8 },
  centro: { flex: 1, justifyContent: "center" },
  erro: { textAlign: "center", marginTop: 24 },
});
