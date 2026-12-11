import { useState } from "react";
import { Image, Modal, Platform, Pressable, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { API_URL } from "../config";

export default function SpotForm({ visible, carName, onCancel, onSave }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [city, setCity] = useState(null);
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [photoUri, setPhotoUri] = useState(null);


  async function search(text) {
    setQuery(text);
    setCity(null);
    if (text.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const r = await fetch(`${API_URL}/api/cities?q=${encodeURIComponent(text.trim())}`);
      setSuggestions(await r.json());
    } catch (e) {
      setSuggestions([]);
    }
  }

  function choose(c) {
    setCity(c);
    setQuery(`${c.name}, ${c.country_code}`);
    setSuggestions([]);
  }

  async function takePhoto() {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return;
  const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
  if (!result.canceled) setPhotoUri(result.assets[0].uri);
}

async function pickPhoto() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.7, // compresses the image so uploads stay small
  });
  if (!result.canceled) setPhotoUri(result.assets[0].uri);
}

  function onValueChange(event, selected) {
    if (Platform.OS === "android") setShowPicker(false);
    if (selected) setDate(selected);
  }

  function onDismiss() {
    setShowPicker(false);
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 }}>
        <View style={{ backgroundColor: "#1e1e1e", borderRadius: 14, padding: 18 }}>
          <Text style={{ color: "#fff", fontSize: 20, fontWeight: "bold", marginBottom: 14 }}>
            Spot: {carName}
          </Text>

          <Text style={{ color: "#aaa", marginBottom: 6 }}>Where did you see it?</Text>
          <TextInput
            value={query}
            onChangeText={search}
            placeholder="Start typing a city..."
            placeholderTextColor="#666"
            style={{ backgroundColor: "#2a2a2a", color: "#fff", padding: 10, borderRadius: 8 }}
          />
          {suggestions.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => choose(c)}
              style={{ padding: 10, borderBottomWidth: 1, borderBottomColor: "#333" }}
            >
              <Text style={{ color: "#fff" }}>{c.name}, {c.country_code}</Text>
            </Pressable>
          ))}

          <Text style={{ color: "#aaa", marginTop: 16, marginBottom: 6 }}>When?</Text>
          {Platform.OS === "android" ? (
            <Pressable
              onPress={() => setShowPicker(true)}
              style={{ backgroundColor: "#2a2a2a", padding: 10, borderRadius: 8 }}
            >
              <Text style={{ color: "#fff" }}>{date.toLocaleDateString()}</Text>
            </Pressable>
          ) : null}
          {(Platform.OS === "ios" || showPicker) && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === "ios" ? "compact" : "default"}
              maximumDate={new Date()}
              onValueChange={onValueChange}
              onDismiss={onDismiss}
              themeVariant="dark"
              style={{ alignSelf: "flex-start" }}
            />

          )}
          <Text style={{ color: "#aaa", marginTop: 16, marginBottom: 6 }}>Photo (your evidence)</Text>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={{ width: "100%", height: 140, borderRadius: 8, marginBottom: 8 }} />
          ) : null}
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable onPress={takePhoto} style={{ flex: 1, padding: 10, borderRadius: 8, backgroundColor: "#2a2a2a", alignItems: "center" }}>
              <Text style={{ color: "#fff" }}>Take photo</Text>
            </Pressable>
            <Pressable onPress={pickPhoto} style={{ flex: 1, padding: 10, borderRadius: 8, backgroundColor: "#2a2a2a", alignItems: "center" }}>
              <Text style={{ color: "#fff" }}>From gallery</Text>
            </Pressable>
          </View>

          <View style={{ flexDirection: "row", gap: 10, marginTop: 24 }}>
            <Pressable
              onPress={onCancel}
              style={{ flex: 1, padding: 12, borderRadius: 10, backgroundColor: "#333", alignItems: "center" }}
            >
              <Text style={{ color: "#fff" }}>Cancel</Text>
            </Pressable>
            <Pressable
              disabled={!city || !photoUri}
              onPress={() => onSave({ city, date, photoUri })}
              style={{ flex: 1, padding: 12, borderRadius: 10, backgroundColor: city && photoUri ? "#2e7d32" : "#444", alignItems: "center" }}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>Save spot</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}