import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { canCancelApplication } from '../data/rooms';

export default function HomeScreen({ navigation, route }) {
  const { user: contextUser, rooms, myRoom, cancelApplication: cancelInStore } = useApp();
  const user = contextUser || route.params?.user || { email: 'student@mju.ac.kr', name: 'student' };
  const [guideVisible, setGuideVisible] = useState(true);

  const openChat = (room) => {
    navigation.navigate('ChatCreate', {
      room,
      userEmail: user.email,
      isHost: room.host === user.email,
    });
  };

  const cancelApplication = async () => {
    if (!myRoom) return;
    if (!canCancelApplication(myRoom)) {
      Alert.alert('취소 불가', '출발 5분 전이 지나 더 이상 지원을 취소할 수 없습니다.');
      return;
    }
    const result = await cancelInStore();
    if (result.ok) {
      Alert.alert('지원 취소', '지원이 취소되었습니다.');
    } else if (result.reason === 'too-late') {
      Alert.alert('취소 불가', '출발 5분 전이 지나 더 이상 지원을 취소할 수 없습니다.');
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{user.name}님</Text>
            <Text style={styles.headerText}>명지대 학생 전용 택시 동승 모집</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable style={styles.iconButton} onPress={() => setGuideVisible(true)}>
              <Text style={styles.iconButtonText}>?</Text>
            </Pressable>
            <Pressable
              style={styles.iconButton}
              onPress={() => Alert.alert('내 파티 알림', '지원한 파티의 인원 변동과 출발 알림을 확인합니다.')}
            >
              <Text style={styles.iconButtonText}>!</Text>
            </Pressable>
            <Pressable style={styles.iconButton} onPress={() => navigation.navigate('Search', { rooms, user })}>
              <Text style={styles.iconButtonText}>⌕</Text>
            </Pressable>
          </View>
        </View>

        {myRoom && (
          <View style={styles.myPanel}>
            <Text style={styles.sectionTitle}>내 지원</Text>
            <Text style={styles.route}>{myRoom.pickup} → {myRoom.destination}</Text>
            <Text style={styles.meta}>{myRoom.time} 출발 · 식별코드 {myRoom.identifyCode}</Text>
            <View style={styles.inlineActions}>
              <Pressable style={styles.smallButton} onPress={() => openChat(myRoom)}>
                <Text style={styles.smallButtonText}>채팅</Text>
              </Pressable>
              <Pressable style={styles.cancelButton} onPress={cancelApplication}>
                <Text style={styles.cancelButtonText}>지원 취소</Text>
              </Pressable>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>현재 모집중</Text>
        {rooms.map((room) => (
          <Pressable key={room.id} style={styles.card} onPress={() => navigation.navigate('Match', { room, user })}>
            <View style={styles.cardHeader}>
              <Text style={styles.roomId}>{room.course} · {room.id}</Text>
              {room.urgent && <Text style={styles.urgentBadge}>긴급 모집</Text>}
            </View>
            <Text style={styles.route}>{room.pickup} → {room.destination}</Text>
            <Text style={styles.meta}>{room.time} 출발 · {room.current}/{room.capacity}명 · 최소 {room.minimum}명</Text>
            <Text style={styles.note}>{room.note}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => navigation.navigate('CreateRoom', { user })}>
        <Text style={styles.fabText}>방 만들기</Text>
      </Pressable>

      <Modal transparent visible={guideVisible} animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.guideBox}>
            <Text style={styles.guideTitle}>앱 사용 가이드</Text>
            <Text style={styles.guideText}>1. 학교 메일로 로그인한 학생만 이용할 수 있어요.</Text>
            <Text style={styles.guideText}>2. 모집글을 보고 참여하면 식별코드와 오픈채팅 정보를 확인해요.</Text>
            <Text style={styles.guideText}>3. 지원 취소는 출발 5분 전까지만 가능해요.</Text>
            <Text style={styles.guideText}>4. 택시비 정산은 도착 전 채팅방에서 미리 합의해 주세요.</Text>
            <Pressable style={styles.primaryButton} onPress={() => setGuideVisible(false)}>
              <Text style={styles.primaryButtonText}>확인</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#f6f8fb',
    flex: 1,
  },
  container: {
    padding: 18,
    paddingBottom: 92,
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#143d59',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    padding: 18,
  },
  greeting: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
  },
  headerText: {
    color: '#d9e2ec',
    marginTop: 5,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 7,
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  iconButtonText: {
    color: '#143d59',
    fontSize: 16,
    fontWeight: '900',
  },
  myPanel: {
    backgroundColor: '#e8f3f1',
    borderColor: '#99d8d0',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    padding: 14,
  },
  sectionTitle: {
    color: '#243b53',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    padding: 15,
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  roomId: {
    color: '#627d98',
    fontSize: 12,
    fontWeight: '900',
  },
  urgentBadge: {
    backgroundColor: '#fff3e6',
    borderRadius: 6,
    color: '#c2410c',
    fontSize: 12,
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  route: {
    color: '#102a43',
    fontSize: 17,
    fontWeight: '900',
  },
  meta: {
    color: '#52616b',
    marginTop: 6,
  },
  note: {
    color: '#243b53',
    marginTop: 9,
  },
  inlineActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  smallButton: {
    alignItems: 'center',
    backgroundColor: '#143d59',
    borderRadius: 6,
    flex: 1,
    paddingVertical: 10,
  },
  smallButtonText: {
    color: '#fff',
    fontWeight: '900',
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderRadius: 6,
    flex: 1,
    paddingVertical: 10,
  },
  cancelButtonText: {
    color: '#b91c1c',
    fontWeight: '900',
  },
  fab: {
    alignItems: 'center',
    backgroundColor: '#f4b400',
    borderRadius: 8,
    bottom: Platform.OS === 'web' ? 24 : 28,
    elevation: 4,
    paddingHorizontal: 22,
    paddingVertical: 15,
    position: 'absolute',
    right: 18,
  },
  fabText: {
    color: '#143d59',
    fontWeight: '900',
  },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(16, 42, 67, 0.45)',
    flex: 1,
    justifyContent: 'center',
    padding: 22,
  },
  guideBox: {
    backgroundColor: '#fff',
    borderRadius: 8,
    maxWidth: 460,
    padding: 20,
    width: '100%',
  },
  guideTitle: {
    color: '#143d59',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 12,
  },
  guideText: {
    color: '#334e68',
    lineHeight: 22,
    marginBottom: 8,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#f4b400',
    borderRadius: 6,
    marginTop: 12,
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: '#143d59',
    fontWeight: '900',
  },
});
