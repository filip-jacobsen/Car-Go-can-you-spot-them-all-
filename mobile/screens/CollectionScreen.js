import { useCallback, useState } from "react";
import { Pressable, FlatList, Image, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { collection, getDocs } from "firebase/firestore";
import { API_URL } from "../config";
import { database } from "../firebase";
import { formatDate } from "../utils/format";
import { Ionicons } from "@expo/vector-icons";

export default function CollectionScreen({ navigation }) {
  const [spots, setSpots] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [badges, setBadges] = useState([]);

  useFocusEffect(
    useCallback(() => {
      getDocs(collection(database, "spots"))
        .then(async (snap) => {
          const list = snap.docs.map((d) => d.data());
          list.sort((a, b) => b.spottedOn.toMillis() - a.spottedOn.toMillis());
          setSpots(list);

          const r = await fetch(`${API_URL}/api/stats`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ spotted: list.map((s) => s.carId) }),
          });
          if (!r.ok) throw new Error("Stats returned " + r.status);
          setStats(await r.json());
          const b = await fetch(`${API_URL}/api/badges`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              spots: list.map((s) => ({ carId: s.carId, country: s.location?.country })),
            }),
          });
          if (!b.ok) throw new Error("Badges returned " + b.status);
          setBadges(await b.json());
        })
        .catch((e) => setError(e.message));
    }, [])
  );

  const header = (
    <View style={{ padding: 12 }}>
      <Pressable
        onPress={() => navigation.navigate("Map")}
        style={{ backgroundColor: "#2e7d32", padding: 10, borderRadius: 8, marginBottom: 10, alignItems: "center" }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>View on map</Text>
      </Pressable>
      
      {error ? <Text style={{ color: "#f66" }}>{error}</Text> : null}
      {stats ? (
        <>
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "bold" }}>
            {stats.spotted}/{stats.total} spotted ({stats.percent}%)
          </Text>
          {stats.brands.map((b) => (
            <Text key={b.brand} style={{ color: "#aaa", marginTop: 2 }}>
              {b.brand}: {b.spotted}/{b.total} ({b.percent}%)
            </Text>
          ))}
        </>
      ) : null}
      {badges.length ? (
  <View style={{ marginTop: 16 }}>
    <Text style={{ color: "#fff", fontSize: 18, fontWeight: "bold", marginBottom: 8 }}>
      Badges ({badges.filter((b) => b.unlocked).length}/{badges.length})
    </Text>
    {badges.map((b) => (
      <View
        key={b.id}
        style={{
          flexDirection: "row", alignItems: "center", gap: 10, padding: 10, marginBottom: 8,
          borderRadius: 10, backgroundColor: "#1e1e1e",
          borderWidth: 2, borderColor: b.unlocked ? "#d4af37" : "#333",
          opacity: b.unlocked ? 1 : 0.6,
        }}
      >
        <Ionicons name={b.unlocked ? "trophy" : "lock-closed"} size={24} color={b.unlocked ? "#d4af37" : "#777"} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: "#fff", fontWeight: "bold" }}>{b.name}</Text>
          <Text style={{ color: "#aaa", fontSize: 12 }}>{b.description}</Text>
        </View>
        <Text style={{ color: b.unlocked ? "#d4af37" : "#aaa" }}>{b.current}/{b.target}</Text>
      </View>
    ))}
  </View>
) : null}
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: "#111" }}
      data={spots}
      keyExtractor={(s) => s.carId}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={{ color: "#aaa", padding: 12 }}>No cars spotted yet.</Text>}
      renderItem={({ item }) => (
        <View style={{ margin: 12, backgroundColor: "#1e1e1e", borderRadius: 10, overflow: "hidden" }}>
          <Image source={{ uri: item.photoUrl }} style={{ width: "100%", height: 200 }} resizeMode="cover" />
          <View style={{ padding: 12 }}>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>{item.brand} {item.model}</Text>
            <Text style={{ color: "#aaa", marginTop: 2 }}>
              {item.location?.city}, {item.location?.country} · {formatDate(item.spottedOn.toDate())}
            </Text>
          </View>
        </View>
      )}
    />
  );
}