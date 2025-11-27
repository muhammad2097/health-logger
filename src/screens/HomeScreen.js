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
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import Animated, { FadeInUp } from "react-native-reanimated";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";

export default function HomeScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const isBPFlow = route?.params?.type === "gluco" ? false : true;

  const STORAGE_KEY = isBPFlow ? "bp_users" : "gluco_users";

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

  // 👇 add limit check
  const addUser = () => {
    if (users.length >= 10) {
      setModalVisible(false);
      setLimitVisible(true);
      return;
    }

    if (!newUser.trim()) return;
    const entry = {
      id: Date.now().toString(),
      name: newUser.trim(),
      readings: [],
    };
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
    navigation.navigate("UserReadings", {
      user,
      type: isBPFlow ? "bp" : "gluco",
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F2FF" />

      <LinearGradient colors={["#E9F2FF", "#F5FAFF"]} style={styles.container}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerBtn}
          >
            <Feather name="arrow-left" size={22} color="#0B4DA0" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerBtn, styles.addUserBtn]}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="person-add-outline" size={20} color="#fff" />
            <Text style={styles.addUserText}>Add Patient</Text>
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text style={styles.title}>
          {isBPFlow ? "Blood Pressure Tracker" : "Blood Gluco Tracker"}
        </Text>
        <Text style={styles.subtitle}>Select or Manage a Patient</Text>

        {/* User List */}
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={{ paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
        >
          {users.length === 0 ? (
            <Text style={styles.noData}>No patients yet</Text>
          ) : (
            users.map((item, index) => (
              <Animated.View
                key={item.id}
                entering={FadeInUp.delay(index * 100)}
              >
                <LinearGradient
                  colors={["#FDFEFF", "#F6FAFF"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.userCard}
                >
                  <TouchableOpacity
                    style={styles.userInfo}
                    activeOpacity={0.8}
                    onPress={() => openUser(item)}
                  >
                    {/* New Avatar Icon */}
                    <View style={styles.avatarContainer}>
                      <LinearGradient
                        colors={["#2F80ED", "#56CCF2"]}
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
                    {/* Small line graph icon */}
                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => openUser(item)}
                    >
                      <Feather name="trending-up" size={20} color="#2F80ED" />
                    </TouchableOpacity>

                    {/* Delete */}
                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => openDeleteConfirm(item)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color="#E63946"
                      />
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

        {/* Confirm Delete Modal */}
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
                You can not add more than 10 patients.{"\n"}We will have a paid
                version soon.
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
    backgroundColor: "#E9F2FF",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  headerBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: "rgba(47,128,237,0.1)",
  },
  addUserBtn: {
    flexDirection: "row",
    backgroundColor: "#2F80ED",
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
    color: "#0B4DA0",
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
  userName: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 16,
    color: "#0A244D",
  },
  userSub: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: "#555",
  },
  deleteButton: {
    backgroundColor: "rgba(255, 100, 100, 0.1)",
    borderRadius: 14,
    padding: 8,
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
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
  },
  modalTitle: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 18,
    marginBottom: 12,
    color: "#0B4DA0",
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
    backgroundColor: "#2F80ED",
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
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(47,128,237,0.12)",
    backgroundColor: "#F9FCFF",
  },
  avatarContainer: {
    backgroundColor: "rgba(47,128,237,0.05)",
    borderRadius: 50,
    padding: 2,
  },
  avatarGradient: {
    borderRadius: 50,
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "rgba(47,128,237,0.05)",
  },
});
