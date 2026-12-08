// Linha de botões no rodapé do cartão
import { View } from "react-native";
 
export default function AcoesCartao({ children }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "flex-end", flexWrap: "wrap", gap: 4, paddingHorizontal: 8, paddingBottom: 10 }}>
      {children}
    </View>
  );
}