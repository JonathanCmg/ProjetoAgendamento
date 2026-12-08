import { useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Avatar, Badge, Chip, Text, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
} from "@react-navigation/drawer";
import LogoApp from "../components/LogoApp";
import { ROTULOS_PERFIL } from "../models/perfis";
import { sair } from "../services/loginService";
import { observarNotificacoes } from "../services/notificacaoService";
import { iniciais } from "../utils/iniciais";
import { MENU_PADRAO, MENU_POR_PERFIL } from "./menuPorPerfil";

const Drawer = createDrawerNavigator();

// Ícone de cada item do menu (pelo nome da tela)
const ICONES_MENU = {
  Inicio: "home-outline",
  Funcionarios: "account-group-outline",
  Servicos: "wrench-outline",
  Agendamentos: "calendar-edit",
  Calendario: "calendar-month-outline",
  Acompanhamento: "clipboard-check-outline",
  Empresa: "domain",
  MeusServicos: "clipboard-list-outline",
  Historico: "history",
  Notificacoes: "bell-outline",
};

const ICONES_PERFIL = {
  administrador: "shield-account-outline",
  agendador: "calendar-edit",
  executor: "account-hard-hat",
};

function ConteudoMenu(props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const empresa = useSelector((state) => state.usuarioLogado.empresa);

  async function deslogar() {
    try {
      await sair();
    } catch (error) {
      Alert.alert("Erro", "Não foi possível sair. Tente novamente.");
    }
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <DrawerContentScrollView {...props} contentContainerStyle={styles.scroll}>
        <View style={[styles.cabecalho, { backgroundColor: colors.primary, paddingTop: insets.top + 20 }]}>
          <View style={styles.marca}>
            <LogoApp tamanho={40} variante="clara" />
            <Text variant="titleLarge" style={styles.nomeApp}>
              WorkSync
            </Text>
          </View>

          <View style={styles.usuario}>
            <Avatar.Text
              size={48}
              label={iniciais(usuario?.nome)}
              style={{ backgroundColor: colors.secondary }}
              color={colors.onSecondary}
            />
            <View style={styles.dados}>
              <Text variant="titleMedium" numberOfLines={1} style={styles.nomeUsuario}>
                {usuario?.nome}
              </Text>
              <Text variant="bodySmall" numberOfLines={1} style={styles.empresa}>
                {empresa?.nome}
              </Text>
            </View>
          </View>

          <Chip
            compact
            icon={ICONES_PERFIL[usuario?.perfil] ?? "account-outline"}
            style={[styles.perfil, { backgroundColor: colors.primaryContainer }]}
            selectedColor={colors.onPrimaryContainer}
          >
            {ROTULOS_PERFIL[usuario?.perfil] ?? usuario?.perfil}
          </Chip>
        </View>

        <View style={styles.itens}>
          <DrawerItemList {...props} />
        </View>
      </DrawerContentScrollView>

      <View style={[styles.rodape, { borderTopColor: colors.outlineVariant, paddingBottom: insets.bottom + 8 }]}>
        <DrawerItem
          label="Sair"
          icon={({ size }) => <MaterialCommunityIcons name="logout" size={size} color={colors.error} />}
          labelStyle={{ color: colors.error, fontWeight: "600" }}
          style={styles.itemSair}
          onPress={deslogar}
        />
      </View>
    </View>
  );
}

export default function DrawerNavigator() {
  const { colors } = useTheme();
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
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        drawerStyle: { width: 300, backgroundColor: colors.background },
        drawerActiveTintColor: colors.onPrimaryContainer,
        drawerActiveBackgroundColor: colors.primaryContainer,
        drawerInactiveTintColor: colors.onSurface,
        drawerItemStyle: { borderRadius: 14, marginHorizontal: 12, marginVertical: 2 },
        drawerLabelStyle: { fontWeight: "600" },
      }}
    >
      {itens.map((item) => (
        <Drawer.Screen
          key={item.name}
          name={item.name}
          component={item.component}
          options={{
            title: item.title,
            drawerIcon: ({ color, size }) => (
              <MaterialCommunityIcons name={ICONES_MENU[item.name] ?? "circle-outline"} size={size} color={color} />
            ),
            drawerLabel:
              item.name === "Notificacoes" && naoLidas > 0
                ? ({ color }) => (
                    <View style={styles.rotuloBadge}>
                      <Text style={{ color, fontWeight: "600" }}>{item.title}</Text>
                      <Badge style={{ backgroundColor: colors.secondary }}>{naoLidas}</Badge>
                    </View>
                  )
                : item.title,
          }}
        />
      ))}
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingTop: 0 },
  cabecalho: { paddingHorizontal: 20, paddingBottom: 20, borderBottomRightRadius: 32 },
  marca: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 },
  nomeApp: { color: "#FFFFFF", fontWeight: "800", letterSpacing: 1 },
  usuario: { flexDirection: "row", alignItems: "center", gap: 12 },
  dados: { flex: 1 },
  nomeUsuario: { color: "#FFFFFF", fontWeight: "700" },
  empresa: { color: "#CDEBE7" },
  perfil: { alignSelf: "flex-start", marginTop: 14 },
  itens: { paddingTop: 12 },
  rodape: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 },
  itemSair: { borderRadius: 14, marginHorizontal: 12 },
  rotuloBadge: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flex: 1 },
});