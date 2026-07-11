import React, { useState } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import axios from 'axios';

const kakaoApiKey = process.env.EXPO_PUBLIC_KAKAO_REST_API_KEY;

export default function RideScreen() {
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleMapPress = async (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;

    if (!origin) {
      setOrigin({ latitude, longitude });
    } else if (!destination) {
      const nextDestination = { latitude, longitude };
      setDestination(nextDestination);
      await calculateRoute(origin, nextDestination);
    } else {
      setOrigin({ latitude, longitude });
      setDestination(null);
      setDistance(null);
      setDuration(null);
    }
  };

  const calculateRoute = async (start, end) => {
    if (!kakaoApiKey) {
      Alert.alert('Configuration required', 'Set EXPO_PUBLIC_KAKAO_REST_API_KEY in your local .env file.');
      return;
    }

    setLoading(true);
    try {
      const url = `https://apis-navi.kakaomobility.com/v1/directions?origin=${start.longitude},${start.latitude}&destination=${end.longitude},${end.latitude}`;
      const res = await axios.get(url, {
        headers: {
          Authorization: `KakaoAK ${kakaoApiKey}`,
        },
      });

      const summary = res.data.routes[0]?.summary;
      if (summary) {
        setDistance((summary.distance / 1000).toFixed(2));
        setDuration((summary.duration / 60).toFixed(1));
      } else {
        Alert.alert('No route found', 'Kakao route information was not available.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Route calculation failed', 'Could not load Kakao route information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 37.5665,
          longitude: 126.9780,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        onPress={handleMapPress}
      >
        {origin && <Marker coordinate={origin} title="Origin" pinColor="green" />}
        {destination && <Marker coordinate={destination} title="Destination" pinColor="red" />}
      </MapView>

      <View style={styles.infoBox}>
        {!origin && <Text>Tap the map to choose an origin.</Text>}
        {origin && !destination && <Text>Tap the map to choose a destination.</Text>}
        {origin && destination && (
          <View>
            <Text>
              Origin: {origin.latitude.toFixed(4)}, {origin.longitude.toFixed(4)}
            </Text>
            <Text>
              Destination: {destination.latitude.toFixed(4)}, {destination.longitude.toFixed(4)}
            </Text>
            {loading ? (
              <ActivityIndicator size="small" color="#000" />
            ) : (
              <View>
                {distance && <Text>Distance: {distance} km</Text>}
                {duration && <Text>Estimated time: {duration} min</Text>}
              </View>
            )}
          </View>
        )}
        <Button
          title="Reset"
          onPress={() => {
            setOrigin(null);
            setDestination(null);
            setDistance(null);
            setDuration(null);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 2 },
  infoBox: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    justifyContent: 'center',
  },
});
