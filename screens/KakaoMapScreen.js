import React from 'react';
import { WebView } from 'react-native-webview';

const KAKAO_JS_KEY = process.env.EXPO_PUBLIC_KAKAO_JS_KEY;

const KakaoMapScreen = () => {
  const uri = KAKAO_JS_KEY
    ? `https://nadanaya.github.io/taxi-share-app/kakaoMap.html?appkey=${encodeURIComponent(KAKAO_JS_KEY)}`
    : 'https://nadanaya.github.io/taxi-share-app/kakaoMap.html';

  return (
    <WebView
      source={{ uri }}
      style={{ flex: 1 }}
    />
  );
};

export default KakaoMapScreen;
