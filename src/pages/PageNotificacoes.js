import { useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Text } from "react-native-paper";
import { useSelector } from "react-redux";
import { PERFIS } from "../models/perfis";
import { marcarComoLida, marcarTodasComoLidas, observarNotificacoes, verificarPrazos } from "../services/notificacaoService";
import { formatarDataHora } from "../utils/formatarData";

export default function PageNotificacoes({ navigation }) {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState(null);

  useEffect(() => {

    if (usuario.perfil !== PERFIS.AGENDADOR) verificarPrazos(usuario).catch((e) => console.log("ERRO PRAZOS:", e?.code, e?.message));
    return observarNotificacoes(usuario.empresaId, usuario.id, setLista, (error) => {
      console.log("ERRO NOTIFICACOES:", error?.code, error?.message);
      setErro("Não foi possível carregar as notificações.");
    });
  }, [usuario]);

  function abrir(n) {
    marcarComoLida(usuario, n).catch(() => {});
    if (!n.agendamentoId) return;
    navigation.navigate(usuario.perfil === PERFIS.EXECUTOR ? "DetalheServico" : "DetalheAgendamento", { agendamentoId: n.agendamentoId });
  }

  if (erro) return <Text style={styles.centro}>{erro}</Text>;
  if (!lista) return <ActivityIndicator style={styles.centro} />;

  return (
    <View style={styles.container}>
      {lista.some((n) => !n.lida) && (
        <Button icon="check-all" onPress={() => marcarTodasComoLidas(usuario, lista)} style={styles.botao}>
          Marcar todas como lidas
        </Button>
      )}
      <FlatList
        data={lista}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.centro}>Nenhuma notificação.</Text>}
        renderItem={({ item }) => (
          <Card style={[styles.card, !item.lida && styles.naoLida]} onPress={() => abrir(item)}>
            <Card.Title title={item.titulo} subtitle={formatarDataHora(item.criadoEm)} />
            <Card.Content>
              <Text>{item.mensagem}</Text>
            </Card.Content>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  botao: { margin: 8, alignSelf: "flex-end" },
  lista: { padding: 16, paddingBottom: 32 },
  card: { marginBottom: 12 },
  naoLida: { backgroundColor: "#E3F2FD" },
  centro: { textAlign: "center", marginTop: 48 },
});
