import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import axios from "axios";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { jwtDecode } from "jwt-decode";
import React, { createContext, useContext, useEffect, useState } from "react";
import { ActivityIndicator, Alert, View } from "react-native";
import { RootStackParamList } from './_layout';

interface AuthContextType {
  user: any;
}


export const AuthContext = createContext<AuthContextType>({
  user: null
});
type NavigationProps = StackNavigationProp<RootStackParamList, "login">;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [expoPushToken, setExpoPushToken] = useState("");
  const [notification, setNotification] = useState<any>(null);
  const [loading, setLoading] = useState(true)
  const navigation = useNavigation<NavigationProps>();

  useEffect(() => {

    const checkAuth = async () => {
      try {
        setLoading(true)

        const token = await AsyncStorage.getItem("authToken")

        if (!token) return navigation.navigate('login');

        const decoded = jwtDecode(token || "");

        console.log(decoded)

        const res = await axios.get(`http://192.168.3.240:4000/api/v1.0/users/${decoded.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.data) {
          setUser(res.data)
          setLoading(false)
        }

      } catch (error) {
        // await logout();
        // navigation.navigate('login');
        console.log(error)
      }
    };

    checkAuth();

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,  // mới
        shouldShowList: true,    // mới
      }),
    });
    async function registerForPushNotifications() {
      if (!Device.isDevice) {
        Alert.alert("Bạn phải chạy trên thiết bị thực để lấy token!");
        return;
      }

      const { status } = await Notifications.getPermissionsAsync();
      if (status !== "granted") {
        const { status: newStatus } = await Notifications.requestPermissionsAsync();
        if (newStatus !== "granted") {
          Alert.alert("Bạn chưa cấp quyền nhận thông báo!");
          return;
        }
      }

      try {
        const { data: token } = await Notifications.getExpoPushTokenAsync({
          projectId: "4dac48fb-6382-467b-9d77-d1b5211c3bdb",
        });
        // console.log("Expo Push Token:", token);
        setExpoPushToken(token);
      } catch (error) {
        console.error("Lỗi khi lấy token:", error);
      }
    }

    registerForPushNotifications();

    const notificationListener = Notifications.addNotificationReceivedListener((notification) => {
      // console.log("Thông báo nhận được:", notification);
      setNotification(notification);
    });

    const responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
      // console.log("Người dùng đã nhấn vào thông báo:", response);
    });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };

  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={{ user }}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => {
  const context = useContext(AuthContext);
  return context;
};
