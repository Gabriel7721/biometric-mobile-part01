import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export type RegisterPushTokenResult = {
  expoPushToken: string | null;
  error?: string;
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotificationsAsync(): Promise<RegisterPushTokenResult> {
  try {
    if (!Device.isDevice) {
      return {
        expoPushToken: null,
        error:
          "Push notifications require a physical device for reliable testing.",
      };
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("notification-alert-v1", {
        name: "Notification Alerts",
        sound: "notification_alert.wav",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#0F172A",
        enableVibrate: true,
        lockscreenVisibility:
          Notifications.AndroidNotificationVisibility.PUBLIC,
        audioAttributes: {
          usage: Notifications.AndroidAudioUsage.NOTIFICATION,
          contentType: Notifications.AndroidAudioContentType.SONIFICATION,
        },
      });
    }

    const existingPermission = await Notifications.getPermissionsAsync();

    let finalStatus = existingPermission.status;

    if (existingPermission.status !== "granted") {
      const requestedPermission = await Notifications.requestPermissionsAsync();
      finalStatus = requestedPermission.status;
    }

    if (finalStatus !== "granted") {
      return {
        expoPushToken: null,
        error: "Notification permission was not granted.",
      };
    }

    const projectId =
      Constants.easConfig?.projectId ??
      Constants.expoConfig?.extra?.eas?.projectId;

    if (!projectId) {
      return {
        expoPushToken: null,
        error:
          "Missing EAS projectId. Run eas init and verify app.json/app.config.",
      };
    }

    const tokenResponse = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return {
      expoPushToken: tokenResponse.data,
    };
  } catch (error) {
    return {
      expoPushToken: null,
      error:
        error instanceof Error
          ? error.message
          : "Failed to register push notifications.",
    };
  }
}
