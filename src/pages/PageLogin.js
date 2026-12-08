import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Button, Text, TextInput, useTheme } from "react-native-paper";
import LogoApp from "../components/LogoApp";
import { loginEmailSenha, traduzirErroAuth } from "../services/loginService";

export default function PageLogin({ navigation }) {
  const { colors } = useTheme();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    if (!email.trim() || !senha) {
      Alert.alert("Atenção", "Informe e-mail e senha.");
      return;
    }
    setCarregando(true);
    try {
      await loginEmailSenha(email, senha);
      // Se deu certo, o App.js percebe o login (onAuthStateChanged) e troca de tela.
    } catch (error) {
      console.log("ERRO LOGIN:", error?.code, error?.message);
      Alert.alert("Erro ao entrar", traduzirErroAuth(error));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={[styles.topo, { backgroundColor: colors.primary }]}>
          <LogoApp tamanho={96} variante="clara" />
          <Text variant="displaySmall" style={styles.nome}>
            WorkSync
          </Text>
          <Text variant="bodyLarge" style={styles.slogan}>
            Seus serviços, no WorkSync.
          </Text>
        </View>

        <View style={styles.formulario}>
          <Text variant="titleLarge" style={styles.titulo}>
            Entrar
          </Text>

          <TextInput
            label="E-mail"
            mode="outlined"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            left={<TextInput.Icon icon="email-outline" />}
            style={styles.campo}
          />
          <TextInput
            label="Senha"
            mode="outlined"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry={!mostrarSenha}
            autoCapitalize="none"
            left={<TextInput.Icon icon="lock-outline" />}
            right={
              <TextInput.Icon
                icon={mostrarSenha ? "eye-off-outline" : "eye-outline"}
                onPress={() => setMostrarSenha(!mostrarSenha)}
              />
            }
            style={styles.campo}
          />

          <Button
            mode="contained"
            icon="login"
            onPress={entrar}
            loading={carregando}
            disabled={carregando}
            contentStyle={styles.botaoConteudo}
            style={styles.botao}
          >
            Entrar
          </Button>

          <Button mode="text" onPress={() => navigation.navigate("RecuperarSenha")} style={styles.link}>
            Esqueci minha senha
          </Button>

          <View style={styles.divisor}>
            <View style={[styles.linha, { backgroundColor: colors.outlineVariant }]} />
            <Text variant="bodySmall" style={[styles.ou, { color: colors.onSurfaceVariant }]}>
              ou
            </Text>
            <View style={[styles.linha, { backgroundColor: colors.outlineVariant }]} />
          </View>

          <Button
            mode="outlined"
            icon="office-building-plus-outline"
            onPress={() => navigation.navigate("Cadastro")}
            contentStyle={styles.botaoConteudo}
          >
            Cadastrar minha empresa
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1 },
  topo: {
    alignItems: "center",
    paddingTop: 72,
    paddingBottom: 48,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  nome: { color: "#FFFFFF", fontWeight: "800", marginTop: 20, letterSpacing: 1 },
  slogan: { color: "#CDEBE7", marginTop: 4 },
  formulario: { padding: 24, paddingTop: 28 },
  titulo: { fontWeight: "700", marginBottom: 16 },
  campo: { marginBottom: 12 },
  botao: { marginTop: 8 },
  botaoConteudo: { paddingVertical: 6 },
  link: { marginTop: 8 },
  divisor: { flexDirection: "row", alignItems: "center", marginVertical: 16 },
  linha: { flex: 1, height: 1 },
  ou: { marginHorizontal: 12 },
});