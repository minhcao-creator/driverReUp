import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from './AuthContext';
import HomeScreen from './HomeScreen';
import LoginScreen from './LoginScreen';
import MissionScreen from './MissionScreen';
import ProtectedRoute from './ProtectedRoute';
import TripScreen from './TripScreen';

SplashScreen.preventAutoHideAsync();

export type RootStackParamList = {
  home: undefined;
  login: undefined;
  direction: { station: any };
  trip: undefined;
  mission: { routeId: any };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootLayout() {
  const [loaded] = useFonts({
    'RobotoMono': require('../assets/fonts/RobotoMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <Stack.Navigator initialRouteName='home' screenOptions={{
          headerStyle: {
            backgroundColor: "#B4DEC0"
          }
        }}>
          <Stack.Screen name="login" options={{ headerShown: false }}>
            {() => (
              <LoginScreen />
            )}
          </Stack.Screen>
          <Stack.Screen
            name="trip"
            options={{
              headerShown: true,
              headerTitle: () => (
                <Text
                  style={{
                    fontWeight: "bold",
                    color: "#000000",
                    letterSpacing: 2.4,
                    fontSize: 11,
                    fontFamily: "RobotoMono",
                  }}
                >
                  CHUYẾN HÀNG
                </Text>
              ),
              headerTitleAlign: "center",
            }}
          >
            {() => (
              <AuthProvider><TripScreen /></AuthProvider>
            )}
          </Stack.Screen>

          <Stack.Screen
            name="mission"
            options={{
              headerShown: true,
              headerTitle: () => (
                <Text
                  style={{
                    fontWeight: "bold",
                    color: "#000000",
                    letterSpacing: 2.4,
                    fontSize: 11,
                    fontFamily: "RobotoMono",
                  }}
                >
                  DANH SÁCH NHIỆM VỤ
                </Text>
              ),
              headerTitleAlign: "center",
            }}
          >
            {() => (
              <AuthProvider>
                <GestureHandlerRootView>
                  <MissionScreen />
                </GestureHandlerRootView>
              </AuthProvider>

            )}
          </Stack.Screen>

          <Stack.Screen name="home" options={{ headerShown: false }}>
            {() => (
              <AuthProvider>
                <ProtectedRoute>
                  <HomeScreen />
                </ProtectedRoute>
              </AuthProvider>
            )}
          </Stack.Screen>

        </Stack.Navigator>
        <StatusBar style="auto" />
      </SafeAreaView>
    </SafeAreaProvider >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#B4DEC0',
    fontFamily: 'RobotoMono',
    fontSize: 8,
  }
});
