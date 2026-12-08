import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Share, StyleSheet } from "react-native";
import { Button, Divider, Text, TextInput } from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import { exigirPermissao, PERMISSOES } from "../models/permissoes";
import EmpresaRepository from "../repositories/EmpresaRepository";
import { anonimizarClientesEncerrados, gerarBackup, verificarIntegridade } from "../services/backupService";
import { POLITICA_PRIVACIDADE } from "../utils/politicaPrivacidade";
import { setEmpresa } from "../slices/usuarioLogadoSlice";
import { mascararCnpj, mascararTelefone, tamanhoOk } from "../utils/mascaras";
import { mensagemDeErro } from "../utils/tratarErro";

export default function PageEmpresa() {
  const dispatch = useDispatch();
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const empresa = useSelector((state) => state.usuarioLogado.empresa);
  const [nome, setNome] = useState(empresa?.nome ?? "");
  const [cnpj, setCnpj] = useState(empresa?.cnpj ?? "");
  const [telefone, setTelefone] = useState(empresa?.telefone ?? "");
  const [salvando, setSalvando] = useState(false);

  async function executar(acao) {
    try {
      await acao();
    } catch (error) {
      console.log("ERRO EMPRESA:", error?.code, error?.message);
      Alert.alert("Atenção", mensagemDeErro(error));
    }
  }

  const exportarBackup = () =>
    executar(async () => {
      const json = await gerarBackup(usuario);
      await Share.share({ title: "Backup", message: json });
    });

  const checarIntegridade = () =>
    executar(async () => {
      const problemas = await verificarIntegridade(usuario);
      Alert.alert(
        "Integridade dos registros",
        problemas.length ? `${problemas.length} problema(s):\n\n${problemas.slice(0, 8).join("\n")}` : "Nenhum problema encontrado."
      );
    });

  const anonimizar = () =>
    Alert.alert("Anonimizar clientes", "Os dados pessoais dos clientes de serviços concluídos ou cancelados serão apagados. Não dá para desfazer.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Anonimizar",
        style: "destructive",
        onPress: () =>
          executar(async () => {
            const total = await anonimizarClientesEncerrados(usuario);
            Alert.alert("Pronto", `${total} agendamento(s) anonimizado(s).`);
          }),
      },
    ]);

  async function salvar() {
    setSalvando(true);
    try {
      exigirPermissao(usuario, PERMISSOES.GERENCIAR_EMPRESA, usuario.empresaId);
      if (!nome.trim()) throw new Error("Informe o nome da empresa.");
      if (!tamanhoOk(cnpj, 14)) throw new Error("CNPJ incompleto.");
      if (!tamanhoOk(telefone, 10, 11)) throw new Error("Telefone incompleto.");
      const repo = new EmpresaRepository();
      const atual = await repo.buscarId(usuario.empresaId);
      if (!atual) throw new Error("Empresa não encontrada.");
      atual.nome = nome.trim();
      atual.cnpj = cnpj.trim();
      atual.telefone = telefone.trim();
      await repo.salvar(atual);
      dispatch(setEmpresa(atual.toPlain()));
      Alert.alert("Pronto", "Dados da empresa salvos.");
    } catch (error) {
      console.log("ERRO EMPRESA:", error?.code, error?.message);
      Alert.alert("Atenção", mensagemDeErro(error));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TextInput label="Nome da empresa *" mode="outlined" value={nome} onChangeText={setNome} style={styles.campo} />
        <TextInput label="CNPJ" mode="outlined" value={cnpj} onChangeText={(t) => setCnpj(mascararCnpj(t))} keyboardType="numeric" style={styles.campo} />
        <TextInput label="Telefone" mode="outlined" value={telefone} onChangeText={(t) => setTelefone(mascararTelefone(t))} keyboardType="phone-pad" style={styles.campo} />
        <Button mode="contained" onPress={salvar} loading={salvando} disabled={salvando}>Salvar</Button>

        <Divider style={styles.divisor} />
        <Text variant="titleMedium" style={styles.campo}>Dados e privacidade</Text>
        <Button icon="download" mode="outlined" onPress={exportarBackup} style={styles.campo}>Exportar backup (JSON)</Button>
        <Button icon="shield-check" mode="outlined" onPress={checarIntegridade} style={styles.campo}>Verificar integridade dos registros</Button>
        <Button icon="file-document-outline" mode="outlined" onPress={() => Alert.alert("Política de Privacidade", POLITICA_PRIVACIDADE)} style={styles.campo}>Política de Privacidade (LGPD)</Button>
        <Button icon="account-off" mode="outlined" onPress={anonimizar}>Anonimizar clientes de serviços encerrados</Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16 },
  campo: { marginBottom: 12 },
  divisor: { marginVertical: 24 },
});
