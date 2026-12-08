import { useState } from "react";
import { Alert, Image, Linking, Modal, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { Button, Text } from "react-native-paper";
import { capturarEEnviarFoto } from "../services/fotoService";
import { adicionarFotoNaExecucao, MAX_FOTOS } from "../services/execucaoService";

function mensagemDeErro(error) {
  if (error?.code?.startsWith("storage/")) {
    return "Não foi possível enviar a foto. Verifique a conexão e as permissões do Storage.";
  }
  return error?.code ? "Não foi possível salvar a foto. Verifique a conexão e tente novamente." : error.message;
}

export default function FotosExecucao({ empresaId, agendamentoId, usuario, fotos = [], podeAdicionar, onAlterado }) {
  const [enviando, setEnviando] = useState(false);
  const [fotoAberta, setFotoAberta] = useState(null);

  async function adicionar() {
    setEnviando(true);
    try {
      const resultado = await capturarEEnviarFoto(empresaId, agendamentoId);
      if (resultado.status === "ok") {
        await adicionarFotoNaExecucao(empresaId, agendamentoId, usuario, resultado.foto);
        await onAlterado?.();
      } else if (resultado.status === "negada") {
        Alert.alert("Permissão necessária", "Para registrar fotos, o app precisa de acesso à câmera.");
      } else if (resultado.status === "bloqueada") {
        Alert.alert("Câmera bloqueada", "Libere o acesso à câmera nas configurações do aparelho.", [
          { text: "Cancelar", style: "cancel" },
          { text: "Abrir configurações", onPress: () => Linking.openSettings() },
        ]);
      }
    } catch (error) {
      console.log("ERRO FOTO:", error?.code, error?.message);
      Alert.alert("Erro", mensagemDeErro(error));
    } finally {
      setEnviando(false);
    }
  }

  const limiteAtingido = fotos.length >= MAX_FOTOS;

  return (
    <View style={styles.container}>
      <Text variant="labelLarge">
        Fotografias ({fotos.length}/{MAX_FOTOS})
      </Text>

      {fotos.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.faixa}>
          {fotos.map((f) => (
            <TouchableOpacity key={f.url} onPress={() => setFotoAberta(f.url)}>
              <Image source={{ uri: f.url }} style={styles.miniatura} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {podeAdicionar && (
        <Button
          icon="camera"
          mode="outlined"
          onPress={adicionar}
          loading={enviando}
          disabled={enviando || limiteAtingido}
          style={styles.botao}
        >
          {limiteAtingido ? "Limite de fotos atingido" : "Tirar foto"}
        </Button>
      )}

      <Modal visible={!!fotoAberta} transparent animationType="fade" onRequestClose={() => setFotoAberta(null)}>
        <View style={styles.fundo}>
          {fotoAberta && <Image source={{ uri: fotoAberta }} style={styles.fotoGrande} resizeMode="contain" />}
          <Button mode="contained" onPress={() => setFotoAberta(null)} style={styles.fechar}>
            Fechar
          </Button>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 8 },
  faixa: { marginTop: 8 },
  miniatura: { width: 96, height: 96, borderRadius: 8, marginRight: 8, backgroundColor: "#ddd" },
  botao: { marginTop: 12 },
  fundo: { flex: 1, backgroundColor: "rgba(0,0,0,0.92)", justifyContent: "center", padding: 16 },
  fotoGrande: { flex: 1, width: "100%" },
  fechar: { marginTop: 12 },
});
