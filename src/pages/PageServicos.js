import { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Text } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { PERMISSOES, temPermissao } from "../models/permissoes";
import { excluirServico, listarServicos } from "../services/servicoService";
import { formatarDuracao } from "../utils/formatarData";

export default function PageServicos({ navigation }) {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const podeGerenciar = temPermissao(usuario, PERMISSOES.GERENCIAR_SERVICOS);
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setErro(null);
      setLista(await listarServicos(usuario.empresaId));
    } catch (error) {
      console.log("ERRO SERVICOS:", error?.code, error?.message);
      setErro("Não foi possível carregar os serviços.");
    } finally {
      setCarregando(false);
    }
  }, [usuario]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  function excluir(servico) {
    Alert.alert("Excluir serviço", `Excluir "${servico.nome}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await excluirServico(usuario, servico.getId());
            carregar();
          } catch (error) {
            Alert.alert("Erro", error.message);
          }
        },
      },
    ]);
  }

  if (carregando) return <ActivityIndicator style={styles.centro} />;

  return (
    <View style={styles.container}>
      {podeGerenciar && (
        <Button mode="contained" icon="plus" onPress={() => navigation.navigate("FormServico")} style={styles.botao}>
          Novo serviço
        </Button>
      )}
      {!!erro && <Text style={styles.erro}>{erro}</Text>}
      <FlatList
        data={lista}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.erro}>Nenhum serviço cadastrado.</Text>}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Title title={item.nome} subtitle={`Duração: ${formatarDuracao(item.duracaoEstimadaMin)}`} />
            <Card.Content>
              {!!item.descricao && <Text>{item.descricao}</Text>}
              {!!item.prazoMaximoMin && <Text>Prazo máximo: {formatarDuracao(item.prazoMaximoMin)}</Text>}
            </Card.Content>
            {podeGerenciar && (
              <Card.Actions>
                <Button onPress={() => navigation.navigate("FormServico", { servicoId: item.id })}>Editar</Button>
                <Button onPress={() => excluir(item)}>Excluir</Button>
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
  centro: { flex: 1, justifyContent: "center" },
  erro: { textAlign: "center", marginTop: 24 },
});
