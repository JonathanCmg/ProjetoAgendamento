import { useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Avatar, Text } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
} from "@react-navigation/drawer";
import { sair } from "../services/loginService";
import { observarNotificacoes } from "../services/notificacaoService";
import { MENU_PADRAO, MENU_POR_PERFIL } from "./menuPorPerfil";
import { ROTULOS_PERFIL } from "../models/perfis";

const Drawer = createDrawerNavigator();

const iconesPorTela = {
  Inicio: "view-dashboard-outline",
  Funcionarios: "account-group-outline",
  Servicos: "briefcase-outline",
  Agendamentos: "calendar-check-outline",
  Calendario: "calendar-month-outline",
  Acompanhamento: "map-marker-path",
  Empresa: "office-building-outline",
  MeusServicos: "clipboard-list-outline",
  Historico: "history",
  Notificacoes: "bell-outline",
};

function ConteudoMenu(props) {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const empresa = useSelector((state) => state.usuarioLogado.empresa);
  const iniciais = usuario?.nome
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

  async function deslogar() {
    try {
      await sair();
    } catch (error) {
      Alert.alert("Erro", "Não foi possível sair. Tente novamente.");
    }
  }

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.conteudoMenu}>
      <View style={styles.perfil}>
        <Avatar.Text size={54} label={iniciais || "U"} style={styles.avatar} />
        <Text variant="titleMedium" style={styles.nome} numberOfLines={1}>{usuario?.nome}</Text>
        <Text variant="bodySmall" style={styles.empresa} numberOfLines={1}>{empresa?.nome}</Text>
        <Text variant="labelSmall" style={styles.tipoPerfil}>
          {ROTULOS_PERFIL[usuario?.perfil] ?? usuario?.perfil}
        </Text>
      </View>
      <DrawerItemList {...props} />
      <DrawerItem label="Sair" onPress={deslogar} />
    </DrawerContentScrollView>
  );
}

export default function DrawerNavigator() {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const itens = MENU_POR_PERFIL[usuario?.perfil] ?? MENU_PADRAO;
  const [naoLidas, setNaoLidas] = useState(0);

  useEffect(() => {
    if (!usuario) return;
    return observarNotificacoes(
      usuario.empresaId, usuario.id,
      (lista) => setNaoLidas(lista.filter((n) => !n.lida).length),
      (error) => console.log("ERRO BADGE:", error?.code, error?.message)
    );
  }, [usuario]);

  return (
    <Drawer.Navigator
      drawerContent={(props) => <ConteudoMenu {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: "#FFFFFF" },
        headerTintColor: "#172B33",
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        drawerStyle: { backgroundColor: "#FFFFFF", width: 300 },
        drawerActiveTintColor: "#0D514A",
        drawerActiveBackgroundColor: "#C9EEE7",
        drawerInactiveTintColor: "#52666D",
        drawerLabelStyle: { fontWeight: "600", marginLeft: -16 },
        drawerItemStyle: { borderRadius: 12, marginHorizontal: 12 },
      }}
    >
      {itens.map((item) => (
        <Drawer.Screen
          key={item.name}
          name={item.name}
          component={item.component}
          options={{
            title: item.name === "Notificacoes" && naoLidas > 0 ? `${item.title} (${naoLidas})` : item.title,
            drawerIcon: ({ color, size }) => (
              <MaterialCommunityIcons name={iconesPorTela[item.name] ?? "circle-outline"} size={size} color={color} />
            ),
          }}
        />
      ))}
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  conteudoMenu: { paddingTop: 0 },
  perfil: { backgroundColor: "#E2F2EF", paddingHorizontal: 20, paddingTop: 42, paddingBottom: 22, marginBottom: 10 },
  avatar: { backgroundColor: "#176B62", marginBottom: 12 },
  nome: { color: "#172B33", fontWeight: "700" },
  empresa: { color: "#52666D", marginTop: 2 },
  tipoPerfil: { color: "#176B62", marginTop: 8, letterSpacing: 0.6 },
});
