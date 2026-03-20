import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RootStackParamList } from './_layout';
import { useAuth } from "./AuthContext";

type NavigationProps = StackNavigationProp<RootStackParamList, "login">;

const HomeScreen = () => {
  const navigation = useNavigation<NavigationProps>();

  const { user } = useAuth()

  // const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return
  }, [user]);

  const handleLogout = async () => {
    // await logout();
    navigation.navigate('login');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('trip')}>
        <Text style={{ ...styles.title, ...styles.whiteText }}>CHUYẾN HÀNG DỰ KIẾN</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#B4DEC0',
    paddingVertical: 10,
    gap: 80
  },
  button: {
    backgroundColor: '#2F2F2F',
    paddingVertical: 8,
    width: '90%',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'RobotoMono'
  },
  title: {
    fontWeight: 700,
    letterSpacing: 2.4,
    fontSize: 11,
    fontFamily: 'RobotoMono'
  },
  whiteText: {
    color: 'white'
  },
});

export default HomeScreen;
