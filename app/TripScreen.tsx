import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import axios from "axios";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { RootStackParamList } from './_layout';
import { useAuth } from "./AuthContext";

type NavigationProps = StackNavigationProp<RootStackParamList, "trip">;

export default function TripScreen() {

  const navigation = useNavigation<NavigationProps>();

  const [loading, setLoading] = useState(true)
  const [route, setRoute] = useState<any>()
  const [start, setStart] = useState(false)
  const [stations, setStations] = useState<any>()

  const { user } = useAuth()

  const handleConfirm = async () => {
    try {
      const res = await axios.patch(`http://192.168.3.240:4000/api/v1.0/routes/${route.id}/status/PREP_O/set`);
      const res1 = await axios.patch(`http://192.168.3.240:4000/api/v1.0/routes/${route.id}/mission/START/set`);
      const res2 = await axios.patch(`http://192.168.3.240:4000/api/v1.0/vehicles/${route.vehicle.id}/status/VSONTRIP/set`);
      await route.transitOrders.map(async (rvs: any) => await axios.patch(`http://192.168.3.240:4000/api/v1.0/transit-orders/${rvs.id}/status/TTOStatuses002/set`))
      if (res.data && res1.data && res2.data) {
        setStart(true)
      }
    } catch (error) {
      console.log(error)
    }

  }

  useEffect(() => {
    const getRoute = async () => {
      try {
        setLoading(true)
        const res = await axios.get(`http://192.168.3.240:4000/api/v1.0/drivers/${user.id}/routes`);
        const resS = await axios.get('http://192.168.3.240:4000/api/v1.0/stations')
        setStations(resS.data)

        if (res.data) {
          const routeTmp = res.data.filter((r: any) => !['INIT', 'DONE_I'].includes(r.status.id))[0]
          // console.log(routeTmp)
          setRoute(routeTmp);
          setStart(routeTmp?.status.id !== 'WAIT_CF_O')
          setLoading(false);
        }
      } catch (error) {
        console.log(error)
      }
    };

    getRoute();
  }, [user])

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <ScrollView
        style={{ flex: 1, width: "100%" }}
        contentContainerStyle={{ padding: 16 }}
      >
        <View style={{ width: "100%", flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Text style={styles.label}>
              Bắt đầu: <Text style={styles.value}>{route?.startCode}</Text>
            </Text>
            <Text style={styles.label}>
              Kết thúc: <Text style={styles.value}>{route?.endCode}</Text>
            </Text>
          </View>
          <TouchableOpacity style={{ ...styles.buttonMission, opacity: start ? 1 : 0.6 }} onPress={() => navigation.navigate('mission', { routeId: route.id })} disabled={!start}>
            <Text style={{ ...styles.title, ...styles.whiteText }}>NHIỆM VỤ</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.label}>
          Bắt đầu lúc: <Text style={styles.value}>{route?.startedAt}</Text>
        </Text>
        <Text style={styles.label}>
          Kết thúc lúc: <Text style={styles.value}>{route?.endedAt}</Text>
        </Text>

        <Text style={styles.subTitle}>Tài xế</Text>
        {route?.drivers?.map((d: any, idx: number) => (
          <View key={idx} style={styles.box}>
            <Text>
              {d.firstname} {d.lastname} ({d.username})
            </Text>
            <Text>Điện thoại: {d.phoneNumber}</Text>
            <Text>Email: {d.email}</Text>
            <Text>
              GPLX: {d.driverLicenseNumber} ({d.driverClass})
            </Text>
          </View>
        ))}

        <Text style={styles.subTitle}>Xe</Text>
        <View style={styles.box}>
          <Text>ID: {route?.vehicle?.id}</Text>
          <Text>Biển số: {route?.vehicle?.vehicleRegistrationPlate}</Text>
        </View>
      </ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingHorizontal: 32 }}>
        <TouchableOpacity style={{ ...styles.buttonCancel, opacity: start ? 0.6 : 1 }} onPress={handleConfirm} disabled={start}>
          <Text style={{ ...styles.title, ...styles.whiteText }}>HỦY BỎ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ ...styles.button, opacity: start ? 0.6 : 1 }} onPress={handleConfirm} disabled={start}>
          <Text style={{ ...styles.title, ...styles.whiteText }}>XÁC NHẬN</Text>
        </TouchableOpacity>
      </View>
    </View >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 20
  },
  buttonCancel: {
    backgroundColor: '#871414ff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'RobotoMono'
  },
  button: {
    backgroundColor: '#2F2F2F',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'RobotoMono'
  },
  buttonMission: {
    backgroundColor: "#195e51ff",
    marginVertical: 8,
    paddingHorizontal: 16,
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
  subTitle: { fontSize: 16, fontWeight: "600", marginTop: 20, marginBottom: 8 },
  label: { fontSize: 14, marginBottom: 4, color: "#333" },
  value: { fontWeight: "500", color: "#000" },
  box: {
    backgroundColor: "#F1F1F1",
    padding: 10,
    borderRadius: 6,
    marginBottom: 8,
  },
  stationBox: {
    backgroundColor: "#E8F5E9",
    padding: 10,
    borderRadius: 6,
    marginBottom: 8,
  },
});
