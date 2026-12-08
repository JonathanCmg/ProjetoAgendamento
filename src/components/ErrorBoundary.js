import { Component } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Text } from "react-native-paper";

export default class ErrorBoundary extends Component {
  state = { erro: null };
  static getDerivedStateFromError(erro) {
    return { erro };
  }
  componentDidCatch(erro) {
    console.log("ERRO GLOBAL:", erro?.message);
  }
  render() {
    if (!this.state.erro) return this.props.children;
    return (
      <View style={styles.centro}>
        <Text variant="titleMedium">Ocorreu um erro inesperado.</Text>
        <Button mode="contained" onPress={() => this.setState({ erro: null })} style={styles.botao}>
          Tentar novamente
        </Button>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  centro: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  botao: { marginTop: 16 },
});
