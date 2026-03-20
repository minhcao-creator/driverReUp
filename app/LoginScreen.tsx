import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { login } from "../hooks/authService";
import { RootStackParamList } from './_layout';

type NavigationProps = StackNavigationProp<RootStackParamList, "login">;


export default function LoginScreen() {
  const navigation = useNavigation<NavigationProps>();

  const [id, onChangeId] = useState('');
  const [password, onChangePassword] = useState('');

  const handleLogin = async () => {
    try {
      const token = await login(id, password);
      // console.log(token)
      if (token) {
        navigation.navigate('home');
      }
    } catch (error: any) {
      Alert.alert('Đăng nhập thất bại!', error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };


  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>TÀI XẾ</Text>
        <View style={{ ...styles.fullWidth }}>
          <TextInput
            style={styles.input}
            onChangeText={onChangeId}
            placeholder="ID"
            keyboardType="numeric"
            value={id}
            placeholderTextColor="#BCBCBC"
          />
          <TextInput
            style={styles.input}
            onChangeText={onChangePassword}
            value={password}
            placeholder="PASSWORD"
            placeholderTextColor="#BCBCBC"
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={{ ...styles.title, ...styles.whiteText }}>ĐĂNG NHẬP</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.button}>
        <Text style={{ ...styles.title, ...styles.whiteText }}>NHẬP MẬT KHẨU</Text>
      </TouchableOpacity>
    </View >

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#B4DEC0',
    paddingVertical: 10,
    gap: 80
  },
  formContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    width: '80%',
    height: '60%',
    borderRadius: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20
  },
  title: {
    fontWeight: 700,
    letterSpacing: 2.4,
    fontSize: 11,
    fontFamily: 'RobotoMono'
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
  whiteText: {
    color: 'white'
  },
  input: {
    width: '80%',
    margin: 12,
    backgroundColor: 'white',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: 11,
    fontFamily: 'RobotoMono',
    letterSpacing: 2,
  },
  fullWidth: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  }
});
