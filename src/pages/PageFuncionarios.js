import { useCallback, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, Avatar, Card, Chip, FAB, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CorpoCartao from "../components/CorpoCartao";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import EstadoVazio from "../components/EstadoVazio";
import { ROTULOS_PERFIL } from "../models/perfis";
import { listarFuncionarios } from "../services/funcionarioService";
import { coresStatus } from "../theme/tema";
import { iniciais } from "../utils/iniciais";

const ICONES_PERFIL = {
  administrador: "shield-account-outline",
  agendador: "calendar-edit",
  executor: "account-hard-hat",
};

export default function PageFuncionarios({ navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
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
      {!!erro && <EstadoVazio icone="wifi-off" texto={erro} />}
      <FlatList
        data={lista}
        keyExtractor={(f) => f.id}
        contentContainerStyle={[styles.lista, { paddingBottom: 96 + insets.bottom }]}
        ListEmptyComponent={erro ? null : <EstadoVazio icone="account-group-outline" texto="Nenhum funcionário cadastrado." />}
        renderItem={({ item }) => (
          <Card
            style={[styles.card, !item.ativo && styles.inativo]}
            onPress={() => navigation.navigate("FormFuncionario", { funcionarioId: item.id })}
          >
            <Card.Title
              title={item.nome}
              titleStyle={styles.titulo}
              subtitle={item.email}
              left={(props) => (
                <Avatar.Text {...props} label={iniciais(item.nome)} color={colors.primary} style={{ backgroundColor: colors.primaryContainer }} />
              )}
            />
            <CorpoCartao semTopo style={styles.chips}>
              <Chip compact icon={ICONES_PERFIL[item.perfil] ?? "account-outline"} style={{ backgroundColor: colors.primaryContainer }} selectedColor={colors.onPrimaryContainer}>
                {ROTULOS_PERFIL[item.perfil] ?? item.perfil}
              </Chip>
              {!item.ativo && (
                <Chip compact icon="account-off-outline" style={{ backgroundColor: coresStatus.cancelado.fundo }} selectedColor={coresStatus.cancelado.texto}>
                  Inativo
                </Chip>
              )}
            </CorpoCartao>
          </Card>
        )}
      />
      <FAB
        icon="account-plus-outline"
        label="Novo funcionário"
        color={colors.onSecondary}
        style={[styles.fab, { backgroundColor: colors.secondary, bottom: 16 + insets.bottom }]}
        onPress={() => navigation.navigate("FormFuncionario")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lista: { padding: 16, paddingBottom: 96 },
  card: { marginBottom: 12 },
  inativo: { opacity: 0.6 },
  titulo: { fontWeight: "700" },
  chips: { flexDirection: "row", gap: 8 },
  centro: { flex: 1, justifyContent: "center" },
  fab: { position: "absolute", right: 16, bottom: 16 },
});