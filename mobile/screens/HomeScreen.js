import { useCallback, useEffect, useState } from "react";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { collection, getDocs } from "firebase/firestore";
import { API_URL } from "../config";
import { database } from "../firebase";

export default function HomeScreen({ navigation }) {
  const [cars, setCars] = useState([]);
  const [spottedIds, setSpottedIds] = useState(new Set());
  const [status, setStatus] = useState("Loading...");
  const [stats, setStats] = useState(null);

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
      .then(async (snap) => {
        const ids = snap.docs.map((d) => d.id);
        setSpottedIds(new Set(ids));
        const r = await fetch(`${API_URL}/api/stats`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ spotted: ids }),
        });
        if (!r.ok) throw new Error("Stats returned " + r.status);
        setStats(await r.json());
      })
      .catch((e) => setStatus("Could not load spots: " + e.message));
  }, [])
);

  return (
    <View style={{ flex: 1, backgroundColor: "#111" }}>
      <View style={{ padding: 12 }}>
        <Text style={{ color: "#fff", fontWeight: "bold" }}>
          {stats ? `${stats.spotted}/${stats.total} spotted (${stats.percent}%)` : status}
        </Text>
      </View>

    <View style={{ flexDirection: "row", gap: 8 }}>
      <Pressable
        onPress={() => navigation.navigate("Sources")}
        style={{ backgroundColor: "#333", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>Sources</Text>
      </Pressable>
    </View>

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
                flex: 1, margin: 8, borderRadius: 10, overflow: "hidden",
                backgroundColor: "#1e1e1e",
                borderWidth: 2, borderColor: spotted ? "#2e7d32" : "#333",
              }}
            >
              {item.image ? (
                <Image
                  source={{ uri: `${API_URL}/static/cars/${item.image}` }}
                  style={{ width: "100%", aspectRatio: 16 / 9  }}
                  resizeMode="cover"
                />
              ) : (
                <View style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: "#2a2a2a" }} />
              )}
              {spotted ? (
                <Ionicons name="checkmark-circle" size={22} color="#4caf50" style={{ position: "absolute", top: 8, right: 8 }} />
              ) : null}
              <View style={{ padding: 10 }}>
                <Text style={{ color: "#aaa", fontSize: 12 }}>{item.brand}</Text>
                <Text style={{ color: "#fff", fontWeight: "bold" }}>{item.model}</Text>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}