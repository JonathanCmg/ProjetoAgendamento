
// ------------ SÓ PARA TESTE ------ 
// cria/apaga serviços e agendamentos de exemplo para o usuário logado usando o próprio app -----  Todos os ids começam com "teste-"

import { deleteDoc, doc, setDoc } from "firebase/firestore";
import { db } from "../../firebase-init";
import Agendamento, { STATUS_AGENDAMENTO } from "../models/Agendamento";
import Servico from "../models/Servico";

const IDS_SERVICOS = ["teste-servico-1", "teste-servico-2"];
const IDS_AGENDAMENTOS = ["teste-ag-atrasado", "teste-ag-hoje", "teste-ag-amanha", "teste-ag-historico"];

const emHoras = (base, horas) => new Date(base.getTime() + horas * 3600000);

const cliente = (nome) => ({ nome, telefone: "(00) 90000-0000" });
const endereco = (numero) => ({
  cep: "80000-000",
  logradouro: "Rua XV de Novembro",
  numero: String(numero),
  cidade: "Curitiba",
  lat: null,
  lng: null,
});

export async function criarDadosDeTeste(usuario) {
  const empresaId = usuario.empresaId;
  const agora = new Date();

  // Serviço 1: sem exigências. Serviço 2: exige descrição ao finalizar (testa RN21).
  const servico1 = new Servico({
    nome: "Teste - Instalação",
    descricao: "Instalação de equipamento no local do cliente.",
    duracaoEstimadaMin: 60,
    prazoMaximoMin: 120,
    informacoesAdicionais: "Levar escada e ferramentas.",
    tarefas: [{ titulo: "Conferir material" }, { titulo: "Testar o equipamento" }],
  });
  const servico2 = new Servico({
    nome: "Teste - Manutenção (exige descrição)",
    descricao: "Manutenção preventiva.",
    duracaoEstimadaMin: 90,
    prazoMaximoMin: 240,
  });
  await setDoc(doc(db, "empresas", empresaId, "servicos", IDS_SERVICOS[0]), servico1.toFirestore());
  await setDoc(doc(db, "empresas", empresaId, "servicos", IDS_SERVICOS[1]), {
    ...servico2.toFirestore(),
    exigeDescricao: true,
  });

  const base = { executorId: usuario.id, criadoPorId: usuario.id };
  const agendamentos = {
    // início há 4h com prazo de 2h => aparece como atrasado, em "Hoje"
    [IDS_AGENDAMENTOS[0]]: new Agendamento({
      ...base,
      servicoId: IDS_SERVICOS[0],
      inicioPrevisto: emHoras(agora, -4),
      fimPrevisto: emHoras(agora, -3),
      cliente: cliente("Cliente Atrasado"),
      endereco: endereco(100),
      observacoes: "Cliente pediu para ligar antes de chegar.",
    }),
    // daqui a 1h, serviço que exige descrição, aparece em "Hoje"
    [IDS_AGENDAMENTOS[1]]: new Agendamento({
      ...base,
      servicoId: IDS_SERVICOS[1],
      inicioPrevisto: emHoras(agora, 1),
      fimPrevisto: emHoras(agora, 2.5),
      cliente: cliente("Cliente de Hoje"),
      endereco: endereco(200),
    }),
    // amanhã, aparece em "Próximos"
    [IDS_AGENDAMENTOS[2]]: new Agendamento({
      ...base,
      servicoId: IDS_SERVICOS[0],
      inicioPrevisto: emHoras(agora, 24),
      fimPrevisto: emHoras(agora, 25),
      cliente: cliente("Cliente de Amanhã"),
      endereco: endereco(300),
    }),
    // já concluído ontem, aparece em "Histórico"
    [IDS_AGENDAMENTOS[3]]: new Agendamento({
      ...base,
      servicoId: IDS_SERVICOS[0],
      inicioPrevisto: emHoras(agora, -24),
      fimPrevisto: emHoras(agora, -23),
      cliente: cliente("Cliente do Histórico"),
      endereco: endereco(400),
      status: STATUS_AGENDAMENTO.CONCLUIDO,
      execucao: {
        inicioReal: emHoras(agora, -24),
        fimReal: new Date(emHoras(agora, -24).getTime() + 75 * 60000),
        tempoRealMin: 75,
        observacoes: "Serviço feito sem problemas.",
        justificativaAtraso: "",
        fotos: [],
      },
    }),
  };

  for (const [id, ag] of Object.entries(agendamentos)) {
    await setDoc(doc(db, "empresas", empresaId, "agendamentos", id), ag.toFirestore());
  }
}

export async function apagarDadosDeTeste(usuario) {
  const empresaId = usuario.empresaId;
  for (const id of IDS_AGENDAMENTOS) await deleteDoc(doc(db, "empresas", empresaId, "agendamentos", id));
  for (const id of IDS_SERVICOS) await deleteDoc(doc(db, "empresas", empresaId, "servicos", id));
}