import { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, Avatar, Button, Card, FAB, Text, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CorpoCartao from "../components/CorpoCartao";
import AcoesCartao from "../components/AcoesCartao";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import EstadoVazio from "../components/EstadoVazio";
import InfoLinha from "../components/InfoLinha";
import { PERMISSOES, temPermissao } from "../models/permissoes";
import { excluirServico, listarServicos } from "../services/servicoService";
import { formatarDuracao } from "../utils/formatarData";

export default function PageServicos({ navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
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
      {!!erro && <EstadoVazio icone="wifi-off" texto={erro} />}
      <FlatList
        data={lista}
        keyExtractor={(s) => s.id}
        contentContainerStyle={[styles.lista, { paddingBottom: 96 + insets.bottom }]}
        ListEmptyComponent={erro ? null : <EstadoVazio icone="wrench-outline" texto="Nenhum serviço cadastrado." />}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Title
              title={item.nome}
              titleStyle={styles.titulo}
              left={(props) => (
                <Avatar.Icon {...props} icon="wrench-outline" color={colors.primary} style={{ backgroundColor: colors.primaryContainer }} />
              )}
            />
            <CorpoCartao semTopo>
              {!!item.descricao && <Text variant="bodyMedium">{item.descricao}</Text>}
              <InfoLinha icone="clock-outline" texto={`Duração estimada: ${formatarDuracao(item.duracaoEstimadaMin)}`} />
              <InfoLinha icone="flag-outline" texto={item.prazoMaximoMin ? `Prazo máximo: ${formatarDuracao(item.prazoMaximoMin)}` : null} />
            </CorpoCartao>
            {podeGerenciar && (
              <AcoesCartao>
                <Button icon="pencil-outline" onPress={() => navigation.navigate("FormServico", { servicoId: item.id })}>Editar</Button>
                <Button icon="delete-outline" textColor={colors.error} onPress={() => excluir(item)}>Excluir</Button>
              </AcoesCartao>
            )}
          </Card>
        )}
      />
      {podeGerenciar && (
        <FAB
          icon="plus"
          label="Novo serviço"
          color={colors.onSecondary}
          style={[styles.fab, { backgroundColor: colors.secondary, bottom: 16 + insets.bottom }]}
          onPress={() => navigation.navigate("FormServico")}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lista: { padding: 16, paddingBottom: 96 },
  card: { marginBottom: 12 },
  titulo: { fontWeight: "700" },
  centro: { flex: 1, justifyContent: "center" },
  fab: { position: "absolute", right: 16, bottom: 16 },
});