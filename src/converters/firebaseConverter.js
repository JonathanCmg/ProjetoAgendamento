export default function firebaseConverter(ModelClass) {
  return {
    toFirestore(modelo) {
      return modelo.toFirestore();
    },
    fromFirestore(snapshot, options) {
      return new ModelClass().fromFirestore(snapshot, options);
    },
  };
}
