# Health Logger - React Native (Demo)

This is a small React Native demo app converted from a Flutter/Dart prototype.
It provides:
- Home screen with two options: Log Blood Pressure, Log Blood Glucose
- Per-screen user management (max 5 users)
- Per-user readings limited to 7 (enforced in UI code)
- Weekly report screen using react-native-chart-kit
- Local persistence with AsyncStorage
- Simple, clean, colorful design using react-native-vector-icons

Instructions:
1. Install dependencies:
   npm install
   npx pod-install ios   # for iOS

2. Run:
   npx react-native run-android
   npx react-native run-ios

Note: This is a demo skeleton without premium logic or in-app purchase flow.
