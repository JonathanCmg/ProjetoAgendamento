import { useCallback, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Chip, Text } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { ROTULOS_PERFIL } from "../models/perfis";
import { listarFuncionarios } from "../services/funcionarioService";

export default function PageFuncionarios({ navigation }) {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setErro(null);
      setLista(await listarFuncionarios(usuario.empresaId));
    } catch (error) {
      console.log("ERRO FUNCIONARIOS:", error?.code, error?.message);
      setErro("Não foi possível carregar os funcionários.");
    } finally {
      setCarregando(false);
    }
  }, [usuario]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  if (carregando) return <ActivityIndicator style={styles.centro} />;

  return (
    <View style={styles.container}>
      <Button mode="contained" icon="plus" onPress={() => navigation.navigate("FormFuncionario")} style={styles.botao}>
        Novo funcionário
      </Button>
      {!!erro && <Text style={styles.erro}>{erro}</Text>}
      <FlatList
        data={lista}
        keyExtractor={(f) => f.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.erro}>Nenhum funcionário cadastrado.</Text>}
        renderItem={({ item }) => (
          <Card style={styles.card} onPress={() => navigation.navigate("FormFuncionario", { funcionarioId: item.id })}>
            <Card.Title title={item.nome} subtitle={item.email} />
            <Card.Content style={styles.chips}>
              <Chip compact>{ROTULOS_PERFIL[item.perfil] ?? item.perfil}</Chip>
              {!item.ativo && <Chip compact>Inativo</Chip>}
            </Card.Content>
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
  chips: { flexDirection: "row", gap: 8 },
  centro: { flex: 1, justifyContent: "center" },
  erro: { textAlign: "center", marginTop: 24 },
});
