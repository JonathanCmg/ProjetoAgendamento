// src/components/EstadoVazio.js  (lista vazia / erro, com ícone grande)
import { StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function EstadoVazio({ icone = "calendar-blank-outline", texto }) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.circulo, { backgroundColor: colors.primaryContainer }]}>
        <MaterialCommunityIcons name={icone} size={36} color={colors.primary} />
      </View>
      <Text variant="bodyLarge" style={[styles.texto, { color: colors.onSurfaceVariant }]}>
        {texto}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", marginTop: 48, paddingHorizontal: 24 },
  circulo: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  texto: { marginTop: 16, textAlign: "center" },
});
