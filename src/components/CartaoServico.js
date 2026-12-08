
// Cartão de serviço/agendamento: barra lateral na cor da situação, horário em destaque, linhas com ícone e chips
import { StyleSheet, View } from "react-native";
import { Card, Text, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { coresStatus } from "../theme/tema";
import { formatarData, formatarHora } from "../utils/formatarData";
import ChipStatus, { ChipAtrasado } from "./ChipStatus";
import CorpoCartao from "./CorpoCartao";
import InfoLinha from "./InfoLinha";

function rotuloDia(d) {
  if (!d) return "";
  const hoje = new Date();
  const amanha = new Date();
  amanha.setDate(hoje.getDate() + 1);
  if (d.toDateString() === hoje.toDateString()) return "Hoje";
  if (d.toDateString() === amanha.toDateString()) return "Amanhã";
  return formatarData(d);
}

export default function CartaoServico({ titulo, horario, status, atrasado, linhas = [], onPress, acoes }) {
  const { colors } = useTheme();
  const barra = (atrasado ? coresStatus.atrasado : coresStatus[status] ?? coresStatus.agendado).barra;

  return (
    <Card style={[styles.card, { borderLeftColor: barra }]} onPress={onPress}>
      <CorpoCartao>
        <View style={styles.topo}>
          <View style={styles.titulos}>
            <Text variant="titleMedium" style={styles.titulo} numberOfLines={2}>
              {titulo}
            </Text>
            <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
              {rotuloDia(horario)}
            </Text>
          </View>
          <View style={[styles.hora, { backgroundColor: colors.primaryContainer }]}>
            <MaterialCommunityIcons name="clock-outline" size={14} color={colors.primary} />
            <Text style={[styles.horaTexto, { color: colors.primary }]}>{formatarHora(horario)}</Text>
          </View>
        </View>

        {linhas.map((l, i) => (
          <InfoLinha key={i} icone={l.icone} texto={l.texto} />
        ))}

        <View style={styles.chips}>
          <ChipStatus status={status} />
          {atrasado && <ChipAtrasado />}
        </View>
      </CorpoCartao>
      {acoes}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12, borderLeftWidth: 5 },
  topo: { flexDirection: "row", alignItems: "flex-start", marginBottom: 4 },
  titulos: { flex: 1, marginRight: 8 },
  titulo: { fontWeight: "700" },
  hora: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  horaTexto: { fontWeight: "700" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
});