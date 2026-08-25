// data/rooms.js
// 방(Room) 데이터의 단일 소스.
// 이전에는 HomeScreen/MatchScreen/ChatCreateScreen/RideScreen(.web) 각 화면이
// 서로 다른 필드 구성의 fallback 객체를 따로 들고 있었다. 여기 하나로 모아서
// 화면 진입 방식(딥링크, 새로고침 등)과 무관하게 항상 같은 모양의 방 객체를 쓰도록 한다.

// 지원 취소는 출발 5분 전까지만 가능하다는 앱 안내 문구를 실제로 집행하기 위한 기준값.
export const CANCEL_CUTOFF_MINUTES = 5;

export const DEFAULT_ROOMS = [
  {
    id: 'MJU-2401',
    pickup: '기흥역 5번 출구',
    destination: '명지대 명진당 앞',
    course: 'A코스',
    time: '18:30',
    current: 2,
    capacity: 4,
    minimum: 2,
    host: 'leader@mju.ac.kr',
    urgent: true,
    identifyCode: '노란 우산',
    detailPlace: '기흥역 5번 출구 편의점 앞',
    outfit: '검정 백팩',
    openChatUrl: 'https://open.kakao.com/o/example',
    note: '인원 차면 바로 출발합니다.',
  },
  {
    id: 'MJU-2402',
    pickup: '명지대 학관',
    destination: '기흥역',
    course: 'B코스',
    time: '20:10',
    current: 1,
    capacity: 3,
    minimum: 2,
    host: 'mju.taxi@mju.ac.kr',
    urgent: false,
    identifyCode: '파란 파일',
    detailPlace: '학생회관 1층 입구',
    outfit: '회색 후드',
    openChatUrl: 'https://open.kakao.com/o/example',
    note: '출발 5분 전까지 지원 취소 가능해요.',
  },
];

// route.params로 room이 전달되지 않은 채(딥링크, 새로고침 등) 화면에 진입했을 때 쓰는 대체 값.
export const FALLBACK_ROOM = DEFAULT_ROOMS[0];

// room.time("HH:MM")을 오늘 날짜 기준으로 해석해 지원 취소 마감 시각을 계산한다.
// room에 날짜 정보가 없어 "오늘 이 시각"으로만 가정하는 한계가 있다(자정을 넘기는 모집은 다루지 않음).
export function getCancelDeadline(room, now = new Date()) {
  if (!room?.time || !/^\d{1,2}:\d{2}$/.test(room.time)) return null;

  const [hours, minutes] = room.time.split(':').map(Number);
  const deadline = new Date(now);
  deadline.setHours(hours, minutes - CANCEL_CUTOFF_MINUTES, 0, 0);
  return deadline;
}

export function canCancelApplication(room, now = new Date()) {
  const deadline = getCancelDeadline(room, now);
  if (!deadline) return true;
  return now.getTime() < deadline.getTime();
}
