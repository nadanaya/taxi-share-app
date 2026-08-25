// services/roomsStore.js
// 방 목록에 대한 단일 진실 공급원(single source of truth).
//
// 지금은 AsyncStorage로 기기 안에서만 영속화하는 로컬 스토어다. 여러 기기 간
// 실시간 동기화(진짜 백엔드)가 필요해지면 subscribe/getRooms/createRoom/joinRoom/
// cancelApplication 시그니처는 그대로 두고 이 파일 내부 구현만 Firestore 등으로
// 교체하면 된다 — 화면들은 이 모듈이 아니라 context/AppContext.js를 통해서만
// 방 상태에 접근하므로 교체 영향이 이 파일에 갇힌다.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_ROOMS, canCancelApplication } from '../data/rooms';

const STORAGE_KEY = 'taxi-share/rooms';

let rooms = [];
let ready = false;
let readyPromise = null;
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener(rooms));
}

async function persist() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(rooms));
  } catch (error) {
    console.warn('방 목록을 저장하지 못했습니다.', error);
  }
}

function load() {
  if (ready) return Promise.resolve(rooms);
  if (readyPromise) return readyPromise;

  readyPromise = (async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      rooms = raw ? JSON.parse(raw) : [...DEFAULT_ROOMS];
    } catch (error) {
      console.warn('방 목록을 불러오지 못해 기본값을 사용합니다.', error);
      rooms = [...DEFAULT_ROOMS];
    }
    ready = true;
    notify();
    return rooms;
  })();

  return readyPromise;
}

// 구독 시점에 스토어가 아직 로딩 전이어도 즉시 현재 값을 한 번 넘겨주고,
// 로딩이 끝나면 다시 알려준다.
export function subscribe(listener) {
  listeners.add(listener);
  listener(rooms);
  load().then((loaded) => listener(loaded));
  return () => listeners.delete(listener);
}

export function getRooms() {
  return rooms;
}

export function getRoomById(id) {
  return rooms.find((room) => room.id === id) || null;
}

export async function createRoom(data) {
  await load();
  const room = {
    id: `MJU-${Date.now().toString().slice(-6)}`,
    current: 1,
    ...data,
  };
  rooms = [room, ...rooms];
  notify();
  await persist();
  return room;
}

// 정원(capacity)을 넘지 않도록 클램프하며 참여 인원을 1명 늘린다.
export async function joinRoom(roomId) {
  await load();
  let joined = null;
  rooms = rooms.map((room) => {
    if (room.id !== roomId) return room;
    joined = { ...room, current: Math.min(room.current + 1, room.capacity) };
    return joined;
  });
  notify();
  await persist();
  return joined;
}

// "출발 5분 전까지만 취소 가능" 규칙을 실제로 검사한다.
export async function cancelApplication(roomId) {
  await load();
  const room = getRoomById(roomId);
  if (!room) return { ok: false, reason: 'not-found' };
  if (!canCancelApplication(room)) return { ok: false, reason: 'too-late' };

  rooms = rooms.map((item) =>
    item.id === roomId ? { ...item, current: Math.max(0, item.current - 1) } : item
  );
  notify();
  await persist();
  return { ok: true };
}
