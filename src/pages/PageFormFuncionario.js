import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { Button, Switch, Text, TextInput } from "react-native-paper";
import { View } from "react-native";
import { useSelector } from "react-redux";
import FormSelecao from "../components/FormSelecao";
import Usuario from "../models/Usuario";
import { PERFIS, ROTULOS_PERFIL } from "../models/perfis";
import UsuarioRepository from "../repositories/UsuarioRepository";
import { atualizarFuncionario, criarFuncionario } from "../services/funcionarioService";
import { mascararTelefone, tamanhoOk } from "../utils/mascaras";
import { traduzirErroAuth } from "../services/loginService";

const PERFIS_OPCOES = Object.values(PERFIS).map((id) => ({ id, nome: ROTULOS_PERFIL[id] }));

export default function PageFormFuncionario({ route, navigation }) {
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
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TextInput label="Nome *" mode="outlined" value={nome} onChangeText={setNome} style={styles.campo} />
        <TextInput label="E-mail *" mode="outlined" value={email} onChangeText={setEmail} disabled={!!funcionario}
          autoCapitalize="none" autoCorrect={false} keyboardType="email-address" style={styles.campo} />
        {!funcionario && (
          <TextInput label="Senha inicial *" mode="outlined" value={senha} onChangeText={setSenha} secureTextEntry autoCapitalize="none" style={styles.campo} />
        )}
        <TextInput label="Telefone" mode="outlined" value={telefone} onChangeText={(t) => setTelefone(mascararTelefone(t))} keyboardType="phone-pad" style={styles.campo} />
        <FormSelecao label="Perfil" opcoes={PERFIS_OPCOES} valor={perfil} onChange={setPerfil} />
        {!!funcionario && (
          <View style={styles.linha}>
            <Text>Funcionário ativo</Text>
            <Switch value={ativo} onValueChange={setAtivo} />
          </View>
        )}
        <Button mode="contained" onPress={salvar} loading={salvando} disabled={salvando} style={styles.botao}>Salvar</Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16, paddingBottom: 48 },
  campo: { marginBottom: 12 },
  linha: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  botao: { marginTop: 8 },
});
