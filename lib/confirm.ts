// lib/confirm.ts
import { Alert, Platform } from "react-native";

/**
 * Yes/No confirmation that works on iOS, Android and web
 * (react-native-web's Alert.alert ignores buttons, so web uses window.confirm).
 */
export function confirm(title: string, message: string, confirmLabel = "OK"): Promise<boolean> {
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
        { text: confirmLabel, style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
