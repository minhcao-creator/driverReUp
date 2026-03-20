import BottomSheet from '@gorhom/bottom-sheet';
import { RouteProp } from '@react-navigation/native';
import axios from 'axios';
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from "react-native";
import MapView, { Marker, Polyline, UrlTile } from "react-native-maps";
import { RootStackParamList } from './_layout';

type DirectionScreenRouteProp = RouteProp<RootStackParamList, 'direction'>;

export default function DirectionScreen({ route }: { route: DirectionScreenRouteProp }) {
  const { station } = route.params;
  const [location, setLocation] = useState<any>(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [routeData, setRouteData] = useState<any>();
  const [destination, setDestination] = useState<any>();
  const [instructions, setInstructions] = useState<any[]>([]);
  const [moving, setMoving] = useState(false); // Trạng thái di chuyển
  const [currentPosition, setCurrentPosition] = useState<any>(null); // Vị trí người dùng
  const [currentStep, setCurrentStep] = useState(0); // Bước chỉ dẫn hiện tại
  const sheetRef = useRef<BottomSheet>(null);

  useEffect(() => {
    // console.log('driection');
    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (moving && routeCoords.length > 0) {
      const interval = setInterval(() => {
        if (currentStep < routeCoords.length - 1) {
          setCurrentPosition(routeCoords[currentStep]);
          setCurrentStep((prevStep) => prevStep + 1);
        } else {
          clearInterval(interval);
        }
      }, 1000); // Cập nhật vị trí mỗi giây
      return () => clearInterval(interval);
    }
  }, [moving, currentStep, routeCoords]);

  const getCurrentLocation = async () => {
    let { status } = await Location.getForegroundPermissionsAsync();

    // console.log(status)
    // console.log(station.station)
    const res = await axios.get(`http://192.168.3.240:4000/api/v1.0/stations/${station.station}`);
    // console.log(res.data)
    if (status !== "granted") {
      let { status: newStatus } = await Location.requestForegroundPermissionsAsync();
      status = newStatus;
      Alert.alert("Lỗi", "Ứng dụng cần quyền truy cập vị trí.");
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    // console.log('location', location)
    const { latitude, longitude } = location.coords;
    setLocation({ latitude, longitude });

    if (res.data) {
      fetchDirections(latitude, longitude, res.data.latitude, res.data.longtitude);
      setDestination(res.data);
    }
  };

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
        setRouteData(data.routes[0]);
        setInstructions(data.routes[0].legs[0].steps);
      }
    } catch (error) {
      console.error("Lỗi khi lấy chỉ đường:", error);
    }
  };

  const startMoving = () => {
    setMoving(true);
  };

  const snapPoints = useMemo(() => ["3%", "30%", "50%", "100%"], []);

  return (
    <View style={styles.container}>
      {/* <MapView
          style={styles.map}
          provider={undefined}
          showsUserLocation={true}
          region={{
            latitude: currentPosition ? currentPosition.latitude : location?.latitude || 10.844834,
            longitude: currentPosition ? currentPosition.longitude : location?.longitude || 106.639579,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          <Marker coordinate={{ latitude: Number(destination?.latitude), longitude: Number(destination?.longtitude) }} title="Điểm đến" />
          {routeCoords.length > 0 && (
            <Polyline coordinates={routeCoords} strokeWidth={5} strokeColor="#60a887" />
          )}
          {currentPosition && (
            <Marker coordinate={currentPosition} title="Vị trí hiện tại" pinColor="blue" />
          )}
        </MapView> */}

      <MapView
        style={styles.map}
        provider={undefined}  // Quan trọng: ép không dùng Google
      // showsUserLocation={true}
      // region={{
      //   latitude: currentPosition ? currentPosition.latitude : location?.latitude || 10.844834,
      //   longitude: currentPosition ? currentPosition.longitude : location?.longitude || 106.639579,
      //   latitudeDelta: 0.05,
      //   longitudeDelta: 0.05,
      // }}
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
        />

        {destination && (
          <Marker
            coordinate={{
              latitude: Number(destination?.latitude),
              longitude: Number(destination?.longtitude),
            }}
            title="Điểm đến"
          />
        )}

        {routeCoords.length > 0 && (
          <Polyline coordinates={routeCoords} strokeWidth={5} strokeColor="#60a887" />
        )}

        {currentPosition && (
          <Marker
            coordinate={currentPosition}
            title="Vị trí hiện tại"
            pinColor="blue"
          />
        )}
      </MapView>

      {/* <BottomSheet
          ref={sheetRef}
          snapPoints={snapPoints}
          enableDynamicSizing={false}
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
            <TouchableOpacity style={styles.button} onPress={startMoving}>
              <Text style={styles.buttonText}>
                BẮT ĐẦU DI CHUYỂN
              </Text>
            </TouchableOpacity>
          </BottomSheetView>
        </BottomSheet> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  title: { letterSpacing: 0.7, fontSize: 16, fontWeight: "bold", fontFamily: 'RobotoMono' },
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

