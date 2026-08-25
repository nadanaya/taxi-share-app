import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FALLBACK_ROOM } from '../data/rooms';
import { estimateTravelTime } from '../ai/estimateTravelTime';

export default function RideScreen({ route, navigation }) {
  const room = route.params?.room || FALLBACK_ROOM;
  const isHost = route.params?.isHost ?? false;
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

  return (
    <View style={styles.container}>
      <View style={styles.statusPanel}>
        <Text style={styles.roomId}>{room.id}</Text>
        <Text style={styles.title}>동승중</Text>
        <Text style={styles.route}>{room.pickup} → {room.destination}</Text>
        <Text style={styles.meta}>{room.time} 출발 · 방장 {room.host}</Text>
        <Text style={styles.meta}>세부 장소 {room.detailPlace} · 식별코드 {room.identifyCode}</Text>
        <Text style={styles.status}>{status}</Text>
        {quickEta && <Text style={styles.meta}>참고용 예상 소요시간 {quickEta}</Text>}
      </View>

      <View style={styles.mapFallback}>
        <Text style={styles.mapTitle}>지도는 모바일에서 표시됩니다.</Text>
        <Text style={styles.mapText}>웹에서는 동승 상태와 방장 기능을 먼저 확인할 수 있어요.</Text>
      </View>

      {isHost ? (
        <View style={styles.hostPanel}>
          <Text style={styles.hostTitle}>방장 기능</Text>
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
        <View style={styles.hostPanel}>
          <Text style={styles.hostTitle}>참여자 상태</Text>
          <Text style={styles.meta}>출발 5분 전부터 방장이 출발 또는 파기를 결정합니다.</Text>
        </View>
      )}

      <Pressable style={styles.chatButton} onPress={() => navigation.navigate('ChatCreate', route.params)}>
        <Text style={styles.chatButtonText}>채팅으로 돌아가기</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f6f8fb',
    flex: 1,
    padding: 18,
  },
  statusPanel: {
    backgroundColor: '#143d59',
    borderRadius: 8,
    padding: 18,
  },
  roomId: {
    color: '#f4b400',
    fontWeight: '900',
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 8,
  },
  route: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 10,
  },
  meta: {
    color: '#627d98',
    marginTop: 7,
  },
  status: {
    backgroundColor: '#e8f3f1',
    borderRadius: 6,
    color: '#0f766e',
    fontWeight: '900',
    marginTop: 14,
    padding: 10,
    textAlign: 'center',
  },
  mapFallback: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    marginTop: 14,
    minHeight: 150,
    padding: 18,
  },
  mapTitle: {
    color: '#102a43',
    fontSize: 17,
    fontWeight: '900',
  },
  mapText: {
    color: '#52616b',
    marginTop: 8,
    textAlign: 'center',
  },
  hostPanel: {
    backgroundColor: '#fff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 14,
    padding: 14,
  },
  hostTitle: {
    color: '#102a43',
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 10,
  },
  hostButton: {
    alignItems: 'center',
    backgroundColor: '#f4b400',
    borderRadius: 6,
    marginTop: 8,
    paddingVertical: 12,
  },
  hostButtonText: {
    color: '#143d59',
    fontWeight: '900',
  },
  endButton: {
    backgroundColor: '#fee2e2',
  },
  endButtonText: {
    color: '#b91c1c',
    fontWeight: '900',
  },
  chatButton: {
    alignItems: 'center',
    borderColor: '#143d59',
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 12,
    paddingVertical: 12,
  },
  chatButtonText: {
    color: '#143d59',
    fontWeight: '900',
  },
});
