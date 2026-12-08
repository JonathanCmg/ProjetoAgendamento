// src/components/InfoLinha.js  (ícone + texto; some se não houver texto)
import { StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function InfoLinha({ icone, texto }) {
  const { colors } = useTheme();
  if (!texto) return null;
  return (
    <View style={styles.linha}>
      <MaterialCommunityIcons name={icone} size={18} color={colors.onSurfaceVariant} style={styles.icone} />
      <Text variant="bodyMedium" style={styles.texto}>
        {texto}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: "row", alignItems: "flex-start", marginTop: 6 },
  icone: { marginTop: 1, marginRight: 8 },
  texto: { flex: 1 },
});
