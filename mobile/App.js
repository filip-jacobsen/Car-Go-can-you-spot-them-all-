import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "./screens/HomeScreen";
import CarDetailScreen from "./screens/DetailScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: "#111" },
          headerTintColor: "#fff",
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: "Car-Go" }} />
        <Stack.Screen name="CarDetail" component={CarDetailScreen} options={{ title: "Car details" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}