import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, Ionicons } from "@expo/vector-icons";
import { LineChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";

const screenWidth = Dimensions.get("window").width;
const STORAGE_KEY = "gluco_users";

export default function GlucoUserReadingsScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = route.params;

  const [currentUser, setCurrentUser] = useState(user);
  const [users, setUsers] = useState([]);
  const [reading, setReading] = useState("");
  const [type, setType] = useState("Fasting");
  const [modalVisible, setModalVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [selectedReading, setSelectedReading] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      setUsers(parsed);
      const found = parsed.find((u) => u.id === user.id);
      if (found) setCurrentUser(found);
    }
  };

  const saveUsers = async (updated) => {
    setUsers(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const addReading = () => {
    const numericRegex = /^[0-9]+(\.[0-9]+)?$/; // allows decimals like 98.5

    if (!reading.trim()) {
      alert("Please enter a glucose reading.");
      return;
    }

    if (!numericRegex.test(reading)) {
      alert("Please enter numbers only (e.g., 110 or 98.5).");
      return;
    }

    const newReading = {
      id: Date.now().toString(),
      value: parseFloat(reading),
      type,
      date: new Date().toISOString(),
    };

    const updatedUsers = users.map((u) =>
      u.id === currentUser.id
        ? { ...u, readings: [newReading, ...(u.readings || [])] }
        : u
    );
    saveUsers(updatedUsers);

    const updatedUser = updatedUsers.find((u) => u.id === currentUser.id);
    setCurrentUser(updatedUser);
    setReading("");
    setType("Fasting");
    setModalVisible(false);
  };

  const openDeleteConfirm = (reading) => {
    setSelectedReading(reading);
    setConfirmVisible(true);
  };

  const confirmDelete = async () => {
    const updatedUsers = users.map((u) =>
      u.id === currentUser.id
        ? {
            ...u,
            readings: u.readings.filter((r) => r.id !== selectedReading.id),
          }
        : u
    );

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUsers));
    const updatedUser = updatedUsers.find((u) => u.id === currentUser.id);
    setUsers(updatedUsers);
    setCurrentUser(updatedUser);
    setConfirmVisible(false);
    setSelectedReading(null);
  };

  const getColor = (v) => {
    if (v > 180) return "#E57373";
    if (v > 140) return "#FFA726";
    return "#00BFA6";
  };

  const chartData = {
    labels:
      currentUser.readings
        ?.map((r) => {
          const d = new Date(r.date);
          return `${d.getDate()}/${d.getMonth() + 1}`;
        })
        .reverse() || [],
    datasets: [
      {
        data: currentUser.readings?.map((r) => r.value).reverse() || [],
        color: () => "#E95F5F",
        strokeWidth: 2,
      },
    ],
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFE8E8" />
      <LinearGradient colors={["#FFF0F0", "#FFF8F8"]} style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerBtn}
          >
            <Feather name="arrow-left" size={22} color="#B22222" />
          </TouchableOpacity>

          <Text style={styles.title}>{currentUser.name}</Text>

          {currentUser.readings?.length > 0 ? (
            <TouchableOpacity
              style={[styles.headerBtn, styles.addBtn]}
              onPress={() => setModalVisible(true)}
            >
              <Feather name="plus-circle" size={20} color="#fff" />
              <Text style={styles.addText}>Add</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 60 }} />
          )}
        </View>

        {/* Chart */}
        {currentUser.readings?.length > 0 && (
          <View style={styles.chartContainer}>
            <LineChart
              data={chartData}
              width={screenWidth - 40}
              height={220}
              chartConfig={{
                backgroundColor: "#fff",
                backgroundGradientFrom: "#fff",
                backgroundGradientTo: "#fff",
                color: (opacity = 1) => `rgba(233,95,95,${opacity})`,
                labelColor: () => "#666",
                propsForDots: { r: "4", strokeWidth: "2", stroke: "#E95F5F" },
              }}
              bezier
              withOuterLines={false}
              style={styles.chart}
            />
          </View>
        )}

        {/* Readings List */}
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {currentUser.readings?.length > 0 ? (
            currentUser.readings.map((item) => (
              <View
                key={item.id}
                style={[styles.card, { borderLeftColor: getColor(item.value) }]}
              >
                <View>
                  <Text style={styles.readingText}>{item.value} mg/dL</Text>
                  <Text style={styles.typeText}>{item.type}</Text>
                  <Text style={styles.dateText}>
                    {new Date(item.date).toLocaleString("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => openDeleteConfirm(item)}
                >
                  <Ionicons name="trash-outline" size={20} color="#E63946" />
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <View style={styles.noDataContainer}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.addCircle}
                onPress={() => setModalVisible(true)}
              >
                <Feather name="plus" size={32} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.noDataText}>
                Add your first glucose reading
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Add Reading Modal */}
        <Modal visible={modalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Add Glucose Reading</Text>

              <TextInput
                style={styles.input}
                placeholder="Glucose Level (mg/dL)"
                keyboardType="numeric"
                value={reading}
                onChangeText={setReading}
              />

              <View style={styles.typeSelector}>
                {["Fasting", "Random"].map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.typeButton,
                      {
                        backgroundColor:
                          type === option ? "#E95F5F" : "rgba(233,95,95,0.1)",
                      },
                    ]}
                    onPress={() => setType(option)}
                  >
                    <Text
                      style={[
                        styles.typeTextOption,
                        { color: type === option ? "#fff" : "#B22222" },
                      ]}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={addReading}>
                  <Text style={styles.saveText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Confirm Delete */}
        <Modal visible={confirmVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Confirm Delete</Text>
              <Text style={styles.confirmMsg}>Delete this glucose record?</Text>
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setConfirmVisible(false)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveBtn, { backgroundColor: "#E63946" }]}
                  onPress={confirmDelete}
                >
                  <Text style={styles.saveText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF0F0",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  container: { flex: 1, padding: 20 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  headerBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: "rgba(255,100,100,0.1)",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E95F5F",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addText: {
    color: "#fff",
    fontFamily: "Outfit_600SemiBold",
    fontSize: 13,
    marginLeft: 4,
  },
  title: {
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
    color: "#B22222",
  },
  chartContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,150,150,0.2)",
    padding: 10,
    marginBottom: 15,
    alignItems: "center",
  },
  chart: { borderRadius: 12 },
  scrollArea: { flex: 1 },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginVertical: 6,
    borderLeftWidth: 4,
  },
  readingText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 18,
    color: "#333",
  },
  typeText: {
    fontFamily: "Outfit_400Regular",
    color: "#B22222",
    fontSize: 13,
    marginBottom: 2,
  },
  dateText: {
    fontFamily: "Outfit_400Regular",
    color: "#777",
    fontSize: 12,
  },
  deleteButton: {
    backgroundColor: "rgba(255, 100, 100, 0.1)",
    borderRadius: 10,
    padding: 8,
  },
  noDataContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 80,
  },
  addCircle: {
    backgroundColor: "#E95F5F",
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    elevation: 6,
  },
  noDataText: {
    fontFamily: "Outfit_400Regular",
    color: "#555",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalCard: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 18,
    marginBottom: 12,
    color: "#B22222",
    textAlign: "center",
  },
  typeSelector: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 8,
  },
  typeButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  typeTextOption: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 14,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: "#ddd",
    borderRadius: 10,
    paddingVertical: 10,
    marginRight: 8,
    alignItems: "center",
  },
  cancelText: {
    color: "#555",
    fontFamily: "Outfit_600SemiBold",
  },
  saveBtn: {
    flex: 1,
    backgroundColor: "#E95F5F",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontFamily: "Outfit_600SemiBold",
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    fontFamily: "Outfit_400Regular",
  },
});
