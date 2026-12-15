import { useCallback, useState } from "react";
import { Image, Text, View } from "react-native";
import MapView, { Callout, Marker } from "react-native-maps";
import { useFocusEffect } from "@react-navigation/native";
import { collection, getDocs } from "firebase/firestore";
import { database } from "../firebase";
import { formatDate } from "../utils/format";

export default function MapScreen() {
  const [spots, setSpots] = useState([]);

  useFocusEffect(
    useCallback(() => {
      getDocs(collection(database, "spots"))
        .then((snap) => {
          const seen = {};
          const list = snap.docs
            .map((d) => d.data())
            .filter((s) => s.location?.lat != null)
            .map((s) => {
              const key = `${s.location.lat},${s.location.lng}`;
              const n = (seen[key] = (seen[key] ?? -1) + 1);
              return { ...s, lat: s.location.lat + n * 0.02, lng: s.location.lng + n * 0.02 };
            });
          setSpots(list);
        })
        .catch((e) => console.log("Could not load spots:", e.message));
    }, [])
  );

  return (
    <MapView
      style={{ flex: 1 }}
      initialRegion={{ latitude: 30, longitude: 10, latitudeDelta: 100, longitudeDelta: 100 }}
    >
      {spots.map((s) => (
        <Marker key={s.carId} coordinate={{ latitude: s.lat, longitude: s.lng }}>
          <Callout>
            <View style={{ width: 180 }}>
              <Image source={{ uri: s.photoUrl }} style={{ width: 180, height: 110, borderRadius: 6 }} />
              <Text style={{ fontWeight: "bold", marginTop: 4 }}>{s.brand} {s.model}</Text>
              <Text>{s.location.city}, {s.location.country}</Text>
              <Text>{formatDate(s.spottedOn.toDate())}</Text>
            </View>
          </Callout>
        </Marker>
      ))}
    </MapView>
  );
}