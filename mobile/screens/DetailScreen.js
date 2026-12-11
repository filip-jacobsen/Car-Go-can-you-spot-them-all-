import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { Image, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatDate, formatPrice} from "../utils/format";
import { doc, getDoc, serverTimestamp, setDoc, Timestamp } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { database, storage } from "../firebase";
import SpotForm from "../components/SpotForm";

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
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);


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


  async function saveSpot({ city, date, photoUri }) {
  if (spot || saving) return;
  setSaving(true);
  try {
    const spotRef = doc(database, "spots", car.id);
    const existing = await getDoc(spotRef);
    if (existing.exists()) {
      setSpot(existing.data());
      setShowForm(false);
      return;
    }
    const response = await fetch(photoUri);
    const blob = await response.blob();
    const photoRef = ref(storage, `spots/${car.id}.jpg`);
    await uploadBytes(photoRef, blob, { contentType: "image/jpeg" });
    const photoUrl = await getDownloadURL(photoRef);

    const data = {
      carId: car.id,
      brand: car.brand,
      model: car.model,
      location: { city: city.name, country: city.country_code, lat: city.lat, lng: city.lng },
      spottedOn: Timestamp.fromDate(date),
      photoUrl,
      createdAt: serverTimestamp(),
    };
    await setDoc(spotRef, data);
    setSpot(data);
    setShowForm(false);
    setMessage("Spotted! Saved to your collection.");
  } catch (e) {
    setMessage("Could not save: " + e.message);
  } finally {
    setSaving(false);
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
    <Row label="Price" value={car.price_usd ? formatPrice(car.price_usd) : null} />
    <Row label="Rarity" value={car.rarity} />

    <Pressable
      onPress={() => setShowForm(true)}
      disabled={!!spot}
      style={{ backgroundColor: "#2e7d32", opacity: spot ? 0.9 : 1, padding: 14, borderRadius: 10, marginTop: 24, flexDirection: "row", justifyContent: "center", gap: 8}}
    >
      {spot ? <Ionicons name="checkmark-circle" size={20} color="#fff" /> : null}
      <Text style={{ color: "#fff", fontWeight: "bold" }}>
        {spot ? "Spotted" : "Spot this car"}
  </Text>
</Pressable>
<Text style={{ color: "#aaa", marginTop: 12 }}>{message}</Text>

{spot?.photoUrl ? (
  <View style={{ marginTop: 16 }}>
    <Image source={{ uri: spot.photoUrl }} style={{ width: "100%", height: 220, borderRadius: 10 }} />
    <Text style={{ color: "#aaa", marginTop: 8 }}>
      Spotted in {spot.location?.city}, {spot.location?.country} on {formatDate(spot.spottedOn.toDate())}
    </Text>
  </View>
) : null}

<SpotForm
      visible={showForm}
      carName={`${car.brand} ${car.model}`}
      onCancel={() => setShowForm(false)}
      onSave={saveSpot}
    />
    </ScrollView>
  );
}