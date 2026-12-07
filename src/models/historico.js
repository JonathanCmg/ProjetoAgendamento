export const novoEvento = (usuario, acao, texto) => ({
  em: new Date(),
  porId: usuario.id,
  porNome: usuario.nome,
  acao,
  texto,
});
