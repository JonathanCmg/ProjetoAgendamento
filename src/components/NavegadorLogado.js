
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "react-native-paper";
import { useEffect } from "react";
import { useSelector } from "react-redux";

import DrawerNavigator from "./DrawerNavigator";
import PageDetalheServico from "../pages/PageDetalheServico";
import PageFormFuncionario from "../pages/PageFormFuncionario";
import PageFormServico from "../pages/PageFormServico";
import PageFormAgendamento from "../pages/PageFormAgendamento";
import PageDetalheAgendamento from "../pages/PageDetalheAgendamento";

import { PERMISSOES, temPermissao } from "../models/permissoes";
import { verificarPrazos } from "../services/notificacaoService";

const Stack = createNativeStackNavigator();

export default function NavegadorLogado() {
  const { colors } = useTheme();
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);

  useEffect(() => {
    if (!temPermissao(usuario, PERMISSOES.EXECUTAR_SERVICOS)) return;

    const checar = () =>
      verificarPrazos(usuario).catch((e) =>
        console.log("ERRO PRAZOS:", e?.code, e?.message)
      );

    checar();
    const id = setInterval(checar, 5 * 60000);
    return () => clearInterval(id);
  }, [usuario]);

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
        name="Drawer"
        component={DrawerNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="DetalheServico"
        component={PageDetalheServico}
        options={{ title: "Detalhe do serviço" }}
      />
      <Stack.Screen
        name="DetalheAgendamento"
        component={PageDetalheAgendamento}
        options={{ title: "Agendamento" }}
      />
      <Stack.Screen name="FormFuncionario" component={PageFormFuncionario} />
      <Stack.Screen name="FormServico" component={PageFormServico} />
      <Stack.Screen name="FormAgendamento" component={PageFormAgendamento} />
    </Stack.Navigator>
  );
}
