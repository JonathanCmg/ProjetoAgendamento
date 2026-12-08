import { createNativeStackNavigator } from "@react-navigation/native-stack";
import PageLogin from "../pages/PageLogin";
import PageCadastro from "../pages/PageCadastro";
import PageRecuperarSenha from "../pages/PageRecuperarSenha";

const Stack = createNativeStackNavigator();

export default function LoginStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#FFFFFF" },
        headerTintColor: "#172B33",
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: "#F4F7F8" },
      }}
    >
      <Stack.Screen name="Login" component={PageLogin} options={{ headerShown: false }} />
      <Stack.Screen name="Cadastro" component={PageCadastro} options={{ title: "Cadastrar empresa" }} />
      <Stack.Screen name="RecuperarSenha" component={PageRecuperarSenha} options={{ title: "Recuperar senha" }} />
    </Stack.Navigator>
  );
}
