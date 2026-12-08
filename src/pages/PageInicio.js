import { StyleSheet, View } from "react-native";
import { Avatar, Card, Chip, Text, useTheme } from "react-native-paper";
import CorpoCartao from "../components/CorpoCartao";
import { useSelector } from "react-redux";
import { ROTULOS_PERFIL } from "../models/perfis";
import { iniciais } from "../utils/iniciais";

const ICONES_PERFIL = {
  administrador: "shield-account-outline",
  agendador: "calendar-edit",
  executor: "account-hard-hat",
};

const DICAS = {
  administrador: "Gerencie a equipe, os serviços e acompanhe os agendamentos pelo menu.",
  agendador: "Crie, reagende e acompanhe os agendamentos pelo menu.",
  executor: "Veja os seus serviços do dia em \"Meus serviços\" e registre cada execução.",
};

export default function PageInicio() {
  const { colors } = useTheme();
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const empresa = useSelector((state) => state.usuarioLogado.empresa);

  return (
    <View style={styles.container}>
      <View style={[styles.banner, { backgroundColor: colors.primary }]}>
        <Avatar.Text
          size={72}
          label={iniciais(usuario?.nome)}
          style={{ backgroundColor: colors.secondary }}
          color={colors.onSecondary}
        />
        <Text variant="headlineSmall" style={styles.nome}>
          Olá, {usuario?.nome}!
        </Text>
        <Text variant="bodyMedium" style={styles.empresa}>
          {empresa?.nome ?? "(empresa não encontrada)"}
        </Text>
        <Chip
          icon={ICONES_PERFIL[usuario?.perfil] ?? "account-outline"}
          style={[styles.chip, { backgroundColor: colors.primaryContainer }]}
          selectedColor={colors.onPrimaryContainer}
        >
          {ROTULOS_PERFIL[usuario?.perfil] ?? usuario?.perfil}
        </Chip>
      </View>

      <Card style={styles.card}>
        <CorpoCartao>
          <Text variant="bodyLarge">{DICAS[usuario?.perfil] ?? "Use o menu para navegar."}</Text>
          <Text variant="bodySmall" style={[styles.email, { color: colors.onSurfaceVariant }]}>
            {usuario?.email}
          </Text>
        </CorpoCartao>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  banner: { alignItems: "center", padding: 24, borderRadius: 24 },
  nome: { color: "#FFFFFF", fontWeight: "700", marginTop: 12 },
  empresa: { color: "#CDEBE7", marginTop: 2 },
  chip: { marginTop: 14 },
  card: { marginTop: 16 },
  email: { marginTop: 8 },
});