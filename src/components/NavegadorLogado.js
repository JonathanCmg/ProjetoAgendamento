import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DrawerNavigator from "./DrawerNavigator";
import PageDetalheServico from "../pages/PageDetalheServico";
import PageFormFuncionario from "../pages/PageFormFuncionario";
import PageFormServico from "../pages/PageFormServico";
import PageFormAgendamento from "../pages/PageFormAgendamento";
import PageDetalheAgendamento from "../pages/PageDetalheAgendamento";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { PERMISSOES, temPermissao } from "../models/permissoes";
import { verificarPrazos } from "../services/notificacaoService";

const Stack = createNativeStackNavigator();

export default function NavegadorLogado() {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);

  useEffect(() => {
    if (!temPermissao(usuario, PERMISSOES.EXECUTAR_SERVICOS)) return;
    const checar = () => verificarPrazos(usuario).catch((e) => console.log("ERRO PRAZOS:", e?.code, e?.message));
    checar();
    const id = setInterval(checar, 5 * 60000);
    return () => clearInterval(id);
  }, [usuario]);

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
      <Stack.Screen name="Drawer" component={DrawerNavigator} options={{ headerShown: false }} />
      <Stack.Screen
        name="DetalheServico"
        component={PageDetalheServico}
        options={{ title: "Detalhe do serviço" }}
      />
      <Stack.Screen name="DetalheAgendamento" component={PageDetalheAgendamento} options={{ title: "Agendamento" }} />
      <Stack.Screen name="FormFuncionario" component={PageFormFuncionario} />
      <Stack.Screen name="FormServico" component={PageFormServico} />
      <Stack.Screen name="FormAgendamento" component={PageFormAgendamento} />
    </Stack.Navigator>
  );
}
