import { useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, FAB, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AcoesCartao from "../components/AcoesCartao";
import { useSelector } from "react-redux";
import CartaoServico from "../components/CartaoServico";
import EstadoVazio from "../components/EstadoVazio";
import { podeEditar } from "../models/agendamentoRegras";
import { cancelarAgendamento, observarAgendamentos } from "../services/agendamentoService";
import { listarFuncionarios } from "../services/funcionarioService";
import { listarServicos } from "../services/servicoService";
import { formatarEndereco } from "../utils/formatarData";

export default function PageAgendamentos({ navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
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
      {!!erro && <EstadoVazio icone="wifi-off" texto={erro} />}
      <FlatList
        data={lista}
        keyExtractor={(a) => a.id}
        contentContainerStyle={[styles.lista, { paddingBottom: 96 + insets.bottom }]}
        ListEmptyComponent={erro ? null : <EstadoVazio icone="calendar-blank-outline" texto="Nenhum agendamento." />}
        renderItem={({ item }) => (
          <CartaoServico
            titulo={servicos[item.servicoId] ?? "Serviço"}
            horario={item.inicioPrevisto}
            status={item.status}
            linhas={[
              { icone: "account-outline", texto: item.cliente.nome ? `Cliente: ${item.cliente.nome}` : null },
              { icone: "account-hard-hat", texto: `Responsável: ${nomes[item.executorId] ?? "-"}` },
              { icone: "map-marker-outline", texto: formatarEndereco(item.endereco) },
            ]}
            onPress={() => navigation.navigate("DetalheAgendamento", { agendamentoId: item.id })}
            acoes={
              podeEditar(item) ? (
                <AcoesCartao>
                  <Button icon="calendar-edit" onPress={() => navigation.navigate("FormAgendamento", { agendamentoId: item.id })}>
                    Reagendar / editar
                  </Button>
                  <Button icon="cancel" textColor={colors.error} onPress={() => cancelar(item)}>
                    Cancelar
                  </Button>
                </AcoesCartao>
              ) : null
            }
          />
        )}
      />
      <FAB
        icon="plus"
        label="Novo agendamento"
        color={colors.onSecondary}
        style={[styles.fab, { backgroundColor: colors.secondary, bottom: 16 + insets.bottom }]}
        onPress={() => navigation.navigate("FormAgendamento")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lista: { padding: 16, paddingBottom: 96 },
  centro: { flex: 1, justifyContent: "center" },
  fab: { position: "absolute", right: 16, bottom: 16 },
});