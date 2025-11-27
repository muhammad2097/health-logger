import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  SafeAreaView,
  ScrollView,
  Platform,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, Feather } from "@expo/vector-icons";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

const STORAGE_KEY = "gluco_users";

export default function GlucoUserListScreen() {
  const navigation = useNavigation();
  const [users, setUsers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [limitVisible, setLimitVisible] = useState(false); // 👈 added
  const [selectedUser, setSelectedUser] = useState(null);
  const [newUser, setNewUser] = useState("");

  const loadUsers = async () => {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) setUsers(JSON.parse(data));
  };

  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, [])
  );

  const saveUsers = async (updated) => {
    setUsers(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  // 👇 updated addUser with limit check
  const addUser = () => {
    if (users.length >= 10) {
      setModalVisible(false);
      setLimitVisible(true);
      return;
    }

    if (!newUser.trim()) return;
    const entry = { id: Date.now().toString(), name: newUser.trim(), readings: [] };
    const updated = [entry, ...users];
    saveUsers(updated);
    setNewUser("");
    setModalVisible(false);
  };

  const openDeleteConfirm = (user) => {
    setSelectedUser(user);
    setConfirmVisible(true);
  };

  const confirmDelete = async () => {
    const updated = users.filter((u) => u.id !== selectedUser.id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setUsers(updated);
    setConfirmVisible(false);
    setSelectedUser(null);
  };

  const openUser = (user) => {
    navigation.navigate("GlucoUserReadings", { user });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFE8E8" />

      <LinearGradient colors={["#FFF0F0", "#FFF8F8"]} style={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
            <Feather name="arrow-left" size={22} color="#B22222" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerBtn, styles.addUserBtn]}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="person-add-outline" size={20} color="#fff" />
            <Text style={styles.addUserText}>Add Patient</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Blood Glucose Tracker</Text>
        <Text style={styles.subtitle}>Select or Manage a Patient</Text>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={{ paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
        >
          {users.length === 0 ? (
            <Text style={styles.noData}>No patients yet</Text>
          ) : (
            users.map((item, index) => (
              <Animated.View key={item.id} entering={FadeInUp.delay(index * 100)}>
                <LinearGradient
                  colors={["#FFFDFD", "#FFF6F6"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.userCard}
                >
                  <TouchableOpacity
                    style={styles.userInfo}
                    activeOpacity={0.8}
                    onPress={() => openUser(item)}
                  >
                    <View style={styles.avatarContainer}>
                      <LinearGradient
                        colors={["#FF6B6B", "#FF8C8C"]}
                        style={styles.avatarGradient}
                      >
                        <Feather name="user" size={26} color="#fff" />
                      </LinearGradient>
                    </View>

                    <View style={{ marginLeft: 10 }}>
                      <Text style={styles.userName}>{item.name}</Text>
                      <Text style={styles.userSub}>
                        {item.readings?.length || 0} readings
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => openUser(item)}
                    >
                      <Feather name="trending-up" size={20} color="#E95F5F" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => openDeleteConfirm(item)}
                    >
                      <Ionicons name="trash-outline" size={20} color="#E63946" />
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </Animated.View>
            ))
          )}
        </ScrollView>

        {/* Add User Modal */}
        <Modal visible={modalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Add New Patient</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter patient name"
                value={newUser}
                onChangeText={setNewUser}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={addUser}>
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
              <Text style={styles.confirmMsg}>
                Delete patient "{selectedUser?.name}" and all readings?
              </Text>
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

        {/* 👇 Limit Modal */}
        <Modal visible={limitVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Sorry!</Text>
              <Text style={styles.confirmMsg}>
                You can not add more than 10 patients.{"\n"}We will have a paid version soon.
              </Text>
              <View style={{ alignItems: "center" }}>
                <TouchableOpacity
                  style={[styles.saveBtn, { width: "60%" }]}
                  onPress={() => setLimitVisible(false)}
                >
                  <Text style={styles.saveText}>Cancel</Text>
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
  container: { flex: 1, paddingHorizontal: 20, paddingBottom: 20 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  headerBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: "rgba(255,100,100,0.1)",
  },
  addUserBtn: {
    flexDirection: "row",
    backgroundColor: "#E95F5F",
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: "center",
  },
  addUserText: {
    color: "#fff",
    fontFamily: "Outfit_600SemiBold",
    marginLeft: 6,
    fontSize: 13,
  },
  title: {
    fontSize: 22,
    fontFamily: "Outfit_700Bold",
    color: "#B22222",
    textAlign: "center",
    marginTop: 15,
  },
  subtitle: {
    fontFamily: "Outfit_400Regular",
    textAlign: "center",
    color: "#555",
    marginBottom: 16,
  },
  scrollArea: { flex: 1, width: "100%" },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 18,
    padding: 16,
    marginVertical: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(255,150,150,0.15)",
  },
  avatarContainer: {
    borderRadius: 50,
    padding: 2,
  },
  avatarGradient: {
    borderRadius: 50,
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  userInfo: { flexDirection: "row", alignItems: "center", flex: 1 },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "rgba(255,100,100,0.08)",
  },
  userName: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: "#8B0000",
  },
  userSub: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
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
  confirmMsg: {
    textAlign: "center",
    fontFamily: "Outfit_400Regular",
    color: "#444",
    marginBottom: 16,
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
    textAlign: "center",
    color: "#fff",
    fontFamily: "Outfit_600SemiBold",
  },
  noData: {
    textAlign: "center",
    color: "#777",
    fontFamily: "Outfit_400Regular",
    marginTop: 30,
  },
});
