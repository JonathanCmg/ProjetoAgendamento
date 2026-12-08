
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "react-native-paper";

import PageLogin from "../pages/PageLogin";
import PageCadastro from "../pages/PageCadastro";
import PageRecuperarSenha from "../pages/PageRecuperarSenha";

const Stack = createNativeStackNavigator();

export default function LoginStackNavigator() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          color: colors.onSurface,
          fontWeight: "bold",
        },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Login"
        component={PageLogin}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Cadastro"
        component={PageCadastro}
        options={{ title: "Cadastrar empresa" }}
      />
      <Stack.Screen
        name="RecuperarSenha"
        component={PageRecuperarSenha}
        options={{ title: "Recuperar senha" }}
      />
    </Stack.Navigator>
  );
}
