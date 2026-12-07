import Notificacao from "../models/Notificacao";
import BaseRepository from "./BaseRepository";

export default class NotificacaoRepository extends BaseRepository {
  constructor(empresaId) {
    super(Notificacao, "empresas", empresaId, "notificacoes");
  }
}
