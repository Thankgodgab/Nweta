import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { useFonts } from "expo-font";
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { colors } from "../../packages/shared/src/theme/index";
import { MarketplaceShell } from "./src/screens/MarketplaceScreens";
import {
  AddressScreen,
  CreateAccountScreen,
  EmailLoginScreen,
  ForgotPasswordScreen,
  NewPasswordScreen,
  OtpScreen,
  PermissionScreen,
  PhoneLoginScreen,
  SplashScreen,
  WelcomeScreen,
  WorkspaceScreen,
  type PermissionKind,
} from "./src/screens/OnboardingScreens";

type Screen =
  | "splash"
  | "welcome"
  | "phone"
  | "otp"
  | "createAccount"
  | "emailLogin"
  | "forgotPassword"
  | "newPassword"
  | "address"
  | PermissionKind
  | "workspace";
type Mode = "customer" | "merchant";

const MODE_STORAGE_KEY = "nweta.activeMode";
const ONBOARDING_STORAGE_KEY = "nweta.onboardingComplete";
const ADDRESS_STORAGE_KEY = "nweta.serviceAddress";
const modeTabs: Record<Mode, string[]> = {
  customer: ["Home", "Search", "Bookings", "Messages", "Profile"],
  merchant: ["Today", "Requests", "Calendar", "Messages", "Wallet"],
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  const [screen, setScreen] = useState<Screen>("splash");
  const [initialScreen, setInitialScreen] = useState<"welcome" | "workspace">("welcome");
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [mode, setMode] = useState<Mode>("customer");
  const [activeTab, setActiveTab] = useState(modeTabs.customer[0]);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpPurpose, setOtpPurpose] = useState<"signup" | "reset">("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [resetContact, setResetContact] = useState("");
  const [addressQuery, setAddressQuery] = useState("");
  const [selectedAddress, setSelectedAddress] = useState("12 Allen Ave, Ikeja");
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState<string>();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [loginError, setLoginError] = useState<string>();
  const [permissionError, setPermissionError] = useState<string>();
  const [permissionLoading, setPermissionLoading] = useState(false);
  const [storageError, setStorageError] = useState<string>();

  useEffect(() => {
    let active = true;

    AsyncStorage.multiGet([MODE_STORAGE_KEY, ONBOARDING_STORAGE_KEY, ADDRESS_STORAGE_KEY])
      .then((entries) => {
        if (!active) return;
        const savedMode = entries.find(([key]) => key === MODE_STORAGE_KEY)?.[1];
        const onboardingComplete = entries.find(([key]) => key === ONBOARDING_STORAGE_KEY)?.[1];
        const savedAddress = entries.find(([key]) => key === ADDRESS_STORAGE_KEY)?.[1];
        if (savedMode === "customer" || savedMode === "merchant") {
          setMode(savedMode);
          setActiveTab(modeTabs[savedMode][0]);
        }
        if (savedAddress) setSelectedAddress(savedAddress);
        if (onboardingComplete === "true") setInitialScreen("workspace");
      })
      .catch(() => {
        if (active) setStorageError("Your saved preferences could not be loaded.");
      })
      .finally(() => {
        if (active) setIsBootstrapping(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (screen !== "splash" || isBootstrapping || (!fontsLoaded && !fontError)) return undefined;
    const timer = setTimeout(() => setScreen(initialScreen), 900);
    return () => clearTimeout(timer);
  }, [fontError, fontsLoaded, initialScreen, isBootstrapping, screen]);

  const goToWorkspace = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
      setStorageError(undefined);
    } catch {
      setStorageError("This device could not save your onboarding preference.");
    }
    setActiveTab(modeTabs[mode][0]);
    setScreen("workspace");
  };

  const changeMode = async (nextMode: Mode) => {
    try {
      await AsyncStorage.setItem(MODE_STORAGE_KEY, nextMode);
      setMode(nextMode);
      setActiveTab(modeTabs[nextMode][0]);
      setStorageError(undefined);
    } catch {
      setStorageError("Could not save your selected mode. Check device storage and try again.");
    }
  };

  const askLocationPermission = async () => {
    setPermissionLoading(true);
    setPermissionError(undefined);
    try {
      const result = await Location.requestForegroundPermissionsAsync();
      if (result.granted) {
        setScreen("address");
      } else {
        setPermissionError("Location access was not allowed. You can enter your area manually.");
      }
    } catch {
      setPermissionError("Location permission could not be requested. You can enter your area manually.");
    } finally {
      setPermissionLoading(false);
    }
  };

  const useCurrentLocation = async () => {
    setAddressLoading(true);
    setAddressError(undefined);
    try {
      let permission = await Location.getForegroundPermissionsAsync();
      if (!permission.granted) {
        permission = await Location.requestForegroundPermissionsAsync();
      }
      if (!permission.granted) {
        setAddressError("Location access was not allowed. Search for an area or choose a recent address.");
        return;
      }

      const position = await Location.getCurrentPositionAsync({});
      const places = await Location.reverseGeocodeAsync(position.coords);
      const place = places[0];
      if (!place) {
        setAddressError("Could not identify your current area. Search for a street or area instead.");
        return;
      }

      const label = [place.name, place.street, place.district, place.city, place.region]
        .filter((part, index, parts): part is string => Boolean(part) && parts.indexOf(part) === index)
        .join(", ");
      if (!label) {
        setAddressError("Could not identify your current area. Search for a street or area instead.");
        return;
      }
      setSelectedAddress(label);
    } catch {
      setAddressError("Could not get your current location. Search for a street or area instead.");
    } finally {
      setAddressLoading(false);
    }
  };

  const confirmAddress = async () => {
    if (!selectedAddress.trim()) {
      setAddressError("Choose or search for an address before continuing.");
      return;
    }
    try {
      await AsyncStorage.setItem(ADDRESS_STORAGE_KEY, selectedAddress);
      setAddressError(undefined);
      setScreen("notifications");
    } catch {
      setAddressError("Could not save this address. Check device storage and try again.");
    }
  };

  const askNotificationPermission = async () => {
    setPermissionLoading(true);
    setPermissionError(undefined);
    try {
      const current = await Notifications.getPermissionsAsync();
      const result = current.granted ? current : await Notifications.requestPermissionsAsync();
      if (result.granted) {
        setScreen("biometric");
      } else {
        setPermissionError("Notifications were not enabled. You can turn them on later in settings.");
      }
    } catch {
      setPermissionError("Notification permission could not be requested. You can decide later in settings.");
    } finally {
      setPermissionLoading(false);
    }
  };

  const askBiometricUnlock = async () => {
    setPermissionLoading(true);
    setPermissionError(undefined);
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        setPermissionError("Fingerprint unlock is not set up on this device. You can continue without it.");
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Unlock Nweta",
        cancelLabel: "Cancel",
      });
      if (result.success) {
        await goToWorkspace();
      } else {
        setPermissionError("Biometric verification was not completed. You can try again or skip.");
      }
    } catch {
      setPermissionError("Biometric unlock could not be started. You can continue without it.");
    } finally {
      setPermissionLoading(false);
    }
  };

  const continuePermissions = (kind: PermissionKind) => {
    setPermissionError(undefined);
    if (kind === "location") setScreen("address");
    else if (kind === "notifications") setScreen("biometric");
    else void goToWorkspace();
  };

  const back = () => {
    setPermissionError(undefined);
    if (screen === "phone" || screen === "emailLogin") setScreen("welcome");
    else if (screen === "otp") setScreen(otpPurpose === "signup" ? "phone" : "forgotPassword");
    else if (screen === "createAccount") setScreen("otp");
    else if (screen === "forgotPassword") setScreen("emailLogin");
    else if (screen === "newPassword") setScreen("otp");
    else if (screen === "location") setScreen("createAccount");
    else if (screen === "address") setScreen("location");
    else if (screen === "notifications") setScreen("location");
    else if (screen === "biometric") setScreen("notifications");
    else setScreen("welcome");
  };

  const showGoogleNotice = () => {
    Alert.alert("Google sign-in", "Google authentication will be connected with the auth API.");
  };

  const renderScreen = () => {
    switch (screen) {
      case "splash":
        return <SplashScreen />;
      case "welcome":
        return (
          <WelcomeScreen
            onGetStarted={() => setScreen("phone")}
            onLogin={() => setScreen("emailLogin")}
          />
        );
      case "phone":
        return (
          <PhoneLoginScreen
            onBack={back}
            onContinue={() => {
              const digits = phone.replace(/\D/g, "");
              if (digits.length < 10) {
                Alert.alert("Check your phone number", "Enter a valid phone number to continue.");
                return;
              }
              setOtpPurpose("signup");
              setOtp(["", "", "", "", "", ""]);
              setScreen("otp");
            }}
            onEmailLogin={() => setScreen("emailLogin")}
            onGoogle={showGoogleNotice}
            onPhoneChange={setPhone}
            phone={phone}
          />
        );
      case "otp":
        return (
          <OtpScreen
            onBack={back}
            onChange={setOtp}
            onVerify={() => {
              if (otp.filter(Boolean).length !== 6) {
                Alert.alert("Enter the code", "Enter all 6 digits to continue.");
                return;
              }
              setScreen(otpPurpose === "signup" ? "createAccount" : "newPassword");
            }}
            onResend={() => Alert.alert("Code not sent", "Code delivery will be connected with the auth API.")}
            onWhatsApp={() => Alert.alert("WhatsApp verification", "WhatsApp code delivery will be connected with the auth API.")}
            phone={phone}
            purpose={otpPurpose}
            value={otp}
          />
        );
      case "createAccount":
        return (
          <CreateAccountScreen
            agreed={agreed}
            email={email}
            fullName={fullName}
            onAgreedChange={setAgreed}
            onBack={back}
            onCreate={() => {
              if (!fullName.trim() || password.length < 8 || !agreed) {
                Alert.alert("Complete the form", "Enter your name, choose a password with at least 8 characters, and agree to the Terms and Privacy Policy.");
                return;
              }
              setScreen("location");
            }}
            onEmailChange={setEmail}
            onFullNameChange={setFullName}
            onGoogle={showGoogleNotice}
            onPasswordChange={setPassword}
            password={password}
          />
        );
      case "emailLogin":
        return (
          <EmailLoginScreen
            email={email}
            error={loginError}
            onBack={back}
            onCreateAccount={() => setScreen("phone")}
            onEmailChange={(value) => {
              setEmail(value);
              setLoginError(undefined);
            }}
            onForgotPassword={() => {
              setResetContact(email || phone);
              setScreen("forgotPassword");
            }}
            onLogin={() => {
              if (!email.trim() || !password) {
                Alert.alert("Complete the form", "Enter your email or phone and password.");
                return;
              }
              setLoginError("Authentication is not connected yet. No sign-in was attempted.");
            }}
            onPasswordChange={(value) => {
              setPassword(value);
              setLoginError(undefined);
            }}
            password={password}
          />
        );
      case "forgotPassword":
        return (
          <ForgotPasswordScreen
            contact={resetContact}
            onBack={back}
            onContactChange={setResetContact}
            onSendCode={() => {
              if (!resetContact.trim()) {
                Alert.alert("Enter your phone or email", "We need a contact to continue.");
                return;
              }
              setPhone(resetContact);
              setOtp(["", "", "", "", "", ""]);
              setOtpPurpose("reset");
              setScreen("otp");
            }}
          />
        );
      case "newPassword":
        return (
          <NewPasswordScreen
            confirmPassword={confirmPassword}
            onBack={back}
            onConfirmPasswordChange={setConfirmPassword}
            onPasswordChange={setPassword}
            onSave={() => {
              if (password.length < 8 || !/\d/.test(password) || password !== confirmPassword) {
                Alert.alert("Check your new password", "Use at least 8 characters and one number, and make sure both passwords match.");
                return;
              }
              Alert.alert("Password not changed", "Password updates will be connected with the auth API.");
            }}
            password={password}
          />
        );
      case "address":
        return (
          <AddressScreen
            error={addressError}
            loading={addressLoading}
            onConfirm={() => void confirmAddress()}
            onCurrentLocation={() => void useCurrentLocation()}
            onQueryChange={(value) => {
              setAddressQuery(value);
              if (value.trim()) setSelectedAddress(value.trim());
              setAddressError(undefined);
            }}
            onSelectAddress={(value) => {
              setSelectedAddress(value);
              setAddressQuery(value === "12 Allen Ave, Ikeja" || value === "Ikeja, Lagos" ? "" : value);
              setAddressError(undefined);
            }}
            query={addressQuery}
            selectedAddress={selectedAddress}
          />
        );
      case "location":
      case "notifications":
      case "biometric":
        return (
          <PermissionScreen
            error={permissionError}
            kind={screen}
            loading={permissionLoading}
            onPrimary={() => {
              if (screen === "location") void askLocationPermission();
              else if (screen === "notifications") void askNotificationPermission();
              else void askBiometricUnlock();
            }}
            onSecondary={() => continuePermissions(screen)}
          />
        );
      case "workspace":
        return mode === "customer" ? (
          <MarketplaceShell
            address={selectedAddress}
            onChangeMode={(nextMode) => void changeMode(nextMode)}
          />
        ) : (
          <WorkspaceScreen
            activeTab={activeTab}
            error={storageError}
            mode={mode}
            onChangeMode={(nextMode) => void changeMode(nextMode)}
            onChangeTab={setActiveTab}
          />
        );
    }
  };

  return (
    <SafeAreaProvider>
      <View style={[styles.app, screen === "splash" && styles.splashRoot]}>
        <StatusBar style={screen === "splash" ? "light" : "dark"} />
        {renderScreen()}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.softIvory },
  splashRoot: { backgroundColor: colors.forestGreen },
});
