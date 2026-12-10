import { useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { API_URL } from "../config";

export default function HomeScreen() {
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
        setStatus(data.length + " cars loaded");
      })
      .catch((e) => setStatus("Could not load cars: " + e.message + " (" + API_URL + ")"));
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#111" }}>
      <Text style={{ color: "#eee", paddingTop: 60, paddingHorizontal: 12 }}>{status}</Text>
      <FlatList
        data={cars}
        keyExtractor={(car) => car.id}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={{ flex: 1, margin: 8, padding: 12, backgroundColor: "#1e1e1e", borderRadius: 10 }}>
            <Text style={{ color: "#aaa" }}>{item.brand}</Text>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>{item.model}</Text>
          </View>
        )}
      />
    </View>
  );
}