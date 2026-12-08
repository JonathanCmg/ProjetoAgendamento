import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Button, Checkbox, Divider, Text, TextInput, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";
import { setEmpresa, setUsuarioLogado } from "../slices/usuarioLogadoSlice";
import { cadastrarEmpresaComAdmin } from "../services/cadastroService";
import { mascararCnpj, mascararTelefone, tamanhoOk } from "../utils/mascaras";
import { POLITICA_PRIVACIDADE } from "../utils/politicaPrivacidade";
import { traduzirErroAuth } from "../services/loginService";

export default function PageCadastro() {
  const dispatch = useDispatch();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [telefoneEmpresa, setTelefoneEmpresa] = useState("");

  const [nomeAdmin, setNomeAdmin] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [aceitou, setAceitou] = useState(false);
  const [carregando, setCarregando] = useState(false);

  function validar() {
    if (!nomeEmpresa.trim()) return "Informe o nome da empresa.";
    if (!tamanhoOk(cnpj, 14)) return "CNPJ incompleto.";
    if (!tamanhoOk(telefoneEmpresa, 10, 11)) return "Telefone incompleto.";
    if (!nomeAdmin.trim()) return "Informe o seu nome.";
    if (!email.trim()) return "Informe o seu e-mail.";
    if (senha.length < 6) return "A senha precisa ter pelo menos 6 caracteres.";
    if (senha !== confirmarSenha) return "As senhas não são iguais.";
    if (!aceitou) return "É necessário aceitar a Política de Privacidade.";
    return null;
  }

  async function cadastrar() {
    const erro = validar();
    if (erro) {
      Alert.alert("Atenção", erro);
      return;
    }

    setCarregando(true);
    try {
      const usuario = await cadastrarEmpresaComAdmin({
        empresa: { nome: nomeEmpresa, cnpj, telefone: telefoneEmpresa },
        admin: { nome: nomeAdmin, email, senha },
      });

      dispatch(
        setEmpresa({
          id: usuario.empresaId,
          nome: nomeEmpresa.trim(),
          cnpj: cnpj.trim(),
          telefone: telefoneEmpresa.trim(),
        })
      );
      dispatch(setUsuarioLogado(usuario.toPlain()));
    } catch (error) {
      console.log("ERRO CADASTRO:", error?.code, error?.message);
      Alert.alert("Erro ao cadastrar", traduzirErroAuth(error));
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 48 + insets.bottom }]} keyboardShouldPersistTaps="handled">
        <View style={styles.marca}>
          <View style={[styles.marcaIcone, { backgroundColor: colors.primary }]}>
            <MaterialCommunityIcons name="calendar-check" size={36} color="#FFFFFF" />
          </View>
          <Text variant="headlineSmall" style={styles.marcaTitulo}>
            Cadastre sua empresa
          </Text>
          <Text variant="bodyMedium" style={styles.marcaTexto}>
            Organize equipe, serviços e agendamentos em um só lugar.
          </Text>
        </View>

        <Text variant="titleMedium" style={styles.secao}>
          Dados da empresa
        </Text>
        <TextInput label="Nome da empresa *" mode="outlined" value={nomeEmpresa} onChangeText={setNomeEmpresa} style={styles.campo} />
        <TextInput label="CNPJ" mode="outlined" value={cnpj} onChangeText={(t) => setCnpj(mascararCnpj(t))} keyboardType="numeric" style={styles.campo} />
        <TextInput label="Telefone" mode="outlined" value={telefoneEmpresa} onChangeText={(t) => setTelefoneEmpresa(mascararTelefone(t))} keyboardType="phone-pad" style={styles.campo} />

        <Divider style={styles.divisor} />

        <Text variant="titleMedium" style={styles.secao}>
          Administrador
        </Text>
        <TextInput label="Seu nome *" mode="outlined" value={nomeAdmin} onChangeText={setNomeAdmin} style={styles.campo} />
        <TextInput
          label="E-mail *"
          mode="outlined"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          style={styles.campo}
        />
        <TextInput label="Senha *" mode="outlined" value={senha} onChangeText={setSenha} secureTextEntry autoCapitalize="none" style={styles.campo} />
        <TextInput label="Confirmar senha *" mode="outlined" value={confirmarSenha} onChangeText={setConfirmarSenha} secureTextEntry autoCapitalize="none" style={styles.campo} />

        <Checkbox.Item label="Li e aceito a Política de Privacidade (LGPD)" status={aceitou ? "checked" : "unchecked"} onPress={() => setAceitou(!aceitou)} />
        <Button onPress={() => Alert.alert("Política de Privacidade", POLITICA_PRIVACIDADE)}>Ler a política</Button>

        <Button mode="contained" onPress={cadastrar} loading={carregando} disabled={carregando} style={styles.botao}>
          Cadastrar
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 24, paddingBottom: 48 },
  secao: { marginBottom: 12 },
  campo: { marginBottom: 12 },
  divisor: { marginVertical: 16 },
  marca: { alignItems: "center", marginBottom: 24 },
  marcaIcone: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  marcaTitulo: { fontWeight: "700", marginBottom: 4 },
  marcaTexto: { textAlign: "center" },
  botao: { marginTop: 8 },
});