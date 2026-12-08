import { PERFIS } from "./perfis";

export const PERMISSOES = {
  VER_SERVICOS: "ver_servicos",
  GERENCIAR_SERVICOS: "gerenciar_servicos",
  GERENCIAR_FUNCIONARIOS: "gerenciar_funcionarios",
  GERENCIAR_AGENDAMENTOS: "gerenciar_agendamentos",
  EXECUTAR_SERVICOS: "executar_servicos",
  GERENCIAR_EMPRESA: "gerenciar_empresa",
  VER_CALENDARIO: "ver_calendario",
  VER_DASHBOARD: "ver_dashboard",
  VER_ACOMPANHAMENTO: "ver_acompanhamento",
};

const P = PERMISSOES;

export const PERMISSOES_POR_PERFIL = {
  [PERFIS.ADMINISTRADOR]: Object.values(P),
  [PERFIS.AGENDADOR]: [P.VER_SERVICOS, P.GERENCIAR_AGENDAMENTOS, P.VER_CALENDARIO, P.VER_DASHBOARD, P.VER_ACOMPANHAMENTO],
  [PERFIS.EXECUTOR]: [P.EXECUTAR_SERVICOS],
};

export function temPermissao(usuario, permissao) {
  return !!usuario?.ativo && (PERMISSOES_POR_PERFIL[usuario.perfil] ?? []).includes(permissao);
}

export function exigirPermissao(usuario, permissao, empresaId) {
  if (!temPermissao(usuario, permissao)) throw new Error("Você não tem permissão para esta ação.");
  if (empresaId && usuario.empresaId !== empresaId) throw new Error("Acesso negado.");
}
