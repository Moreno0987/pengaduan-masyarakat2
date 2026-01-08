import { View, Text, StyleSheet } from "react-native";

type ErrorMessageProps = {
  message: string;
};

export default function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: "#fdecea",
    borderRadius: 8,
  },
  text: {
    color: "#d32f2f",
    fontSize: 14,
    textAlign: "center",
  },
});
