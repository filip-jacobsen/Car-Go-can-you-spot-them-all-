import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { database } from "../firebase";

function Row({ label, value }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#2a2a2a" }}>
      <Text style={{ color: "#aaa" }}>{label}</Text>
      <Text style={{ color: "#fff" }}>{value ?? "-"}</Text>
    </View>
  );
}

export default function CarDetailScreen({ route }) {
  const { carId } = route.params;
  const [car, setCar] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const [spot, setSpot] = useState(null);


  useEffect(() => {
    fetch(`${API_URL}/api/cars/${carId}`)
    .then((r) => {
      if (!r.ok) throw new Error("Server returned " + r.status);
      return r.json();
    })
    .then(setCar)
    .catch((e) => setError(e.message));
  }, [carId]); 


  useEffect(() => {
    getDoc(doc(database, "spots", carId))
    .then((snap) => {
      if (snap.exists()) setSpot(snap.data());
    })
    .catch((e) => setMessage("Could not check spot: " + e.message));
  }, [carId]);

  if (error) return <Text style={{ color: "#fff", padding: 16 }}>Could not load car: {error}</Text>;
  if (!car) return <Text style={{ color: "#fff", padding: 16 }}>Loading...</Text>;


  async function spotCar() {
  if (spot) return;
  try {
    const ref = doc(database, "spots", car.id);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      setSpot(existing.data());
      return;
    }
    const data = { carId: car.id, brand: car.brand, model: car.model, spottedAt: serverTimestamp() };
    await setDoc(ref, data);
    setSpot(data);
    setMessage("Spotted! Saved to your collection.");
  } catch (e) {
    setMessage("could not save: " + e.message);
  }
}

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#111" }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: "#aaa" }}>{car.brand}</Text>
      <Text style={{ color: "#fff", fontSize: 28, fontWeight: "bold", marginBottom: 16 }}>{car.model}</Text>

    <Row label="Engine" value={car.specs?.engine} />
    <Row label="Horsepower" value={car.specs?.horsepower ? car.specs.horsepower + " hp" : null} />
    <Row label="Top speed" value={car.specs?.top_speed_kmh ? car.specs.top_speed_kmh + " km/h" : null} />
    <Row label="0-100 km/h" value={car.specs?.["acceleration_0-100"] ? car.specs["acceleration_0-100"] + " s" : null} />
    <Row label="Drivetrain" value={car.drivetrain} />
    <Row label="Price" value={car.price_usd ? "$" + car.price_usd.toLocaleString() : null} />
    <Row label="Rarity" value={car.rarity} />

    <Pressable
  onPress={spotCar}
  disabled={!!spot}
  style={{ backgroundColor: spot ? '#444' : "#2e7d32", padding: 14, borderRadius: 10, marginTop: 24, alignItems: "center" }}
>
  <Text style={{ color: "#fff", fontWeight: "bold" }}>
    {spot ? "Spotted ✔" : "Spot this car"}
  </Text>
</Pressable>
<Text style={{ color: "#aaa", marginTop: 12 }}>{message}</Text>
    </ScrollView>
  );
}