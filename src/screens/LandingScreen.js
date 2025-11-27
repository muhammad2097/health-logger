import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

export default function LandingScreen() {
  const navigation = useNavigation();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <LinearGradient
      colors={["#EAF4FF", "#F8FBFF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
{/* Title and Subtitle */}
<Animated.View
  style={{
    alignItems: "center",
    transform: [{ scale: scaleAnim }],
    opacity: fadeAnim,
    marginBottom: 40,
  }}
>
  <Text style={styles.appTitle}>
    <Text style={styles.appTitleGradient}>Health</Text>{" "}
    <Text style={styles.appTitleAccent}>Logger</Text>
  </Text>

  <Text style={styles.appSubtitle}>Track your vitals effortlessly</Text>

  <View style={styles.decorLine} />
</Animated.View>


      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
          opacity: fadeAnim,
        }}
      >
        <View style={styles.tilesContainer}>
          {/* Blood Pressure Tile */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate("Home")}
            style={styles.cardShadowWrapper}
          >
            <LinearGradient
              colors={["#ffffff", "#f4f7fa"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.tileCard}
            >
              <View style={styles.imageContainerBlue}>
                <Image
                  source={require("../../assets/bp_icon.png")}
                  style={styles.image}
                />
              </View>

              <Text style={styles.tileTitle}>Blood Pressure Log Book</Text>
              <Text style={styles.tileDesc}>
                Manage patients, add readings and track your blood pressure.
              </Text>

              <View style={styles.iconCircleBlue}>
                <Feather name="arrow-right" size={20} color="#fff" />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Blood Glucose Tile */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate("GlucoUsers")}
            style={styles.cardShadowWrapper}
          >
            <LinearGradient
              colors={["#FFF9F9", "#FFEFEF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.tileCard}
            >
              <View style={styles.imageContainerPink}>
                <Image
                  source={require("../../assets/gluco_icon.png")}
                  style={styles.image}
                />
              </View>

              <Text style={styles.tileTitlePink}>Blood Gluco Log Book</Text>
              <Text style={styles.tileDesc}>
                Manage patients, add readings and Record glucose levels visually.
              </Text>

              <View style={styles.iconCirclePink}>
                <Feather name="arrow-right" size={20} color="#fff" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 30,
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  title: {
    fontSize: 30,
    fontFamily: "Outfit_700Bold",
    color: "#0B4DA0",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Outfit_400Regular",
    color: "#555",
    marginTop: 6,
  },
  tilesContainer: {
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  cardShadowWrapper: {
    width: width * 0.85,
    borderRadius: 24,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 6,
  },
  tileCard: {
    flexDirection: "column",
    alignItems: "center",
    borderRadius: 24,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  imageContainerBlue: {
    backgroundColor: "#E8F2FF",
    borderRadius: 50,
    padding: 12,
    marginBottom: 10,
  },
  imageContainerPink: {
    backgroundColor: "#FFE8E8",
    borderRadius: 50,
    padding: 12,
    marginBottom: 10,
  },
  image: {
    width: 60,
    height: 60,
    resizeMode: "contain",
  },
  tileTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 18,
    color: "#0B4DA0",
    textAlign: "center",
    marginBottom: 4,
  },
  tileTitlePink: {
    fontFamily: "Outfit_700Bold",
    fontSize: 18,
    color: "#B44E4E",
    textAlign: "center",
    marginBottom: 4,
  },
  tileDesc: {
    fontFamily: "Outfit_400Regular",
    color: "#555",
    fontSize: 12,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  iconCircleBlue: {
    marginTop: 14,
    backgroundColor: "#2F80ED",
    padding: 10,
    borderRadius: 26,
    shadowColor: "#2F80ED",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  iconCirclePink: {
    marginTop: 14,
    backgroundColor: "#E95F5F",
    padding: 10,
    borderRadius: 26,
    shadowColor: "#E95F5F",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  appTitle: {
  fontSize: 34,
  fontFamily: "Outfit_700Bold",
  color: "#0B4DA0",
  textAlign: "center",
  letterSpacing: 0.5,
},
appTitleGradient: {
  color: "#2F80ED", // cool blue
},
appTitleAccent: {
  color: "#56CCF2", // light aqua accent
},
appSubtitle: {
  fontFamily: "Outfit_400Regular",
  fontSize: 15,
  color: "#555",
  textAlign: "center",
  marginTop: 6,
  letterSpacing: 0.3,
},
decorLine: {
  width: 60,
  height: 3,
  borderRadius: 3,
  marginTop: 12,
  backgroundColor: "rgba(47,128,237,0.4)",
},

});
