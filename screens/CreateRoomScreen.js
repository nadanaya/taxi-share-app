import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { searchAddressToCoords } from '../utils/kakao';

export default function CreateRoomScreen({ navigation, route }) {
  const { user: contextUser, createRoom: createRoomInStore } = useApp();
  const user = contextUser || route.params?.user || { email: 'student@mju.ac.kr' };
  const [course, setCourse] = useState('A코스');
  const [pickup, setPickup] = useState('기흥역 5번 출구');
  const [destination, setDestination] = useState('명지대 명진당 앞');
  const [time, setTime] = useState('18:30');
  const [capacity, setCapacity] = useState('4');
  const [minimum, setMinimum] = useState('2');
  const [detailPlace, setDetailPlace] = useState('기흥역 5번 출구 편의점 앞');
  const [outfit, setOutfit] = useState('검정 백팩');
  const [identifyCode, setIdentifyCode] = useState('노란 우산');
  const [openChatUrl, setOpenChatUrl] = useState('https://open.kakao.com/o/example');
  const [urgent, setUrgent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const createRoom = async () => {
    setSubmitting(true);
    // 주소 → 좌표 변환은 카카오 REST 키가 설정된 경우에만 의미가 있고, 실패해도
    // 방 생성 자체를 막지는 않는다(RideScreen 지도 초기 위치를 위한 선택적 개선 정보).
    const [pickupCoords, destinationCoords] = await Promise.all([
      searchAddressToCoords(pickup).catch(() => null),
      searchAddressToCoords(destination).catch(() => null),
    ]);

    const createdRoom = await createRoomInStore({
      pickup,
      destination,
      course,
      time,
      capacity: Number(capacity) || 4,
      minimum: Number(minimum) || 2,
      host: user.email,
      urgent,
      identifyCode,
      detailPlace,
      outfit,
      openChatUrl,
      pickupCoords,
      destinationCoords,
      note: urgent ? '긴급 모집입니다. 가능한 분만 바로 참여해주세요.' : '방장이 입력한 조건으로 모집중입니다.',
    });

    setSubmitting(false);
    navigation.navigate('Home', { user, createdRoom });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>내 조건으로 방 만들기</Text>

      <View style={styles.segment}>
        {['A코스', 'B코스'].map((item) => (
          <Pressable
            key={item}
            onPress={() => setCourse(item)}
            style={[styles.segmentButton, course === item && styles.segmentButtonActive]}
          >
            <Text style={[styles.segmentText, course === item && styles.segmentTextActive]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <Field label="출발지" value={pickup} onChangeText={setPickup} />
      <Field label="목적지" value={destination} onChangeText={setDestination} />

      <View style={styles.twoColumns}>
        <Field label="출발 시간" value={time} onChangeText={setTime} />
        <Field label="최대 인원" value={capacity} onChangeText={setCapacity} keyboardType="numeric" />
      </View>

      <Field label="최소 출발 인원" value={minimum} onChangeText={setMinimum} keyboardType="numeric" />
      <Field label="세부 탑승 장소" value={detailPlace} onChangeText={setDetailPlace} />
      <Field label="옷차림" value={outfit} onChangeText={setOutfit} />
      <Field label="식별코드" value={identifyCode} onChangeText={setIdentifyCode} />
      <Field label="카카오 오픈채팅 URL" value={openChatUrl} onChangeText={setOpenChatUrl} />

      <Pressable
        onPress={() => setUrgent((value) => !value)}
        style={[styles.urgentToggle, urgent && styles.urgentToggleActive]}
      >
        <Text style={[styles.urgentText, urgent && styles.urgentTextActive]}>
          {urgent ? '긴급 모집 켜짐' : '긴급 모집으로 올리기'}
        </Text>
      </Pressable>

      <Pressable style={styles.primaryButton} onPress={createRoom} disabled={submitting}>
        <Text style={styles.primaryButtonText}>{submitting ? '생성 중...' : '모집글 생성'}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f6f8fb',
    flexGrow: 1,
    padding: 18,
  },
  title: {
    color: '#143d59',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 16,
  },
  segment: {
    backgroundColor: '#d9e2ec',
    borderRadius: 8,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 4,
  },
  segmentButton: {
    alignItems: 'center',
    borderRadius: 6,
    flex: 1,
    paddingVertical: 10,
  },
  segmentButtonActive: {
    backgroundColor: '#143d59',
  },
  segmentText: {
    color: '#334e68',
    fontWeight: '900',
  },
  segmentTextActive: {
    color: '#fff',
  },
  twoColumns: {
    flexDirection: 'row',
    gap: 10,
  },
  field: {
    flex: 1,
    marginBottom: 12,
  },
  label: {
    color: '#334e68',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#bcccdc',
    borderRadius: 6,
    borderWidth: 1,
    fontSize: 15,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  urgentToggle: {
    alignItems: 'center',
    borderColor: '#f97316',
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 4,
    paddingVertical: 12,
  },
  urgentToggleActive: {
    backgroundColor: '#f97316',
  },
  urgentText: {
    color: '#c2410c',
    fontWeight: '900',
  },
  urgentTextActive: {
    color: '#fff',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#f4b400',
    borderRadius: 6,
    marginTop: 14,
    paddingVertical: 14,
  },
  primaryButtonText: {
    color: '#143d59',
    fontSize: 16,
    fontWeight: '900',
  },
});
