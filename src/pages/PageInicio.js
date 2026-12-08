import { StyleSheet, View } from "react-native";
import { Avatar, Card, Chip, Text } from "react-native-paper";
import { useSelector } from "react-redux";
import { ROTULOS_PERFIL } from "../models/perfis";

export default function PageInicio() {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const empresa = useSelector((state) => state.usuarioLogado.empresa);
  const iniciais = usuario?.nome
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <Text variant="labelLarge" style={styles.etiqueta}>SEU ESPAÇO DE TRABALHO</Text>
        <Text variant="headlineSmall" style={styles.titulo}>Olá, {usuario?.nome}!</Text>
        <Text variant="bodyMedium" style={styles.subtitulo}>Tudo pronto para organizar o seu dia?</Text>
      </View>
      <Card style={styles.cartao}>
        <Card.Content style={styles.conteudo}>
          <Avatar.Text size={68} label={iniciais || "U"} style={styles.avatar} />
          <View style={styles.dados}>
            <Text variant="titleMedium" style={styles.nome}>{usuario?.nome}</Text>
            <Text variant="bodySmall" style={styles.email}>{usuario?.email}</Text>
          </View>
          <Chip icon="account-check-outline" compact style={styles.perfil}>
            {ROTULOS_PERFIL[usuario?.perfil] ?? usuario?.perfil}
          </Chip>
          <View style={styles.divisor} />
          <Text variant="labelMedium" style={styles.labelEmpresa}>EMPRESA</Text>
          <View style={styles.empresaLinha}>
            <Avatar.Icon size={40} icon="office-building-outline" style={styles.iconeEmpresa} />
            <Text variant="bodyLarge" style={styles.empresa}>
              {empresa?.nome ?? "Empresa não encontrada"}
            </Text>
          </View>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center", backgroundColor: "#F4F7F8" },
  cabecalho: { marginBottom: 22 },
  etiqueta: { color: "#176B62", letterSpacing: 1, marginBottom: 6 },
  titulo: { fontWeight: "700" },
  subtitulo: { color: "#52666D", marginTop: 6 },
  cartao: { borderRadius: 20, backgroundColor: "#FFFFFF" },
  conteudo: { paddingVertical: 22 },
  avatar: { backgroundColor: "#176B62", marginBottom: 14 },
  dados: { marginBottom: 12 },
  nome: { fontWeight: "700" },
  email: { color: "#52666D", marginTop: 3 },
  perfil: { alignSelf: "flex-start", backgroundColor: "#E2F2EF" },
  divisor: { height: 1, backgroundColor: "#E8EFF0", marginVertical: 20 },
  labelEmpresa: { color: "#52666D", letterSpacing: 1, marginBottom: 10 },
  empresaLinha: { flexDirection: "row", alignItems: "center" },
  iconeEmpresa: { backgroundColor: "#E2F2EF", marginRight: 12 },
  empresa: { flex: 1, fontWeight: "600" },
});
