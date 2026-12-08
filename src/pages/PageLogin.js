import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Avatar, Button, Card, Text, TextInput } from "react-native-paper";
import { loginEmailSenha, traduzirErroAuth } from "../services/loginService";

export default function PageLogin({ navigation }) {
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

    } catch (error) {
      console.log("ERRO LOGIN:", error?.code, error?.message);
      Alert.alert("Erro ao entrar", traduzirErroAuth(error));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.marca}>
          <Avatar.Icon size={64} icon="calendar-clock" style={styles.iconeMarca} />
          <Text variant="labelLarge" style={styles.etiqueta}>GESTÃO SEM COMPLICAÇÃO</Text>
          <Text variant="headlineMedium" style={styles.titulo}>Agendamento</Text>
          <Text variant="bodyMedium" style={styles.subtitulo}>Organize seus serviços em um só lugar.</Text>
        </View>

        <Card style={styles.cartao} mode="elevated">
          <Card.Content>
            <Text variant="titleLarge" style={styles.tituloCartao}>Bem-vindo de volta</Text>
            <Text variant="bodyMedium" style={styles.instrucao}>Entre com a sua conta para continuar.</Text>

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
                  icon={mostrarSenha ? "eye-off" : "eye"}
                  onPress={() => setMostrarSenha(!mostrarSenha)}
                />
              }
              style={styles.campo}
            />

            <Button
              mode="contained"
              onPress={entrar}
              loading={carregando}
              disabled={carregando}
              style={styles.botao}
              contentStyle={styles.conteudoBotao}
            >
              Entrar
            </Button>

            <Button mode="text" onPress={() => navigation.navigate("RecuperarSenha")} style={styles.link}>
              Esqueci minha senha
            </Button>
          </Card.Content>
        </Card>

        <Button mode="text" onPress={() => navigation.navigate("Cadastro")} style={styles.cadastro}>
          Cadastrar minha empresa
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#F4F7F8" },
  container: { flexGrow: 1, justifyContent: "center", padding: 24, paddingVertical: 36 },
  marca: { alignItems: "center", marginBottom: 28 },
  iconeMarca: { backgroundColor: "#176B62", marginBottom: 16 },
  etiqueta: { color: "#176B62", letterSpacing: 1.4, marginBottom: 6 },
  titulo: { textAlign: "center", fontWeight: "700" },
  subtitulo: { textAlign: "center", color: "#52666D", marginTop: 6 },
  cartao: { borderRadius: 22, backgroundColor: "#FFFFFF", elevation: 3 },
  tituloCartao: { fontWeight: "700" },
  instrucao: { color: "#52666D", marginTop: 4, marginBottom: 22 },
  campo: { marginBottom: 14, backgroundColor: "#FFFFFF" },
  botao: { marginTop: 6, borderRadius: 12 },
  conteudoBotao: { height: 50 },
  link: { marginTop: 8 },
  cadastro: { marginTop: 14 },
});
