import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';

export default function SearchScreen({ navigation, route }) {
  const { rooms, user: contextUser } = useApp();
  const user = contextUser || route.params?.user || { email: 'student@mju.ac.kr' };
  const [keyword, setKeyword] = useState('');
  const [urgentOnly, setUrgentOnly] = useState(false);

  const filteredRooms = useMemo(() => {
    const normalized = keyword.trim().toLowerCase();
    return rooms.filter((room) => {
      const text = `${room.pickup} ${room.destination} ${room.course}`.toLowerCase();
      const keywordMatched = !normalized || text.includes(normalized);
      const urgentMatched = !urgentOnly || room.urgent;
      return keywordMatched && urgentMatched;
    });
  }, [keyword, rooms, urgentOnly]);

  return (
    <View style={styles.container}>
      <TextInput
        onChangeText={setKeyword}
        placeholder="출발지, 목적지, 코스 검색"
        style={styles.input}
        value={keyword}
      />

      <Pressable
        onPress={() => setUrgentOnly((value) => !value)}
        style={[styles.filterButton, urgentOnly && styles.filterButtonActive]}
      >
        <Text style={[styles.filterText, urgentOnly && styles.filterTextActive]}>긴급 모집만 보기</Text>
      </Pressable>

      <FlatList
        data={filteredRooms}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.emptyText}>조건에 맞는 모집글이 없습니다.</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => navigation.navigate('Match', { room: item, user })}>
            <View style={styles.cardHeader}>
              <Text style={styles.roomId}>{item.course} · {item.id}</Text>
              {item.urgent && <Text style={styles.urgentBadge}>긴급</Text>}
            </View>
            <Text style={styles.route}>{item.pickup} → {item.destination}</Text>
            <Text style={styles.meta}>{item.time} 출발 · {item.current}/{item.capacity}명</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f6f8fb',
    flex: 1,
    padding: 18,
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#bcccdc',
    borderRadius: 6,
    borderWidth: 1,
    fontSize: 15,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  filterButton: {
    alignItems: 'center',
    borderColor: '#f97316',
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 14,
    paddingVertical: 11,
  },
  filterButtonActive: {
    backgroundColor: '#f97316',
  },
  filterText: {
    color: '#c2410c',
    fontWeight: '900',
  },
  filterTextActive: {
    color: '#fff',
  },
  card: {
    backgroundColor: '#fff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 10,
    padding: 14,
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
    fontSize: 16,
    fontWeight: '900',
  },
  meta: {
    color: '#52616b',
    marginTop: 6,
  },
  emptyText: {
    color: '#627d98',
    marginTop: 20,
    textAlign: 'center',
  },
});
