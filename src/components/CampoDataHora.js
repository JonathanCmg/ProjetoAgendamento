import { useState } from "react";
import { Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { Button, TextInput } from "react-native-paper";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { formatarData, formatarHora } from "../utils/formatarData";

export default function CampoDataHora({ label, valor, onChange, modo = "date", minimo }) {
  const [abertoIos, setAbertoIos] = useState(false);
  const texto = valor ? (modo === "date" ? formatarData(valor) : formatarHora(valor)) : "";
  const base = valor ?? new Date();
  const minimumDate = modo === "date" ? minimo : undefined;

  function abrir() {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: base,
        mode: modo,
        is24Hour: true,
        minimumDate,
        onChange: (evento, data) => {
          if (evento.type === "set" && data) onChange(data);
        },
      });
    } else {
      setAbertoIos(true);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={abrir} activeOpacity={0.7}>
        <View pointerEvents="none">
          <TextInput
            label={label}
            mode="outlined"
            value={texto}
            editable={false}
            right={<TextInput.Icon icon={modo === "date" ? "calendar" : "clock-outline"} />}
          />
        </View>
      </TouchableOpacity>
      {abertoIos && (
        <>
          <DateTimePicker
            value={base}
            mode={modo}
            display={modo === "date" ? "inline" : "spinner"}
            is24Hour
            minimumDate={minimumDate}
            onChange={(evento, data) => data && onChange(data)}
          />
          <Button onPress={() => setAbertoIos(false)}>Concluir</Button>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ container: { marginBottom: 12 } });
