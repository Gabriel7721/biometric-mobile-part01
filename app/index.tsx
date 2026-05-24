import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { registerForPushNotificationsAsync } from "../src/services/notificationService";

export default function HomeScreen() {
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    registerForPushNotificationsAsync().then((result) => {
      setToken(result.expoPushToken);
      setError(result.error);
      console.log("Expo Push Token:", result.expoPushToken);
      console.log("Push Error:", result.error);
    });
  }, []);

  return (
    <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
      <Text style={{ fontSize: 20, fontWeight: "700", color: "#ccc" }}>
        Biometric Application
      </Text>

      <Text style={{ marginTop: 16, color: "#ccc" }}>Push Token:</Text>

      <Text selectable style={{ marginTop: 8, color: "#ccc" }}>
        {token ?? "No token yet"}
      </Text>

      {error ? (
        <Text style={{ marginTop: 16, color: "red" }}>{error}</Text>
      ) : null}
    </View>
  );
}
