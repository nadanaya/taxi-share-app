// context/AppContext.js
// 로그인 사용자 / 방 목록 / "내 지원 방"을 화면마다 route.params로 따로 실어 나르는 대신
// 하나의 컨텍스트로 모은다. 방 데이터 자체의 진실 공급원은 services/roomsStore이고,
// 이 컨텍스트는 그것을 구독해서 화면에 React 상태로 내려주는 얇은 층이다.
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as roomsStore from '../services/roomsStore';

const MY_ROOM_KEY = 'taxi-share/myRoomId';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState(roomsStore.getRooms());
  const [myRoomId, setMyRoomIdState] = useState(null);

  useEffect(() => roomsStore.subscribe(setRooms), []);

  useEffect(() => {
    AsyncStorage.getItem(MY_ROOM_KEY)
      .then((value) => {
        if (value) setMyRoomIdState(value);
      })
      .catch(() => {});
  }, []);

  const setMyRoomId = useCallback((id) => {
    setMyRoomIdState(id);
    AsyncStorage.setItem(MY_ROOM_KEY, id || '').catch(() => {});
  }, []);

  const login = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const createRoom = useCallback(
    async (data) => {
      const room = await roomsStore.createRoom(data);
      setMyRoomId(room.id);
      return room;
    },
    [setMyRoomId]
  );

  const joinRoom = useCallback(
    async (roomId) => {
      const room = await roomsStore.joinRoom(roomId);
      setMyRoomId(roomId);
      return room;
    },
    [setMyRoomId]
  );

  const cancelApplication = useCallback(async () => {
    if (!myRoomId) return { ok: false, reason: 'not-found' };
    const result = await roomsStore.cancelApplication(myRoomId);
    if (result.ok) setMyRoomId(null);
    return result;
  }, [myRoomId, setMyRoomId]);

  const myRoom = useMemo(
    () => rooms.find((room) => room.id === myRoomId) || null,
    [rooms, myRoomId]
  );

  const value = useMemo(
    () => ({ user, login, rooms, myRoom, myRoomId, createRoom, joinRoom, cancelApplication }),
    [user, login, rooms, myRoom, myRoomId, createRoom, joinRoom, cancelApplication]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp은 AppProvider 안에서만 사용할 수 있습니다.');
  return ctx;
}
