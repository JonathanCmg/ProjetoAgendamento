// src/components/TituloSecao.js
import { StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function TituloSecao({ icone, texto }) {
  const { colors } = useTheme();
  return (
    <View style={styles.linha}>
      <View style={[styles.icone, { backgroundColor: colors.primaryContainer }]}>
        <MaterialCommunityIcons name={icone} size={18} color={colors.primary} />
      </View>
      <Text variant="titleMedium" style={styles.texto}>
        {texto}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  icone: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", marginRight: 10 },
  texto: { fontWeight: "700" },
});
