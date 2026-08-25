import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { FALLBACK_ROOM } from '../data/rooms';
import { estimateTravelTime } from '../ai/estimateTravelTime';

export default function MatchScreen({ route, navigation }) {
  const { user: contextUser, rooms, joinRoom: joinRoomInStore } = useApp();
  const user = contextUser || route.params?.user || { email: 'student@mju.ac.kr' };
  const paramRoom = route.params?.room || FALLBACK_ROOM;
  // 컨텍스트가 최신 인원수를 갖고 있으므로 params로 받은 스냅샷 대신 같은 id의 방을 다시 찾는다.
  const room = rooms.find((item) => item.id === paramRoom.id) || paramRoom;

  const [eta, setEta] = useState('계산 중...');
  useEffect(() => {
    let active = true;
    estimateTravelTime(room.pickup, room.destination).then((text) => {
      if (active) setEta(text);
    });
    return () => {
      active = false;
    };
  }, [room.pickup, room.destination]);

  const joinRoom = async () => {
    if (room.current >= room.capacity) {
      Alert.alert('마감', '이미 정원이 가득 찼습니다.');
      return;
    }
    const updated = await joinRoomInStore(room.id);
    navigation.navigate('ChatCreate', {
      room: updated || room,
      userEmail: user.email,
      isHost: room.host === user.email,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <View style={styles.heroHeader}>
          <Text style={styles.roomId}>{room.course} · {room.id}</Text>
          {room.urgent && <Text style={styles.urgentBadge}>긴급 모집</Text>}
        </View>
        <Text style={styles.route}>{room.pickup} → {room.destination}</Text>
        <Text style={styles.heroMeta}>{room.time} 출발 · {room.current}/{room.capacity}명</Text>
      </View>

      <InfoRow label="방장" value={room.host} />
      <InfoRow label="예상 소요시간" value={eta} />
      <InfoRow label="최소 출발 인원" value={`${room.minimum}명`} />
      <InfoRow label="세부 탑승 장소" value={room.detailPlace} />
      <InfoRow label="식별코드" value={room.identifyCode} />
      <InfoRow label="방장 옷차림" value={room.outfit} />
      <InfoRow label="오픈채팅 URL" value={room.openChatUrl} />

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>참여 전 확인</Text>
        <Text style={styles.noticeText}>출발 5분 전까지 지원 취소가 가능하고, 이후에는 방장 결정에 따라 출발 또는 파기됩니다.</Text>
        <Text style={styles.noticeText}>택시비 정산은 목적지 도착 전 채팅방에서 미리 합의해 주세요.</Text>
      </View>

      <Pressable
        style={[styles.primaryButton, room.current >= room.capacity && styles.primaryButtonDisabled]}
        onPress={joinRoom}
        disabled={room.current >= room.capacity}
      >
        <Text style={styles.primaryButtonText}>
          {room.current >= room.capacity ? '정원 마감' : '참여하고 채팅 열기'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f6f8fb',
    flexGrow: 1,
    padding: 18,
  },
  hero: {
    backgroundColor: '#143d59',
    borderRadius: 8,
    marginBottom: 14,
    padding: 18,
  },
  heroHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  roomId: {
    color: '#f4b400',
    fontWeight: '900',
  },
  urgentBadge: {
    backgroundColor: '#f97316',
    borderRadius: 6,
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  route: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '900',
  },
  heroMeta: {
    color: '#d9e2ec',
    marginTop: 8,
  },
  infoRow: {
    backgroundColor: '#fff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 9,
    padding: 13,
  },
  infoLabel: {
    color: '#627d98',
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 4,
  },
  infoValue: {
    color: '#102a43',
    fontSize: 15,
    fontWeight: '700',
  },
  notice: {
    backgroundColor: '#fff7ed',
    borderColor: '#fed7aa',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 6,
    padding: 14,
  },
  noticeTitle: {
    color: '#c2410c',
    fontWeight: '900',
    marginBottom: 8,
  },
  noticeText: {
    color: '#7c2d12',
    lineHeight: 21,
    marginBottom: 5,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#f4b400',
    borderRadius: 6,
    marginTop: 16,
    paddingVertical: 14,
  },
  primaryButtonDisabled: {
    backgroundColor: '#d9e2ec',
  },
  primaryButtonText: {
    color: '#143d59',
    fontSize: 16,
    fontWeight: '900',
  },
});
