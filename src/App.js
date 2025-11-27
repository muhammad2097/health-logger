// src/App.js
import React, { useCallback, useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  Outfit_400Regular,
  Outfit_600SemiBold,
  Outfit_700Bold,
} from "@expo-google-fonts/outfit";

import LandingScreen from "./screens/LandingScreen";
import HomeScreen from "./screens/HomeScreen";
import UserReadingsScreen from "./screens/UserReadingsScreen";
import GlucoUserListScreen from "./screens/GlucoUserListScreen";
import GlucoUserReadingsScreen from "./screens/GlucoUserReadingsScreen";

const Stack = createStackNavigator();

// Keep splash visible while fonts load
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
  });

  useEffect(() => {
    async function prepare() {
      if (fontsLoaded) {
        await new Promise((resolve) => setTimeout(resolve, 300)); // short delay for polish
        await SplashScreen.hideAsync();
        setAppIsReady(true);
      }
    }
    prepare();
  }, [fontsLoaded]);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    // While fonts load, show nothing (splash stays visible)
    return null;
  }

  return (
    <NavigationContainer onReady={onLayoutRootView}>
      <Stack.Navigator
        initialRouteName="Landing"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Landing" component={LandingScreen} />

        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="UserReadings" component={UserReadingsScreen} />

        <Stack.Screen name="GlucoUsers" component={GlucoUserListScreen}/>
        <Stack.Screen name="GlucoUserReadings" component={GlucoUserReadingsScreen}/>

      </Stack.Navigator>
    </NavigationContainer>
  );
}
