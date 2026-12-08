// Identidade visual: verde-petróleo (confiança, "campo") + laranja queimado (ação) sobre um fundo off-white quente
import { MD3LightTheme } from "react-native-paper";
import { DefaultTheme as TemaNavegacaoPadrao } from "@react-navigation/native";

// Cores de cada situação do serviço (fundo do chip, texto e barra lateral do cartão)
export const coresStatus = {
  agendado: { fundo: "#DCE7F5", texto: "#1F3F66", barra: "#3D5A80" },
  em_andamento: { fundo: "#FFE2C8", texto: "#7A3E00", barra: "#E07A1F" },
  concluido: { fundo: "#D4EDDA", texto: "#14532D", barra: "#2E7D32" },
  cancelado: { fundo: "#E4E2DC", texto: "#4A4A44", barra: "#9AA29E" },
  atrasado: { fundo: "#FFDAD6", texto: "#8C1D18", barra: "#C62828" },
};

export const tema = {
  ...MD3LightTheme,
  roundness: 3,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#0B6E69",
    onPrimary: "#FFFFFF",
    primaryContainer: "#CDEBE7",
    onPrimaryContainer: "#00201E",
    secondary: "#D96C0F",
    onSecondary: "#FFFFFF",
    secondaryContainer: "#FFE0C2",
    onSecondaryContainer: "#3A1C00",
    tertiary: "#3D5A80",
    onTertiary: "#FFFFFF",
    tertiaryContainer: "#D6E3F8",
    onTertiaryContainer: "#0B1B33",
    background: "#F5F3EE",
    onBackground: "#1B1F1E",
    surface: "#FFFFFF",
    onSurface: "#1B1F1E",
    surfaceVariant: "#E9E5DC",
    onSurfaceVariant: "#4F5754",
    outline: "#8F9793",
    outlineVariant: "#D9D5CB",
    error: "#B3261E",
    onError: "#FFFFFF",
    errorContainer: "#FFDAD6",
    onErrorContainer: "#410002",
    surfaceTint: "#0B6E69",

    elevation: {
      level0: "transparent",
      level1: "#FFFFFF",
      level2: "#FBFAF7",
      level3: "#F8F6F1",
      level4: "#F8F6F1",
      level5: "#F5F3EE",
    },
  },
};

// Tema do React Navigation (cor do item ativo do menu, fundo das telas, bordas)
export const temaNavegacao = {
  ...TemaNavegacaoPadrao,
  colors: {
    ...TemaNavegacaoPadrao.colors,
    primary: tema.colors.primary,
    background: tema.colors.background,
    card: "#FFFFFF",
    text: tema.colors.onSurface,
    border: tema.colors.outlineVariant,
  },
};