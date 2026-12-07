import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { useSelector } from "react-redux";
import { temPermissao } from "../models/permissoes";

export default function protegida(Tela, permissao) {
  return function TelaProtegida(props) {
    const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
    if (!temPermissao(usuario, permissao)) {
      return (
        <View style={styles.centro}>
          <Text variant="bodyLarge">Você não tem permissão para acessar esta tela.</Text>
        </View>
      );
    }
    return <Tela {...props} />;
  };
}

const styles = StyleSheet.create({ centro: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 } });
