import Agendamento, { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { novoEvento } from "../models/historico";
import { encontrarProblemas } from "../models/integridade";
import { exigirPermissao, PERMISSOES } from "../models/permissoes";
import AgendamentoRepository from "../repositories/AgendamentoRepository";
import EmpresaRepository from "../repositories/EmpresaRepository";
import ServicoRepository from "../repositories/ServicoRepository";
import UsuarioRepository from "../repositories/UsuarioRepository";

async function carregarTudo(usuario) {
  exigirPermissao(usuario, PERMISSOES.GERENCIAR_EMPRESA, usuario.empresaId);
  const [empresa, usuarios, servicos, agendamentos] = await Promise.all([
    new EmpresaRepository().buscarId(usuario.empresaId),
    new UsuarioRepository().buscarPorEmpresa(usuario.empresaId),
    new ServicoRepository(usuario.empresaId).listarTodos(),
    new AgendamentoRepository(usuario.empresaId).listarTodos(),
  ]);
  return { empresa, usuarios, servicos, agendamentos };
}

export async function gerarBackup(usuario) {
  const { empresa, usuarios, servicos, agendamentos } = await carregarTudo(usuario);
  return JSON.stringify(
    {
      geradoEm: new Date().toISOString(),
      empresa: empresa?.toPlain() ?? null,
      usuarios: usuarios.map((u) => u.toPlain()),
      servicos: servicos.map((s) => ({ id: s.getId(), ...s.toFirestore() })),
      agendamentos: agendamentos.map((a) => ({ id: a.getId(), ...a.toFirestore() })),
    },
    null,
    2
  );
}

export async function verificarIntegridade(usuario) {
  const { usuarios, servicos, agendamentos } = await carregarTudo(usuario);
  return encontrarProblemas({ agendamentos, servicos, usuarios });
}

export async function anonimizarClientesEncerrados(usuario) {
  const { agendamentos } = await carregarTudo(usuario);
  const repo = new AgendamentoRepository(usuario.empresaId);
  let total = 0;
  for (const a of agendamentos) {
    const encerrado = [STATUS_AGENDAMENTO.CONCLUIDO, STATUS_AGENDAMENTO.CANCELADO].includes(a.status);
    if (!encerrado || a.cliente.nome === "Cliente anonimizado") continue;
    a.cliente = { nome: "Cliente anonimizado", telefone: "", cpf: "" };
    a.historico = [...a.historico, novoEvento(usuario, "anonimizado", "Dados pessoais do cliente anonimizados (LGPD).")];
    await repo.salvar(a);
    total++;
  }
  return total;
}

export { Agendamento };
