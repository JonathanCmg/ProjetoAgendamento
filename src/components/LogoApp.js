import { StyleSheet, View } from "react-native";
import { useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function LogoApp({ tamanho = 88, variante = "escura" }) {
  const { colors } = useTheme();
  const clara = variante === "clara";
  const fundo = clara ? "#FFFFFF" : colors.primary;
  const icone = clara ? colors.primary : "#FFFFFF";
  const borda = clara ? colors.primary : colors.background;
  const selo = tamanho * 0.42;

  return (
    <View style={{ width: tamanho, height: tamanho }}>
      <View style={[styles.quadrado, { width: tamanho, height: tamanho, borderRadius: tamanho * 0.26, backgroundColor: fundo }]}>
        <MaterialCommunityIcons name="calendar-blank" size={tamanho * 0.62} color={icone} />
      </View>
      <View
        style={[
          styles.selo,
          {
            width: selo,
            height: selo,
            borderRadius: selo / 2,
            right: -tamanho * 0.08,
            bottom: -tamanho * 0.08,
            borderWidth: tamanho * 0.05,
            borderColor: borda,
            backgroundColor: colors.secondary,
          },
        ]}
      >
        <MaterialCommunityIcons name="check" size={selo * 0.62} color="#FFFFFF" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  quadrado: { alignItems: "center", justifyContent: "center" },
  selo: { position: "absolute", alignItems: "center", justifyContent: "center" },
});