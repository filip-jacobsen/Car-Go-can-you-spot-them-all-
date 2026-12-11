import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { collection, getDocs } from "firebase/firestore";
import { API_URL } from "../config";
import { database } from "../firebase";

export default function HomeScreen({ navigation }) {
  const [cars, setCars] = useState([]);
  const [spottedIds, setSpottedIds] = useState(new Set());
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    fetch(`${API_URL}/api/cars?sort=brand`)
      .then((r) => {
        if (!r.ok) throw new Error("Server returned " + r.status);
        return r.json();
      })
      .then(setCars)
      .catch((e) => setStatus("Could not load cars: " + e.message));
  }, []);


  useFocusEffect(
    useCallback(() => {
      getDocs(collection(database, "spots"))
        .then((snap) => setSpottedIds(new Set(snap.docs.map((d) => d.id))))
        .catch((e) => setStatus("Could not load spots: " + e.message));
    }, [])
  );

  const spottedCount = cars.filter((c) => spottedIds.has(c.id)).length;
  const percent = cars.length ? Math.round((spottedCount / cars.length) * 100) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: "#111" }}>
      <Text style={{ color: "#aaa", padding: 12 }}>
        {cars.length ? `${spottedCount}/${cars.length} spotted (${percent}%)` : status}
      </Text>
      <FlatList
        data={cars}
        keyExtractor={(car) => car.id}
        numColumns={2}
        renderItem={({ item }) => {
          const spotted = spottedIds.has(item.id);
          return (
            <Pressable
              onPress={() => navigation.navigate("CarDetail", { carId: item.id })}
              style={{
                flex: 1, margin: 8, padding: 12, borderRadius: 10,
                backgroundColor: "#1e1e1e",
                borderWidth: 2, borderColor: spotted ? "#2e7d32" : "#333",
              }}
            >
              {spotted ? (
                <Ionicons name="checkmark-circle" size={20} color="#4caf50" style={{ position: "absolute", top: 8, right: 8 }} />
              ) : null}
              <Text style={{ color: "#aaa" }}>{item.brand}</Text>
              <Text style={{ color: "#fff", fontWeight: "bold" }}>{item.model}</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}