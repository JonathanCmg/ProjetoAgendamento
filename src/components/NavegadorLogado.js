import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DrawerNavigator from "./DrawerNavigator";
import PageDetalheServico from "../pages/PageDetalheServico";

const Stack = createNativeStackNavigator();

export default function NavegadorLogado() {
  return (
    <Stack.Navigator>
      {/* O Drawer já tem o próprio cabeçalho, então escondemos o do Stack nele */}
      <Stack.Screen name="Drawer" component={DrawerNavigator} options={{ headerShown: false }} />
      <Stack.Screen
        name="DetalheServico"
        component={PageDetalheServico}
        options={{ title: "Detalhe do serviço" }}
      />
    </Stack.Navigator>
  );
}