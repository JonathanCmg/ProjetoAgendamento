// src/components/ChipStatus.js
import { Chip } from "react-native-paper";
import { coresStatus } from "../theme/tema";
import { ROTULOS_STATUS } from "../utils/formatarData";

const ICONES = {
  agendado: "calendar-clock",
  em_andamento: "play-circle-outline",
  concluido: "check-circle-outline",
  cancelado: "close-circle-outline",
};

export default function ChipStatus({ status }) {
  const cor = coresStatus[status] ?? coresStatus.agendado;
  return (
    <Chip compact icon={ICONES[status] ?? "calendar-clock"} selectedColor={cor.texto} style={{ backgroundColor: cor.fundo }}>
      {ROTULOS_STATUS[status] ?? status}
    </Chip>
  );
}

export function ChipAtrasado() {
  const cor = coresStatus.atrasado;
  return (
    <Chip compact icon="clock-alert-outline" selectedColor={cor.texto} style={{ backgroundColor: cor.fundo }}>
      Atrasado
    </Chip>
  );
}
