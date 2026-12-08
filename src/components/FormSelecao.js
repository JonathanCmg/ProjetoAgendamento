import { StyleSheet, View } from "react-native";
import { Chip, Text } from "react-native-paper";

export default function FormSelecao({ label, opcoes, valor, onChange, multiplo = false, vazio }) {
  const marcado = (id) => (multiplo ? valor.includes(id) : valor === id);
  function alternar(id) {
    if (!multiplo) return onChange(id);
    onChange(valor.includes(id) ? valor.filter((v) => v !== id) : [...valor, id]);
  }
  return (
    <View style={styles.container}>
      <Text variant="labelLarge">{label}</Text>
      {opcoes.length === 0 && !!vazio && <Text style={styles.vazio}>{vazio}</Text>}
      <View style={styles.chips}>
        {opcoes.map((o) => (
          <Chip key={o.id} selected={marcado(o.id)} showSelectedCheck onPress={() => alternar(o.id)}>
            {o.nome}
          </Chip>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  vazio: { marginTop: 8 },
});
