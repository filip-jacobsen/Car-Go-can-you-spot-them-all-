import { useEffect, useState } from "react";
import { Linking, SectionList, Text, View } from "react-native";
import { API_URL } from "../config";

function Link({ label, url }) {
  if (!url) return null;
  return (
    <Text style={{ color: "#4da3ff", marginTop: 4 }} onPress={() => Linking.openURL(url)}>
      {label}
    </Text>
  );
}

export default function SourcesScreen() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/sources`)
      .then((r) => {
        if (!r.ok) throw new Error("Server returned " + r.status);
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return <View style={{ flex: 1, backgroundColor: "#111", padding: 16 }}><Text style={{ color: "#fff" }}>Could not load sources: {error}</Text></View>;
  }
  if (!data) {
    return <View style={{ flex: 1, backgroundColor: "#111", padding: 16 }}><Text style={{ color: "#fff" }}>Loading...</Text></View>;
  }

  const sections = [
    { title: "General sources", kind: "general", data: data.general },
    { title: "Car data and photos", kind: "car", data: data.cars },
  ];

  const header = (
    <View style={{ padding: 12 }}>
      <Text style={{ color: "#aaa" }}>
        Specs and prices come from third-party websites and may be out of date or approximate.
        Cars marked "unverified" have not been checked against their source yet.
      </Text>
      {data.sites.map((s) => (
        <Text key={s.site} style={{ color: "#ccc", marginTop: 4 }}>{s.site}: {s.cars} cars</Text>
      ))}
    </View>
  );

  return (
    <SectionList
      style={{ flex: 1, backgroundColor: "#111" }}
      sections={sections}
      keyExtractor={(item, index) => item.id ?? item.name + index}
      ListHeaderComponent={header}
      renderSectionHeader={({ section }) => (
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "bold", padding: 12, backgroundColor: "#111" }}>
          {section.title}
        </Text>
      )}
      renderItem={({ item, section }) =>
        section.kind === "general" ? (
          <View style={{ marginHorizontal: 12, marginBottom: 10, padding: 12, backgroundColor: "#1e1e1e", borderRadius: 10 }}>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>{item.name}</Text>
            <Text style={{ color: "#aaa", marginTop: 2 }}>{item.description}</Text>
            <Text style={{ color: "#aaa", marginTop: 2 }}>License: {item.license}</Text>
            <Link label={item.url} url={item.url} />
          </View>
        ) : (
          <View style={{ marginHorizontal: 12, marginBottom: 10, padding: 12, backgroundColor: "#1e1e1e", borderRadius: 10 }}>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>
              {item.name}{item.verified ? "" : "  (unverified)"}
            </Text>
            <Link label="Specs source" url={item.data_url} />
            {item.photo_credit ? <Text style={{ color: "#aaa", marginTop: 6 }}>Photo: {item.photo_credit}</Text> : null}
            <Link label="Photo page on Wikimedia Commons" url={item.photo_url} />
          </View>
        )
      }
    />
  );
}