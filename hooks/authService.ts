import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';


const API_URL = 'http://192.168.3.240:4000/api/v1.0/auth/login';

//AIzaSyA-1Nmvdh7K8fZN1URECUmprCJCAmdnv3c

export const login = async (id: string, password: string): Promise<boolean> => {
  try {
    const response = await axios.post('http://192.168.3.240:4000/api/v1.0/auth/login', { id, password });
    const token = response.data.accessToken;
    // console.log(token)

    if (!token) return false

    await AsyncStorage.setItem('authToken', token);

    return true
  } catch (error: any) {
    console.error('Login failed:', error.response?.data || error.message);
    throw error;
  }
};

export const getToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem('authToken');
};

export const logout = async (): Promise<void> => {
  await AsyncStorage.removeItem('authToken');

};
