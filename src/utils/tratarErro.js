export function mensagemDeErro(error) {
  if (error?.code === "unavailable" || error?.code === "auth/network-request-failed" || error?.name === "AbortError") {
    return "Sem conexão com o servidor. Verifique a internet e tente novamente.";
  }
  return error?.code ? "Não foi possível concluir a operação. Tente novamente." : error?.message ?? "Erro inesperado.";
}
