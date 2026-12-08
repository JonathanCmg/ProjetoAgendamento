// Conteúdo de cartão com espaçamento fixo (o Card.Content do Paper não garante o espaço de baixo)
import { View } from "react-native";
 
export default function CorpoCartao({ children, style, semTopo = false }) {
  return <View style={[{ padding: 16, paddingTop: semTopo ? 0 : 16 }, style]}>{children}</View>;
}
 