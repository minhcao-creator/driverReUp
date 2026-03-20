import Ionicons from "@expo/vector-icons/Ionicons";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import axios from "axios";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { RootStackParamList } from "./_layout";
import { useAuth } from "./AuthContext";

const missionConfig: any = {
  START: { label: "Bắt đầu" },
  GET_VEHICLE: { label: "Lấy xe" },
  LOAD_GOODS: { label: "Xuất hàng" },
  EXIT_GATE: { label: "Ra cổng" },
  MOVE: { label: "Di chuyển" },
  ENTER_GATE: { label: "Vào cổng" },
  UNLOAD_GOODS: { label: "Nhập hàng" },
  RETURN_VEHICLE: { label: "Trả xe" },
  END: { label: "Kết thúc" },
};

const missionIds = [
  "START",
  "GET_VEHICLE",
  "LOAD_GOODS",
  "EXIT_GATE",
  "MOVE",
  "ENTER_GATE",
  "UNLOAD_GOODS",
  "RETURN_VEHICLE",
  "END",
];

type NavigationProps = StackNavigationProp<RootStackParamList, "mission">;
type RouteProps = RouteProp<RootStackParamList, "mission">;

export default function MissionScreen() {

  const navigation = useNavigation<NavigationProps>();

  const { routeId } = useRoute<RouteProps>().params;

  const [route, setRoute] = useState<any>()

  const [currentMission, setCurrentMission] = useState();

  const [doneMissions, setDoneMissions] = useState<string[]>();

  const [loading, setLoading] = useState(true);

  const [stations, setStations] = useState<any>();

  const { user } = useAuth();

  // Bottom sheet
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["3%", "30%", "50%", "100%"], []);

  const openMap = async (r: any) => {
    try {
      console.log('r', r)
      console.log(route.id)

      await axios.patch(`http://192.168.3.240:4000/api/v1.0/routes/${route.id}/stations/${r.station}/update`, {
        ordinalNumber: r.ordinalNumber,
        etd: r.etd,
        eta: r.eta,
        departuredAt: r.departuredAt,
        arrivedAt: r.arrivedAt,
        flag: true
      })

      const s = stations?.find((x: any) => x.id === r.station);
      if (!s) return;

      const label = "Điểm đến";
      const url = `https://www.google.com/maps/search/?api=1&query=${s.latitude},${s.longtitude}&query_place_id=${label}`;
      Linking.openURL(url);
    } catch (error) {
      console.log(error)
    }

  };

  const handleConfirm = async (m: string) => {
    try {
      setDoneMissions([...doneMissions, m]);
      const currentIndex = missionIds.indexOf(m);
      if (currentIndex < missionIds.length - 1) {
        setCurrentMission(missionIds[currentIndex + 1]);
        await axios.patch(`http://192.168.3.240:4000/api/v1.0/routes/${route.id}/mission/${missionIds[currentIndex + 1]}/set`)
      }
      if (m === "EXIT_GATE") {
        await axios.patch(`http://192.168.3.240:4000/api/v1.0/routes/${route.id}/status/PREP_I/set`);
      }
      if (m === "MOVE") {
        sheetRef.current?.close();
      }
    } catch (error) {
      console.log(error)
    }

  };

  useEffect(() => {
    const getRoute = async () => {
      try {
        setLoading(true);
        if (!user) return

        const res = await axios.get(`http://192.168.3.240:4000/api/v1.0/routes/${routeId}`);
        const resS = await axios.get(
          "http://192.168.3.240:4000/api/v1.0/stations"
        );
        if (res.data && resS.data) {
          const currentIndex = missionIds.indexOf(res.data.mission?.id);
          setCurrentMission(res.data.mission?.id)
          setDoneMissions(missionIds.slice(0, currentIndex + 1))
          setRoute(res.data);
          setStations(resS.data);
          setLoading(false);
        }

      } catch (error) {
        console.log(error)
      }
    };

    getRoute();
  }, [user]);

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
        {missionIds.map((m) => {
          const cfg = missionConfig[m];
          const isActive = currentMission === m;
          const isDone = doneMissions?.includes(m);

          return (
            <View
              key={m}
              style={[
                styles.missionBox,
                { backgroundColor: isActive ? "#E0E0E0" : "#F9F9F9" },
              ]}
            >
              <View style={styles.row}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Ionicons
                    name={isDone ? "checkmark-circle" : "time-outline"}
                    size={20}
                    color={isDone ? "green" : "gray"}
                  />
                  <Text style={[styles.missionText]}>
                    {cfg.label}
                  </Text>
                </View>

                {isActive && (
                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={() => handleConfirm(m)}
                  >
                    <Text style={styles.confirmText}>XÁC NHẬN</Text>
                  </TouchableOpacity>
                )}
              </View>

              {m === "MOVE" && isActive && (
                <TouchableOpacity
                  onPress={() => sheetRef.current?.expand()}
                  style={{ marginTop: 8 }}
                >
                  <Text style={{ color: "#29a891ff" }}>Xem trạm dừng</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>

      {currentMission === "MOVE" && (
        <BottomSheet
          ref={sheetRef}
          snapPoints={snapPoints}
          enableDynamicSizing={false}
        >
          <BottomSheetView style={styles.sheetContent}>
            <Text style={styles.sheetTitle}>Danh sách trạm</Text>
            {route?.routeVisitsStations?.sort((a: any, b: any) => a.ordinalNumber - b.ordinalNumber).map((r: any, index: number) => (
              <TouchableOpacity
                style={{ ...styles.button, backgroundColor: r.flag ? "#8e8e8eff" : "#2F2F2F", }}
                key={index}
                onPress={() => openMap(r)}
                disabled={r.flag || r.station == 'WAREHOUSE-001'}
              >
                <Text style={styles.buttonText}>{r.station}</Text>
              </TouchableOpacity>
            ))}
          </BottomSheetView>
        </BottomSheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  missionBox: {
    padding: 12,
    marginBottom: 8,
    borderRadius: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  missionText: {
    fontWeight: "bold",
    fontFamily: 'RobotoMono'
  },
  confirmButton: {
    backgroundColor: "#195e51ff",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  confirmText: {
    color: "#fff",
    fontWeight: "600",
    fontFamily: 'RobotoMono'
  },
  sheetContent: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    gap: 20,
  },
  sheetTitle: {
    fontWeight: "bold",
    marginBottom: 12,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 4,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    letterSpacing: 1,
  },
});
