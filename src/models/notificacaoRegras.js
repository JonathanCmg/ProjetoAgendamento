import { STATUS_AGENDAMENTO } from "./Agendamento";
import { calcularPrazoLimite } from "./execucaoRegras";

export const MINUTOS_AVISO_PRAZO = 60;

export function situacaoDoPrazo(agendamento, servico, agora = new Date()) {
  if (![STATUS_AGENDAMENTO.AGENDADO, STATUS_AGENDAMENTO.EM_ANDAMENTO].includes(agendamento.status)) return null;
  const limite = calcularPrazoLimite(agendamento, servico);
  if (!limite) return null;
  if (agora > limite) return "vencido";
  if ((limite - agora) / 60000 <= MINUTOS_AVISO_PRAZO) return "proximo";
  return null;
}
