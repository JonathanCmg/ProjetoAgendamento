// --------- PARA TESTES ---------
// Só aparece em desenvolvimento (Expo Go / __DEV__). Fica temporariamente na PageInicio
// Botões para criar e apagar dados de teste

import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Button } from "react-native-paper";
import { useSelector } from "react-redux";
import { apagarDadosDeTeste, criarDadosDeTeste } from "../services/dadosTesteService";

export default function BotaoDadosTeste() {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [carregando, setCarregando] = useState(false);

  if (!__DEV__ || !usuario) return null;

  async function executar(acao, mensagemOk) {
    setCarregando(true);
    try {
      await acao(usuario);
      Alert.alert("Pronto", mensagemOk);
    } catch (error) {
      console.log("ERRO DADOS TESTE:", error?.code, error?.message);
      Alert.alert(
        "Erro",
        error?.code === "permission-denied"
          ? "O Firestore negou a gravação"
          : "Não foi possível concluir. Veja o log do Metro para detalhes."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <View style={styles.container}>
      <Button mode="outlined" icon="database-plus" loading={carregando} disabled={carregando}
        onPress={() => executar(criarDadosDeTeste, "Dados de teste criados. Abra \"Meus serviços\".")}>
        Criar dados de teste
      </Button>
      <Button mode="text" icon="database-remove" disabled={carregando} style={styles.segundo}
        onPress={() => executar(apagarDadosDeTeste, "Dados de teste apagados.")}>
        Apagar dados de teste
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 24, alignSelf: "stretch" },
  segundo: { marginTop: 8 },
});