import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { Button, Card, Switch, Text, TextInput, useTheme } from "react-native-paper";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import CorpoCartao from "../components/CorpoCartao";
import FormSelecao from "../components/FormSelecao";
import TituloSecao from "../components/TituloSecao";
import Usuario from "../models/Usuario";
import { PERFIS, ROTULOS_PERFIL } from "../models/perfis";
import UsuarioRepository from "../repositories/UsuarioRepository";
import { atualizarFuncionario, criarFuncionario } from "../services/funcionarioService";
import { mascararTelefone, tamanhoOk } from "../utils/mascaras";
import { traduzirErroAuth } from "../services/loginService";

const PERFIS_OPCOES = Object.values(PERFIS).map((id) => ({ id, nome: ROTULOS_PERFIL[id] }));

const DESCRICOES_PERFIL = {
  administrador: "Acesso total: equipe, serviços, agendamentos e dados da empresa.",
  agendador: "Cria, reagenda e acompanha os agendamentos.",
  executor: "Executa os serviços pelo celular: iniciar, fotos e finalizar.",
};

export default function PageFormFuncionario({ route, navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const funcionarioId = route.params?.funcionarioId;
  const admin = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [funcionario, setFuncionario] = useState(null);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [telefone, setTelefone] = useState("");
  const [perfil, setPerfil] = useState(PERFIS.EXECUTOR);
  const [ativo, setAtivo] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: funcionarioId ? "Editar funcionário" : "Novo funcionário" });
    if (!funcionarioId) return;
    new UsuarioRepository().buscarId(funcionarioId).then((f) => {
      if (!f || f.empresaId !== admin.empresaId) return navigation.goBack();
      setFuncionario(f);
      setNome(f.nome); setEmail(f.email); setTelefone(f.telefone); setPerfil(f.perfil); setAtivo(f.ativo);
    });
  }, [funcionarioId]);

  async function salvar() {
    if (!tamanhoOk(telefone, 10, 11)) return Alert.alert("Atenção", "Telefone incompleto.");
    setSalvando(true);
    try {
      if (funcionario) {
        funcionario.nome = nome; funcionario.telefone = telefone; funcionario.perfil = perfil; funcionario.ativo = ativo;
        await atualizarFuncionario(admin, funcionario);
      } else {
        await criarFuncionario(admin, { nome, email, senha, telefone, perfil });
      }
      navigation.goBack();
    } catch (error) {
      console.log("ERRO SALVAR FUNCIONARIO:", error?.code, error?.message);
      Alert.alert("Atenção", error?.code ? traduzirErroAuth(error) : error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 48 + insets.bottom }]} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <CorpoCartao>
            <TituloSecao icone="account-outline" texto="Dados pessoais" />
            <TextInput label="Nome *" mode="outlined" value={nome} onChangeText={setNome}
              left={<TextInput.Icon icon="account-outline" />} style={styles.campo} />
            <TextInput label="E-mail *" mode="outlined" value={email} onChangeText={setEmail} disabled={!!funcionario}
              autoCapitalize="none" autoCorrect={false} keyboardType="email-address"
              left={<TextInput.Icon icon="email-outline" />} style={styles.campo} />
            <TextInput label="Telefone" mode="outlined" value={telefone} onChangeText={(t) => setTelefone(mascararTelefone(t))} keyboardType="phone-pad"
              left={<TextInput.Icon icon="phone-outline" />} style={styles.campo} />
          </CorpoCartao>
        </Card>

        <Card style={styles.card}>
          <CorpoCartao>
            <TituloSecao icone="shield-key-outline" texto="Acesso ao app" />
            {!funcionario && (
              <TextInput label="Senha inicial *" mode="outlined" value={senha} onChangeText={setSenha} secureTextEntry autoCapitalize="none"
                left={<TextInput.Icon icon="lock-outline" />} style={styles.campo} />
            )}
            <FormSelecao label="Perfil" opcoes={PERFIS_OPCOES} valor={perfil} onChange={setPerfil} />
            <Text variant="bodySmall" style={[styles.dica, { color: colors.onSurfaceVariant }]}>
              {DESCRICOES_PERFIL[perfil]}
            </Text>
            {!!funcionario && (
              <View style={styles.linha}>
                <Text variant="bodyLarge">Funcionário ativo</Text>
                <Switch value={ativo} onValueChange={setAtivo} />
              </View>
            )}
          </CorpoCartao>
        </Card>

        <Button mode="contained" icon="content-save-outline" onPress={salvar} loading={salvando} disabled={salvando}
          contentStyle={styles.botaoConteudo} style={styles.botao}>
          Salvar
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16 },
  card: { marginBottom: 12 },
  campo: { marginBottom: 12 },
  dica: { marginTop: 8 },
  linha: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 16 },
  botao: { marginTop: 4 },
  botaoConteudo: { paddingVertical: 6 },
});