// Câmera -> compressão -> upload para o Supabase Storage.
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { fileUpload } from "../../supabase-init";

const LARGURA_MAXIMA = 1280; // px: suficiente para ver o serviço, bem menor que a foto original
const QUALIDADE_JPEG = 0.6;

// RNF13: pede permissão antes de abrir a câmera.
// Retorna "concedida", "negada" (pode pedir de novo) ou "bloqueada" (só nas configurações do aparelho).
export async function garantirPermissaoCamera() {
  const atual = await ImagePicker.getCameraPermissionsAsync();
  if (atual.granted) return "concedida";
  if (!atual.canAskAgain) return "bloqueada";
  const pedido = await ImagePicker.requestCameraPermissionsAsync();
  if (pedido.granted) return "concedida";
  return pedido.canAskAgain ? "negada" : "bloqueada";
}

async function tirarFoto() {
  try {
    const resultado = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (resultado.canceled) return null;
    return resultado.assets[0].uri;
  } catch (error) {
    console.log("ERRO CAMERA:", error?.message);
    throw new Error("Não foi possível abrir a câmera. Tente novamente.");
  }
}

// RNF14: reduz a largura e recomprime em JPEG; devolve { uri, base64 }.
// Funciona com a API nova do expo-image-manipulator (SDK 52+) e com a antiga (manipulateAsync).
async function comprimirFoto(uri) {
  try {
    if (ImageManipulator.ImageManipulator?.manipulate) {
      const contexto = ImageManipulator.ImageManipulator.manipulate(uri);
      contexto.resize({ width: LARGURA_MAXIMA });
      const imagem = await contexto.renderAsync();
      return await imagem.saveAsync({
        compress: QUALIDADE_JPEG,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      });
    }
    return await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: LARGURA_MAXIMA } }],
      { compress: QUALIDADE_JPEG, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );
  } catch (error) {
    console.log("ERRO COMPRIMIR FOTO:", error?.message);
    throw new Error("Não foi possível processar a foto. Tente novamente.");
  }
}

async function enviarFoto(empresaId, agendamentoId, arquivo) {
  const nome = `${empresaId}/${agendamentoId}/${Date.now()}`;
  try {
    const url = await fileUpload({ uri: arquivo.uri, base64: arquivo.base64 }, nome);
    return { url, path: `${nome}.jpg`, tiradaEm: new Date().toISOString() };
  } catch (error) {
    console.log("ERRO UPLOAD SUPABASE:", error?.message);
    throw new Error("Não foi possível enviar a foto. Verifique a conexão e as permissões do bucket no Supabase.");
  }
}

// Fluxo completo. Retorna { status: "ok", foto } ou { status: "negada" | "bloqueada" | "cancelada" }.
export async function capturarEEnviarFoto(empresaId, agendamentoId) {
  const permissao = await garantirPermissaoCamera();
  if (permissao !== "concedida") return { status: permissao };

  const uri = await tirarFoto();
  if (!uri) return { status: "cancelada" };

  const comprimida = await comprimirFoto(uri);

  const foto = await enviarFoto(empresaId, agendamentoId, comprimida);
  return { status: "ok", foto };
}