import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Share, StyleSheet, View } from "react-native";
import { Avatar, Button, Card, Divider, List, Text, TextInput, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import CorpoCartao from "../components/CorpoCartao";
import TituloSecao from "../components/TituloSecao";
import { exigirPermissao, PERMISSOES } from "../models/permissoes";
import EmpresaRepository from "../repositories/EmpresaRepository";
import { anonimizarClientesEncerrados, gerarBackup, verificarIntegridade } from "../services/backupService";
import { POLITICA_PRIVACIDADE } from "../utils/politicaPrivacidade";
import { setEmpresa } from "../slices/usuarioLogadoSlice";
import { mascararCnpj, mascararTelefone, tamanhoOk } from "../utils/mascaras";
import { mensagemDeErro } from "../utils/tratarErro";

export default function PageEmpresa() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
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

  // Linha de ação (ícone + título + descrição + seta)
  const Acao = ({ icone, titulo, descricao, onPress, perigo }) => (
    <List.Item
      title={titulo}
      description={descricao}
      descriptionNumberOfLines={3}
      titleStyle={[styles.tituloAcao, perigo && { color: colors.error }]}
      left={(props) => <List.Icon {...props} icon={icone} color={perigo ? colors.error : colors.primary} />}
      right={(props) => <List.Icon {...props} icon="chevron-right" />}
      onPress={onPress}
    />
  );

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 48 + insets.bottom }]} keyboardShouldPersistTaps="handled">
        <View style={[styles.banner, { backgroundColor: colors.primary }]}>
          <Avatar.Icon size={56} icon="domain" color={colors.onSecondary} style={{ backgroundColor: colors.secondary }} />
          <View style={styles.bannerTextos}>
            <Text variant="titleLarge" numberOfLines={1} style={styles.bannerNome}>
              {empresa?.nome ?? "Empresa"}
            </Text>
            <Text variant="bodySmall" style={styles.bannerSub}>
              Dados cadastrais e privacidade
            </Text>
          </View>
        </View>

        <Card style={styles.card}>
          <CorpoCartao>
            <TituloSecao icone="office-building-outline" texto="Dados da empresa" />
            <TextInput label="Nome da empresa *" mode="outlined" value={nome} onChangeText={setNome}
              left={<TextInput.Icon icon="domain" />} style={styles.campo} />
            <TextInput label="CNPJ" mode="outlined" value={cnpj} onChangeText={(t) => setCnpj(mascararCnpj(t))} keyboardType="numeric"
              left={<TextInput.Icon icon="card-account-details-outline" />} style={styles.campo} />
            <TextInput label="Telefone" mode="outlined" value={telefone} onChangeText={(t) => setTelefone(mascararTelefone(t))} keyboardType="phone-pad"
              left={<TextInput.Icon icon="phone-outline" />} style={styles.campo} />
            <Button mode="contained" icon="content-save-outline" onPress={salvar} loading={salvando} disabled={salvando} contentStyle={styles.botaoConteudo}>
              Salvar
            </Button>
          </CorpoCartao>
        </Card>

        <Card style={styles.card}>
          <CorpoCartao style={styles.semPadding}>
            <View style={styles.tituloLista}>
              <TituloSecao icone="shield-lock-outline" texto="Dados e privacidade" />
            </View>
            <Acao icone="download-outline" titulo="Exportar backup (JSON)" descricao="Compartilha uma cópia dos dados da empresa." onPress={exportarBackup} />
            <Divider />
            <Acao icone="shield-check-outline" titulo="Verificar integridade dos registros" descricao="Procura registros com problemas." onPress={checarIntegridade} />
            <Divider />
            <Acao icone="file-document-outline" titulo="Política de Privacidade (LGPD)" descricao="Como os dados pessoais são tratados." onPress={() => Alert.alert("Política de Privacidade", POLITICA_PRIVACIDADE)} />
            <Divider />
            <Acao icone="account-off-outline" titulo="Anonimizar clientes de serviços encerrados" descricao="Apaga os dados pessoais dos clientes. Não dá para desfazer." onPress={anonimizar} perigo />
          </CorpoCartao>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16 },
  banner: { flexDirection: "row", alignItems: "center", gap: 14, padding: 20, borderRadius: 20, marginBottom: 12 },
  bannerTextos: { flex: 1 },
  bannerNome: { color: "#FFFFFF", fontWeight: "700" },
  bannerSub: { color: "#CDEBE7", marginTop: 2 },
  card: { marginBottom: 12 },
  campo: { marginBottom: 12 },
  botaoConteudo: { paddingVertical: 6 },
  semPadding: { padding: 0 },
  tituloLista: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  tituloAcao: { fontWeight: "600" },
});