import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import { AppProvider } from './context/AppContext';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import SearchScreen from './screens/SearchScreen';
import MatchScreen from './screens/MatchScreen';
import ChatCreateScreen from './screens/ChatCreateScreen';
import RideScreen from './screens/RideScreen';
import CreateRoomScreen from './screens/CreateRoomScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerStyle: { backgroundColor: '#143d59' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: '700' },
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: '명지대 택시쉐어' }} />
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: '동승 모집' }} />
          <Stack.Screen name="Search" component={SearchScreen} options={{ title: '동승 검색' }} />
          <Stack.Screen name="Match" component={MatchScreen} options={{ title: '모집중인 방' }} />
          <Stack.Screen name="CreateRoom" component={CreateRoomScreen} options={{ title: '방 만들기' }} />
          <Stack.Screen name="ChatCreate" component={ChatCreateScreen} options={{ title: '동승 채팅' }} />
          <Stack.Screen name="Ride" component={RideScreen} options={{ title: '동승중' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}
