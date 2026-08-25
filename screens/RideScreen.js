import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import axios from 'axios';
import { FALLBACK_ROOM } from '../data/rooms';
import { estimateTravelTime } from '../ai/estimateTravelTime';

const kakaoApiKey = process.env.EXPO_PUBLIC_KAKAO_REST_API_KEY;
const SEOUL_STATION = { latitude: 37.5665, longitude: 126.978 };

export default function RideScreen({ route, navigation }) {
  const room = route.params?.room || FALLBACK_ROOM;
  const isHost = route.params?.isHost ?? false;
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('모임 장소로 이동중');
  const [quickEta, setQuickEta] = useState(null);

  useEffect(() => {
    let active = true;
    estimateTravelTime(room.pickup, room.destination).then((text) => {
      if (active) setQuickEta(text);
    });
    return () => {
      active = false;
    };
  }, [room.pickup, room.destination]);

  const handleDepartureDecision = () => {
    if (room.current < room.minimum) {
      Alert.alert(
        '출발 불가',
        `최소 출발 인원(${room.minimum}명)이 아직 모이지 않았습니다. 현재 ${room.current}명입니다.`
      );
      return;
    }
    setStatus('최소 인원 충족, 출발 결정');
  };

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
      Alert.alert('설정 필요', 'EXPO_PUBLIC_KAKAO_REST_API_KEY를 .env에 추가해주세요.');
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
        Alert.alert('경로 없음', '카카오 경로 정보를 찾지 못했어요.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('경로 계산 실패', '카카오 경로 정보를 불러오지 못했어요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: room.pickupCoords?.latitude ?? SEOUL_STATION.latitude,
          longitude: room.pickupCoords?.longitude ?? SEOUL_STATION.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        onPress={handleMapPress}
      >
        {origin && <Marker coordinate={origin} title="출발지" pinColor="green" />}
        {destination && <Marker coordinate={destination} title="목적지" pinColor="red" />}
      </MapView>

      <View style={styles.infoBox}>
        <Text style={styles.roomId}>{room.id}</Text>
        <Text style={styles.route}>{room.pickup} → {room.destination}</Text>
        <Text style={styles.meta}>{room.time} 출발 · 방장 {room.host}</Text>
        <Text style={styles.meta}>세부 장소 {room.detailPlace} · 식별코드 {room.identifyCode}</Text>
        <Text style={styles.status}>{status}</Text>
        {quickEta && <Text style={styles.meta}>참고용 예상 소요시간 {quickEta} (지도 경로 계산 전 추정치)</Text>}

        {!origin && <Text style={styles.help}>지도를 눌러 출발지를 선택하세요.</Text>}
        {origin && !destination && <Text style={styles.help}>지도를 눌러 목적지를 선택하세요.</Text>}
        {origin && destination && (
          <View>
            {loading ? (
              <ActivityIndicator size="small" color="#143d59" />
            ) : (
              <View>
                {distance && <Text style={styles.meta}>거리 {distance} km</Text>}
                {duration && <Text style={styles.meta}>예상 시간 {duration}분</Text>}
              </View>
            )}
          </View>
        )}

        {isHost ? (
          <View style={styles.hostActions}>
            <Pressable style={styles.hostButton} onPress={() => setStatus('모든 참여자 탑승 확인')}>
              <Text style={styles.hostButtonText}>탑승 확인</Text>
            </Pressable>
            <Pressable style={styles.hostButton} onPress={() => setStatus('택시 호출 완료')}>
              <Text style={styles.hostButtonText}>택시 호출 완료</Text>
            </Pressable>
            <Pressable style={styles.hostButton} onPress={handleDepartureDecision}>
              <Text style={styles.hostButtonText}>출발 결정</Text>
            </Pressable>
            <Pressable style={[styles.hostButton, styles.endButton]} onPress={() => setStatus('최소 인원 미달, 파티 파기')}>
              <Text style={styles.endButtonText}>파티 파기</Text>
            </Pressable>
            <Pressable style={[styles.hostButton, styles.endButton]} onPress={() => setStatus('동승 종료')}>
              <Text style={styles.endButtonText}>동승 종료</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={styles.help}>출발 5분 전부터 방장이 출발 또는 파기를 결정합니다.</Text>
        )}

        <Button title="채팅으로 돌아가기" onPress={() => navigation.navigate('ChatCreate', route.params)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1.35 },
  infoBox: {
    backgroundColor: '#fff',
    flex: 1,
    padding: 16,
  },
  roomId: {
    color: '#627d98',
    fontWeight: '900',
  },
  route: {
    color: '#102a43',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 6,
  },
  meta: {
    color: '#52616b',
    marginTop: 5,
  },
  status: {
    backgroundColor: '#e8f3f1',
    borderRadius: 6,
    color: '#0f766e',
    fontWeight: '900',
    marginTop: 10,
    padding: 9,
    textAlign: 'center',
  },
  help: {
    color: '#627d98',
    marginTop: 9,
  },
  hostActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 10,
  },
  hostButton: {
    alignItems: 'center',
    backgroundColor: '#f4b400',
    borderRadius: 6,
    minWidth: '30%',
    flexGrow: 1,
    paddingVertical: 10,
  },
  hostButtonText: {
    color: '#143d59',
    fontSize: 12,
    fontWeight: '900',
  },
  endButton: {
    backgroundColor: '#fee2e2',
  },
  endButtonText: {
    color: '#b91c1c',
    fontSize: 12,
    fontWeight: '900',
  },
});
