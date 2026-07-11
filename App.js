import React from "react";
import { Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import HomeScreen from "./screens/HomeScreen";
import SearchScreen from "./screens/SearchScreen";
import MatchScreen from "./screens/MatchScreen";
import ChatCreateScreen from "./screens/ChatCreateScreen";
import RideScreen from "./screens/RideScreen";

// KakaoMapScreen은 웹에서 오류가 날 수 있으므로 조건부 처리
let KakaoMapScreen;
if (Platform.OS !== "web") {
  KakaoMapScreen = require("./screens/KakaoMapScreen").default;
}

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: "홈" }} />
        <Stack.Screen name="Search" component={SearchScreen} options={{ title: "동승자 검색" }} />
        <Stack.Screen name="Match" component={MatchScreen} options={{ title: "매칭 결과" }} />
        <Stack.Screen name="ChatCreate" component={ChatCreateScreen} options={{ title: "오픈채팅 생성" }} />
        <Stack.Screen name="Ride" component={RideScreen} options={{ title: "동승 중" }} />
        {Platform.OS !== "web" && KakaoMapScreen && (
          <Stack.Screen name="KakaoMap" component={KakaoMapScreen} options={{ title: "카카오 지도" }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
