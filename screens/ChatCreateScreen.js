import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FALLBACK_ROOM } from '../data/rooms';

export default function ChatCreateScreen({ route, navigation }) {
  const room = route.params?.room || FALLBACK_ROOM;
  const userEmail = route.params?.userEmail || 'student@mju.ac.kr';
  const isHost = route.params?.isHost ?? room.host === userEmail;
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: '1', sender: room.host, text: `${room.detailPlace}에서 만나요. 식별코드는 ${room.identifyCode}입니다.` },
    { id: '2', sender: 'system', text: room.urgent ? '긴급 모집 방입니다. 출발 시간을 꼭 확인하세요.' : '동승 채팅방이 열렸습니다.' },
  ]);

  const sendMessage = () => {
    const trimmed = message.trim();
    if (!trimmed) return;

    setMessages((items) => [
      ...items,
      { id: String(Date.now()), sender: userEmail, text: trimmed },
    ]);
    setMessage('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.roomPanel}>
        <View style={styles.roomHeader}>
          <Text style={styles.roomId}>{room.id}</Text>
          {room.urgent && <Text style={styles.urgentBadge}>긴급</Text>}
        </View>
        <Text style={styles.route}>{room.pickup} → {room.destination}</Text>
        <Text style={styles.meta}>{room.time} 출발 · {room.current}/{room.capacity}명 · 방장 {room.host}</Text>
        <Text style={styles.meta}>세부 장소 {room.detailPlace}</Text>
        <Text style={styles.meta}>식별코드 {room.identifyCode} · 옷차림 {room.outfit}</Text>
        <Text style={styles.openChat}>오픈채팅 {room.openChatUrl}</Text>
      </View>

      <FlatList
        contentContainerStyle={styles.messageList}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const mine = item.sender === userEmail;
          const system = item.sender === 'system';
          return (
            <View style={[styles.messageBubble, mine && styles.myBubble, system && styles.systemBubble]}>
              <Text style={[styles.sender, mine && styles.mySender]}>
                {system ? '안내' : mine ? '나' : item.sender}
              </Text>
              <Text style={[styles.messageText, mine && styles.myMessageText]}>{item.text}</Text>
            </View>
          );
        }}
      />

      <View style={styles.inputRow}>
        <TextInput
          onChangeText={setMessage}
          onSubmitEditing={sendMessage}
          placeholder="메시지 입력"
          style={styles.input}
          value={message}
        />
        <Pressable style={styles.sendButton} onPress={sendMessage}>
          <Text style={styles.sendButtonText}>전송</Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.rideButton}
        onPress={() => navigation.navigate('Ride', { room, userEmail, isHost })}
      >
        <Text style={styles.rideButtonText}>동승중 화면으로 이동</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f6f8fb',
    flex: 1,
    padding: 14,
  },
  roomPanel: {
    backgroundColor: '#fff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    padding: 14,
  },
  roomHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roomId: {
    color: '#627d98',
    fontWeight: '900',
  },
  urgentBadge: {
    backgroundColor: '#f97316',
    borderRadius: 6,
    color: '#fff',
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  route: {
    color: '#102a43',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 8,
  },
  meta: {
    color: '#52616b',
    marginTop: 6,
  },
  openChat: {
    color: '#0f766e',
    fontWeight: '800',
    marginTop: 6,
  },
  messageList: {
    gap: 10,
    paddingBottom: 10,
  },
  messageBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    maxWidth: '84%',
    padding: 10,
  },
  myBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#143d59',
  },
  systemBubble: {
    alignSelf: 'center',
    backgroundColor: '#e8f3f1',
  },
  sender: {
    color: '#627d98',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 4,
  },
  mySender: {
    color: '#d9e2ec',
  },
  messageText: {
    color: '#102a43',
  },
  myMessageText: {
    color: '#fff',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#bcccdc',
    borderRadius: 6,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: '#f4b400',
    borderRadius: 6,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  sendButtonText: {
    color: '#143d59',
    fontWeight: '900',
  },
  rideButton: {
    alignItems: 'center',
    backgroundColor: '#0f766e',
    borderRadius: 6,
    marginTop: 10,
    paddingVertical: 13,
  },
  rideButtonText: {
    color: '#fff',
    fontWeight: '900',
  },
});
