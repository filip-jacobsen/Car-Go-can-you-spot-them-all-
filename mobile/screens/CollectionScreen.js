import { useCallback, useState } from "react";
import { FlatList, Image, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { collection, getDocs } from "firebase/firestore";
import { API_URL } from "../config";
import { database } from "../firebase";
import { formatDate } from "../utils/format";

export default function CollectionScreen() {
  const [spots, setSpots] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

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
        })
        .catch((e) => setError(e.message));
    }, [])
  );

  const header = (
    <View style={{ padding: 12 }}>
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
      {/* future badges go here: */}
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