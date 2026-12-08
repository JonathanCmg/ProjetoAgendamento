import BaseModel from "./BaseModel";

export const TIPOS_NOTIFICACAO = {
  NOVO: "novo_agendamento",
  ALTERACAO: "alteracao",
  CANCELAMENTO: "cancelamento",
  PRAZO: "prazo",
};

export default class Notificacao extends BaseModel {
  constructor(dados) {
    super(dados);
    this.tipo = dados?.tipo ?? "";
    this.titulo = dados?.titulo ?? "";
    this.mensagem = dados?.mensagem ?? "";
    this.destinatarioId = dados?.destinatarioId ?? null;
    this.agendamentoId = dados?.agendamentoId ?? null;
    this.lida = dados?.lida ?? false;
  }

  toFirestore() {
    return {
      ...super.toFirestore(),
      tipo: this.tipo,
      titulo: this.titulo,
      mensagem: this.mensagem,
      destinatarioId: this.destinatarioId,
      agendamentoId: this.agendamentoId,
      lida: this.lida,
    };
  }

  fromFirestore(snapshot, options) {
    super.fromFirestore(snapshot, options);
    const dados = snapshot.data(options);
    this.tipo = dados.tipo ?? "";
    this.titulo = dados.titulo ?? "";
    this.mensagem = dados.mensagem ?? "";
    this.destinatarioId = dados.destinatarioId ?? null;
    this.agendamentoId = dados.agendamentoId ?? null;
    this.lida = dados.lida ?? false;
    return this;
  }
}
