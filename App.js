import { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import { ActivityIndicator, PaperProvider } from "react-native-paper";
import { MD3LightTheme } from "react-native-paper";
import { DefaultTheme as NavigationTheme, NavigationContainer } from "@react-navigation/native";
import { Provider, useDispatch, useSelector } from "react-redux";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase-init";
import store from "./store";
import { removerUsuarioLogado, setEmpresa, setUsuarioLogado } from "./src/slices/usuarioLogadoSlice";
import { buscarEmpresa, buscarUsuario, sair } from "./src/services/loginService";
import { estadoAuth } from "./src/services/estadoAuth";
import LoginStackNavigator from "./src/components/LoginStackNavigator";
import NavegadorLogado from "./src/components/NavegadorLogado";
import ErrorBoundary from "./src/components/ErrorBoundary";

const cores = {
  primary: "#176B62",
  onPrimary: "#FFFFFF",
  primaryContainer: "#C9EEE7",
  onPrimaryContainer: "#073B35",
  secondary: "#53656D",
  background: "#F4F7F8",
  surface: "#FFFFFF",
  surfaceVariant: "#E8EFF0",
  onSurface: "#172B33",
  onSurfaceVariant: "#52666D",
  outline: "#C7D3D5",
  error: "#BA1A1A",
};

const temaPapel = {
  ...MD3LightTheme,
  roundness: 16,
  colors: { ...MD3LightTheme.colors, ...cores },
};

const temaNavegacao = {
  ...NavigationTheme,
  colors: {
    ...NavigationTheme.colors,
    primary: cores.primary,
    background: cores.background,
    card: cores.surface,
    text: cores.onSurface,
    border: cores.outline,
    notification: cores.error,
  },
};

function Raiz() {
  const dispatch = useDispatch();
  const usuarioLogado = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {

    const cancelar = onAuthStateChanged(auth, async (usuarioAuth) => {

      if (estadoAuth.cadastrando) return;

      if (!usuarioAuth) {
        dispatch(removerUsuarioLogado());
        setCarregando(false);
        return;
      }

      try {
        const usuario = await buscarUsuario(usuarioAuth.uid);
        if (usuario && usuario.ativo) {
          const empresa = await buscarEmpresa(usuario.empresaId);
          dispatch(setEmpresa(empresa ? empresa.toPlain() : null));
          dispatch(setUsuarioLogado(usuario.toPlain()));
        } else {
          Alert.alert(
            "Acesso negado",
            usuario
              ? "Este usuário está desativado."
              : "Dados do usuário não encontrados no banco."
          );
          await sair();
        }
      } catch (error) {
        console.log("ERRO BUSCAR USUARIO:", error?.code, error?.message);
        Alert.alert("Erro", "Não foi possível carregar seus dados. Tente novamente.");
        await sair();
      }
      setCarregando(false);
    });

    return cancelar;
  }, []);

  if (carregando) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: cores.background }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return usuarioLogado ? <NavegadorLogado /> : <LoginStackNavigator />;
}

export default function App() {
  return (
    <Provider store={store}>
      <PaperProvider theme={temaPapel}>
        <NavigationContainer theme={temaNavegacao}>
          <ErrorBoundary>
            <Raiz />
          </ErrorBoundary>
        </NavigationContainer>
      </PaperProvider>
    </Provider>
  );
}
