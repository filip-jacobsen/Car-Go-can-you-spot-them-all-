import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { API_URL } from "../config";

export default function HomeScreen({ navigation }) {
  const [cars, setCars] = useState([]);
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    fetch(`${API_URL}/api/cars?sort=brand`)
      .then((r) => {
        if (!r.ok) throw new Error("Server returned " + r.status);
        return r.json();
      })
      .then((data) => {
        setCars(data);
        setStatus(data.length + " cars");
      })
      .catch((e) => setStatus("Could not load cars: " + e.message));
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#111" }}>
      <Text style={{ color: "#aaa", padding: 12 }}>{status}</Text>
      <FlatList
        data={cars}
        keyExtractor={(car) => car.id}
        numColumns={2}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate("CarDetail", { carId: item.id })}
            style={{ flex: 1, margin: 8, padding: 12, backgroundColor: "#1e1e1e", borderRadius: 10 }}
          >
            <Text style={{ color: "#aaa" }}>{item.brand}</Text>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>{item.model}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}