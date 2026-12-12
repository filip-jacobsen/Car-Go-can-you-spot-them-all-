import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import HomeScreen from "./screens/HomeScreen";
import DetailScreen from "./screens/DetailScreen";
import CollectionScreen from "./screens/CollectionScreen";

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
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={({ navigation }) => ({
            title: "Car-Go",
            headerRight: () => (
              <Pressable onPress={() => navigation.navigate("Collection")}>
                <Ionicons name="albums" size={24} color="#fff" />
              </Pressable>
            ),
          })}
        />
        <Stack.Screen name="CarDetail" component={DetailScreen} options={{ title: "Car Details" }} />
        <Stack.Screen name="Collection" component={CollectionScreen} options={{ title: "My Collection" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}