import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { Alert, Button, Platform, View } from 'react-native';

async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'ios') {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Không có quyền nhận thông báo!');
      return null;
    }
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  // console.log('Expo Push Token:', token);
  return token;
}

export default function App(): JSX.Element {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);

  useEffect(() => {
    registerForPushNotificationsAsync().then(token => {
      if (token) setExpoPushToken(token);
    });

    const subscription = Notifications.addNotificationReceivedListener(
      (notification: Notifications.Notification) => {
        Alert.alert('Thông báo mới', notification.request.content.body ?? '');
      }
    );

    return () => subscription.remove();
  }, []);

  const handleTestNotification = async () => {
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Test', body: 'Đây là thông báo thử nghiệm' },
      trigger: null, // trigger null = gửi ngay
    });
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Button title="Nhận thông báo thử" onPress={handleTestNotification} />
      {expoPushToken && (
        <View style={{ marginTop: 20 }}>
          <Button
            title="Xem token"
            onPress={() => Alert.alert('Expo Push Token', expoPushToken)}
          />
        </View>
      )}
    </View>
  );
}
