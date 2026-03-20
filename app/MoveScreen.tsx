import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { RouteProp } from '@react-navigation/native';
import axios from "axios";
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import MapView, { Marker, Polyline } from "react-native-maps";
import { RootStackParamList } from './_layout';


type DirectionScreenRouteProp = RouteProp<RootStackParamList, 'direction'>;

export default function MoveScreen({ route }: { route: DirectionScreenRouteProp }) {
  const { station } = route.params
  // console.log(station)

  const [location, setLocation] = useState<any>(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [routeData, setRouteData] = useState<any>()
  const [region, setRegion] = useState(null);
  const [destination, setDestination] = useState<any>()
  const [instructions, setInstructions] = useState<any[]>([]);

  const sheetRef = useRef<BottomSheet>(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  // useEffect(() => {
  //   const watchPosition = async () => {
  //     await Location.watchPositionAsync(
  //       { accuracy: Location.Accuracy.High, distanceInterval: 10 },
  //       (newLocation) => {
  //         const { latitude, longitude } = newLocation.coords;
  //         setLocation({ latitude, longitude });

  //         // Kiểm tra nếu gần bước tiếp theo
  //         if (instructions.length > 0) {
  //           const nextStep = instructions[0];
  //           const distanceToNext = getDistance(latitude, longitude, nextStep.maneuver.location[1], nextStep.maneuver.location[0]);

  //           if (distanceToNext < 20) {
  //             // Xóa bước hiện tại, lấy bước tiếp theo
  //             setInstructions(instructions.slice(1));
  //           }
  //         }
  //       }
  //     );
  //   };
  //   watchPosition();
  //   console.log('hehe', instructions)
  // }, [instructions]);

  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Khoảng cách tính bằng mét
  };

  // Vị trí hiện tại
  const getCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    const res = await axios.get(`http://192.168.3.240:4000/api/v1.0/stations/${station.station}`)
    if (status !== "granted") {
      Alert.alert("Lỗi", "Ứng dụng cần quyền truy cập vị trí.");
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;
    setLocation({ latitude, longitude });

    if (res.data) {
      fetchDirections(latitude, longitude, res.data.latitude, res.data.longtitude);
      setDestination(res.data)
    }

  };


  const formatInstruction = (step: any) => {
    const { maneuver, distance, name } = step;
    const { type, modifier } = maneuver;

    // Xử lý các loại maneuver phổ biến
    let action = "";
    switch (type) {
      case "depart":
        action = `Bắt đầu đi trên đường ${name || "không tên"}`;
        break;
      case "turn":
        action = `Rẽ ${modifier} vào ${name || "đường tiếp theo"}`;
        break;
      case "end of road":
        action = `Cuối đường, rẽ ${modifier} vào ${name || "đường tiếp theo"}`;
        break;
      case "arrive":
        action = `Đến nơi tại ${name || "điểm đến"}`;
        break;
      default:
        action = `Đi tiếp ${distance}m`;
    }

    return `➡️ ${action} (${distance}m)`;
  };

  const snapPoints = useMemo(() => ["3%", "30%", "50%", "100%"], []);

  // Gọi OSRM API để lấy chỉ đường
  const fetchDirections = async (startLat: any, startLng: any, endLat: any, endLng: any) => {
    const url = `http://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?steps=true&overview=full&geometries=geojson`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.routes.length > 0) {
        const coords = data.routes[0].geometry.coordinates.map((coord: any) => ({
          latitude: coord[1],
          longitude: coord[0],
        }));
        setRouteCoords(coords);
        setRouteData(data.routes[0])
        setInstructions(data.routes[0].legs[0].steps)
        console.log('haha', data.routes[0].legs[0].steps)
      }
    } catch (error) {
      console.error("Lỗi khi lấy chỉ đường:", error);
    }
  };

  return (
    <GestureHandlerRootView>
      <View style={styles.container}>
        <MapView
          style={styles.map}
          showsUserLocation={true}
          region={{
            latitude: location ? location.latitude : 10.844834,
            longitude: location ? location.longitude : 106.639579,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,

          }}
        >

          <Marker coordinate={{ latitude: Number(destination?.latitude), longitude: Number(destination?.longtitude) }} title="Điểm đến" />

          {routeCoords.length > 0 && (
            <Polyline coordinates={routeCoords} strokeWidth={5} strokeColor="#60a887" />
          )}
        </MapView>

        <BottomSheet
          ref={sheetRef}
          snapPoints={snapPoints}
          enableDynamicSizing={false}
        // onChange={handleSheetChange}
        >
          <BottomSheetView style={styles.contentContainer}>
            <Text style={styles.title}>{destination?.name}</Text>
            <View style={{ flexDirection: 'row', gap: 30 }}>
              <View>
                <Text style={styles.text}>Khoảng cách</Text>
                <Text style={styles.text}>Thời gian</Text>
              </View>
              <View>
                <Text style={styles.text}>: {routeData?.distance} m</Text>
                <Text style={styles.text}>: {routeData?.duration} s</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.button}>
              <Text style={styles.buttonText}>
                BẮT ĐẦU
              </Text>
            </TouchableOpacity>
            <FlatList
              data={instructions}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <Text style={{ color: 'black' }}>{formatInstruction(item)}</Text>
              )}
            />
          </BottomSheetView>
        </BottomSheet>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  title: { letterSpacing: 1, fontSize: 16, fontWeight: "bold", fontFamily: 'RobotoMono' },
  text: { letterSpacing: 0.4, fontSize: 12, fontFamily: 'RobotoMono' },
  button: {
    backgroundColor: '#2F2F2F',
    paddingVertical: 8,
    width: '100%',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { color: "white", fontSize: 12, fontFamily: 'RobotoMono', fontWeight: "bold", letterSpacing: 2.4 },
  map: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    gap: 20
  },

});
