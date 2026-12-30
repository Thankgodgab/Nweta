import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, ComponentRef, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  View,
  type ViewStyle,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radii, spacing, typography } from "../../../../packages/shared/src/theme/index";

type IconName = ComponentProps<typeof Ionicons>["name"];
type FontFace = "Manrope_400Regular" | "Manrope_500Medium" | "Manrope_600SemiBold" | "Manrope_700Bold" | "Manrope_800ExtraBold";

const font = {
  regular: "Manrope_400Regular" as FontFace,
  medium: "Manrope_500Medium" as FontFace,
  semiBold: "Manrope_600SemiBold" as FontFace,
  bold: "Manrope_700Bold" as FontFace,
  extraBold: "Manrope_800ExtraBold" as FontFace,
};

const logo = require("../../../../apps/assets/Logo/Full.png");
const reversedLogo = require("../../../../apps/assets/Logo/Full Reversed.png");

export function SplashScreen() {
  return (
    <View style={styles.splash}>
      <Image accessibilityLabel="Nweta" resizeMode="contain" source={reversedLogo} style={styles.splashLogo} />
    </View>
  );
}

export function WelcomeScreen({
  onGetStarted,
  onLogin,
}: {
  onGetStarted: () => void;
  onLogin: () => void;
}) {
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [slide, setSlide] = useState(0);
  const slides: { icon: IconName; caption: string }[] = [
    { icon: "cut-outline", caption: "Verified tailors near you" },
    { icon: "checkmark-circle-outline", caption: "Trusted pros for every job" },
    { icon: "shield-checkmark-outline", caption: "Book and pay with confidence" },
  ];

  const updateSlide = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setSlide(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.welcomeContent} showsVerticalScrollIndicator={false}>
        <Image accessibilityLabel="Nweta" resizeMode="contain" source={logo} style={styles.welcomeLogo} />
        <ScrollView
          horizontal
          decelerationRate="fast"
          onMomentumScrollEnd={updateSlide}
          pagingEnabled
          ref={scrollRef}
          showsHorizontalScrollIndicator={false}
          style={{ width }}
        >
          {slides.map((item, index) => (
            <View key={item.caption} style={{ width }}>
              <View style={styles.carouselCard}>
                <View style={styles.carouselIconCircle}>
                  <Ionicons color={colors.forestGreen} name={item.icon} size={48} />
                </View>
                <Text style={styles.carouselCaption}>{item.caption}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <Text style={styles.welcomeTitle}>Find trusted pros for any job</Text>
        <Text style={styles.welcomeDescription}>
          Tailors, plumbers, caterers, cleaners. Compare portfolios and real reviews.
        </Text>
        <View accessibilityLabel={`Slide ${slide + 1} of ${slides.length}`} style={styles.pagination}>
          {slides.map((item, index) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Go to slide ${index + 1}`}
              key={item.caption}
              onPress={() => {
                setSlide(index);
                scrollRef.current?.scrollTo({ x: width * index, animated: true });
              }}
              style={[styles.dot, slide === index && styles.activeDot]}
            />
          ))}
        </View>
        <PrimaryButton label="Get started" onPress={onGetStarted} style={{ width: width - 50 }} />
        <TextButton label="I already have an account" onPress={onLogin} style={styles.welcomeLogin} />
      </ScrollView>
    </SafeAreaView>
  );
}

export function PhoneLoginScreen({
  phone,
  onPhoneChange,
  onContinue,
  onGoogle,
  onEmailLogin,
  onBack,
}: {
  phone: string;
  onPhoneChange: (value: string) => void;
  onContinue: () => void;
  onGoogle: () => void;
  onEmailLogin: () => void;
  onBack: () => void;
}) {
  return (
    <AuthFrame onBack={onBack}>
      <Text style={styles.screenTitle}>Welcome to NWETA</Text>
      <Text style={styles.subtitle}>Enter your phone number. We will send a 6-digit code.</Text>
      <InputField
        autoComplete="tel"
        icon="call-outline"
        keyboardType="phone-pad"
        label="Phone number"
        onChangeText={onPhoneChange}
        placeholder="+234 801 234 5678"
        value={phone}
      />
      <PrimaryButton label="Continue" onPress={onContinue} style={styles.formButton} />
      <Text style={styles.orText}>or</Text>
      <SecondaryButton label="Continue with Google" onPress={onGoogle} />
      <TextButton label="Use email instead" onPress={onEmailLogin} style={styles.formLink} />
    </AuthFrame>
  );
}

export function OtpScreen({
  phone,
  value,
  onChange,
  onVerify,
  onResend,
  onWhatsApp,
  onBack,
  purpose,
}: {
  phone: string;
  value: string[];
  onChange: (value: string[]) => void;
  onVerify: () => void;
  onResend: () => void;
  onWhatsApp: () => void;
  onBack: () => void;
  purpose: "signup" | "reset";
}) {
  const refs = useRef<Array<ComponentRef<typeof TextInput> | null>>([]);
  const [seconds, setSeconds] = useState(42);

  useEffect(() => {
    if (seconds === 0) return undefined;
    const timer = setTimeout(() => setSeconds((current) => Math.max(0, current - 1)), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const setDigit = (index: number, rawValue: string) => {
    const digits = rawValue.replace(/\D/g, "");
    const next = [...value];

    if (digits.length > 1) {
      digits.slice(0, 6 - index).split("").forEach((digit, offset) => {
        next[index + offset] = digit;
      });
      onChange(next);
      refs.current[Math.min(index + digits.length, 5)]?.focus();
      return;
    }

    next[index] = digits;
    onChange(next);
    if (digits && index < 5) refs.current[index + 1]?.focus();
  };

  const countdown = seconds > 0
    ? `Resend code in 0:${String(seconds).padStart(2, "0")}`
    : "Resend code";

  return (
    <AuthFrame onBack={onBack}>
      <Text style={styles.screenTitle}>Verify your number</Text>
      <Text style={styles.subtitle}>Enter the code sent to {phone || "+234 801 234 5678"}</Text>
      <View style={styles.otpRow}>
        {Array.from({ length: 6 }, (_, index) => (
          <TextInput
            accessibilityLabel={`Verification code digit ${index + 1}`}
            autoComplete="one-time-code"
            key={index}
            keyboardType="number-pad"
            maxLength={6}
            onChangeText={(text) => setDigit(index, text)}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === "Backspace" && !value[index] && index > 0) {
                refs.current[index - 1]?.focus();
              }
            }}
            ref={(input) => { refs.current[index] = input; }}
            selectionColor={colors.forestGreen}
            style={[styles.otpCell, value[index] ? styles.otpCellFilled : null]}
            value={value[index]}
          />
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={seconds > 0}
        onPress={() => {
          setSeconds(42);
          onChange(["", "", "", "", "", ""]);
          onResend();
        }}
        style={styles.resendButton}
      >
        <Text style={[styles.resendText, seconds === 0 && styles.resendActive]}>{countdown}</Text>
      </Pressable>
      <PrimaryButton label="Verify" onPress={onVerify} style={styles.formButton} />
      <TextButton label="Send via WhatsApp instead" onPress={onWhatsApp} style={styles.formLink} />
    </AuthFrame>
  );
}

export function CreateAccountScreen({
  fullName,
  email,
  password,
  agreed,
  onFullNameChange,
  onEmailChange,
  onPasswordChange,
  onAgreedChange,
  onCreate,
  onGoogle,
  onBack,
}: {
  fullName: string;
  email: string;
  password: string;
  agreed: boolean;
  onFullNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onAgreedChange: (value: boolean) => void;
  onCreate: () => void;
  onGoogle: () => void;
  onBack: () => void;
}) {
  return (
    <AuthFrame onBack={onBack}>
      <Text style={styles.screenTitle}>Create your account</Text>
      <InputField
        autoComplete="name"
        icon="person-outline"
        label="Full name"
        onChangeText={onFullNameChange}
        placeholder="Adaeze Okafor"
        value={fullName}
      />
      <InputField
        autoCapitalize="none"
        autoComplete="email"
        icon="mail-outline"
        keyboardType="email-address"
        label="Email (optional)"
        onChangeText={onEmailChange}
        placeholder="adaeze@email.com"
        value={email}
      />
      <InputField
        autoComplete="new-password"
        icon="lock-closed-outline"
        label="Password"
        onChangeText={onPasswordChange}
        placeholder="At least 8 characters"
        secure
        value={password}
      />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agreed }}
        onPress={() => onAgreedChange(!agreed)}
        style={styles.termsRow}
      >
        <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
          {agreed && <Ionicons color="#FFFFFF" name="checkmark" size={17} />}
        </View>
        <Text style={styles.termsText}>I agree to the Terms and Privacy Policy</Text>
      </Pressable>
      <PrimaryButton label="Create account" onPress={onCreate} style={styles.formButton} />
      <SecondaryButton label="Continue with Google" onPress={onGoogle} style={styles.googleAfterCreate} />
    </AuthFrame>
  );
}

export function EmailLoginScreen({
  email,
  password,
  error,
  onEmailChange,
  onPasswordChange,
  onLogin,
  onForgotPassword,
  onCreateAccount,
  onBack,
}: {
  email: string;
  password: string;
  error?: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onLogin: () => void;
  onForgotPassword: () => void;
  onCreateAccount: () => void;
  onBack: () => void;
}) {
  return (
    <AuthFrame onBack={onBack}>
      <Text style={styles.screenTitle}>Welcome back</Text>
      <InputField
        autoCapitalize="none"
        autoComplete="email"
        icon="mail-outline"
        keyboardType="email-address"
        label="Email or phone"
        onChangeText={onEmailChange}
        placeholder="adaeze@email.com"
        value={email}
      />
      <InputField
        autoComplete="current-password"
        error={error}
        icon="lock-closed-outline"
        label="Password"
        onChangeText={onPasswordChange}
        placeholder="Password"
        secure
        value={password}
      />
      <TextButton label="Forgot password?" onPress={onForgotPassword} style={styles.forgotLink} />
      <PrimaryButton label="Log in" onPress={onLogin} style={styles.formButton} />
      <TextButton label="New here? Create account" onPress={onCreateAccount} style={styles.formLink} />
    </AuthFrame>
  );
}

export function ForgotPasswordScreen({
  contact,
  onContactChange,
  onSendCode,
  onBack,
}: {
  contact: string;
  onContactChange: (value: string) => void;
  onSendCode: () => void;
  onBack: () => void;
}) {
  return (
    <AuthFrame onBack={onBack}>
      <Text style={styles.screenTitle}>Reset password</Text>
      <Text style={styles.subtitle}>We will send a reset code to your phone or email.</Text>
      <InputField
        autoCapitalize="none"
        autoComplete="email"
        icon="mail-outline"
        keyboardType="email-address"
        label="Phone or email"
        onChangeText={onContactChange}
        placeholder="adaeze@email.com"
        value={contact}
      />
      <PrimaryButton label="Send reset code" onPress={onSendCode} style={styles.formButton} />
    </AuthFrame>
  );
}

export function NewPasswordScreen({
  password,
  confirmPassword,
  onPasswordChange,
  onConfirmPasswordChange,
  onSave,
  onBack,
}: {
  password: string;
  confirmPassword: string;
  onPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onSave: () => void;
  onBack: () => void;
}) {
  const hasLength = password.length >= 8;
  const hasNumber = /\d/.test(password);

  return (
    <AuthFrame onBack={onBack}>
      <Text style={styles.screenTitle}>Create new password</Text>
      <InputField
        autoComplete="new-password"
        icon="lock-closed-outline"
        label="New password"
        onChangeText={onPasswordChange}
        placeholder="New password"
        secure
        value={password}
      />
      <InputField
        autoComplete="new-password"
        icon="lock-closed-outline"
        label="Confirm password"
        onChangeText={onConfirmPasswordChange}
        placeholder="Confirm password"
        secure
        value={confirmPassword}
      />
      <View style={styles.passwordRules}>
        <PasswordRule valid={hasLength} label="At least 8 characters" />
        <PasswordRule valid={hasNumber} label="One number" />
      </View>
      <PrimaryButton label="Save password" onPress={onSave} style={styles.formButton} />
    </AuthFrame>
  );
}

function PasswordRule({ valid, label }: { valid: boolean; label: string }) {
  return (
    <View style={styles.passwordRule}>
      <Ionicons color={valid ? colors.success : colors.subtleText} name="checkmark" size={18} />
      <Text style={styles.ruleLabel}>{label}</Text>
    </View>
  );
}

export type PermissionKind = "location" | "notifications" | "biometric";

const permissionCopy: Record<PermissionKind, { icon: IconName; title: string; description: string; primary: string; secondary: string }> = {
  location: {
    icon: "location-outline",
    title: "Find pros near you",
    description: "Allow location to see nearby tailors, plumbers and more, and to pin your service address.",
    primary: "Allow location",
    secondary: "Enter area manually",
  },
  notifications: {
    icon: "notifications-outline",
    title: "Never miss an update",
    description: "Get alerts for quotes, bookings and messages by push, SMS or WhatsApp.",
    primary: "Turn on notifications",
    secondary: "Not now",
  },
  biometric: {
    icon: "finger-print-outline",
    title: "Unlock with fingerprint",
    description: "Skip the OTP next time. Your payments stay protected.",
    primary: "Enable fingerprint",
    secondary: "Maybe later",
  },
};

export function PermissionScreen({
  kind,
  error,
  loading,
  onPrimary,
  onSecondary,
}: {
  kind: PermissionKind;
  error?: string;
  loading?: boolean;
  onPrimary: () => void;
  onSecondary: () => void;
}) {
  const copy = permissionCopy[kind];
  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.page}>
      <View style={styles.permissionContent}>
        <View style={styles.permissionIconCircle}>
          <Ionicons color={colors.forestGreen} name={copy.icon} size={44} />
        </View>
        <Text style={styles.permissionTitle}>{copy.title}</Text>
        <Text style={styles.permissionDescription}>{copy.description}</Text>
        {error ? <Text accessibilityRole="alert" style={styles.permissionError}>{error}</Text> : null}
        <PrimaryButton
          disabled={loading}
          label={loading ? "Please wait…" : copy.primary}
          onPress={onPrimary}
          style={styles.permissionPrimary}
        />
        <TextButton label={copy.secondary} onPress={onSecondary} style={styles.permissionSecondary} />
      </View>
    </SafeAreaView>
  );
}

export function AddressScreen({
  query,
  selectedAddress,
  loading,
  error,
  onQueryChange,
  onSelectAddress,
  onCurrentLocation,
  onConfirm,
}: {
  query: string;
  selectedAddress: string;
  loading?: boolean;
  error?: string;
  onQueryChange: (value: string) => void;
  onSelectAddress: (address: string) => void;
  onCurrentLocation: () => void;
  onConfirm: () => void;
}) {
  const searchResult = query.trim();

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.addressPage}>
      <View accessibilityLabel="Map preview" style={styles.mapPreview}>
        <View style={styles.mapGrid}>
          <View style={[styles.mapTile, styles.mapTileTall]} />
          <View style={[styles.mapTile, styles.mapTileWide]} />
          <View style={[styles.mapTile, styles.mapTileTall]} />
          <View style={[styles.mapTile, styles.mapTileShort]} />
          <View style={[styles.mapTile, styles.mapTileCenter]} />
          <View style={[styles.mapTile, styles.mapTileShort]} />
          <View style={[styles.mapTile, styles.mapTileBottom]} />
          <View style={[styles.mapTile, styles.mapTileBottom]} />
          <View style={[styles.mapTile, styles.mapTileBottom]} />
        </View>
        <View pointerEvents="none" style={styles.mapPin}>
          <Ionicons color={colors.forestGreen} name="location" size={30} />
        </View>
      </View>

      <View style={styles.addressSheet}>
        <Text style={styles.addressTitle}>Where do you need help?</Text>
        <View style={styles.addressSearch}>
          <Ionicons color={colors.subtleText} name="search" size={20} />
          <TextInput
            accessibilityLabel="Search street or area"
            autoCapitalize="words"
            onChangeText={onQueryChange}
            placeholder="Search street or area"
            placeholderTextColor={colors.subtleText}
            returnKeyType="search"
            style={styles.addressSearchInput}
            value={query}
          />
          {query.length > 0 && (
            <Pressable
              accessibilityLabel="Clear address search"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => onQueryChange("")}
            >
              <Ionicons color={colors.subtleText} name="close-circle" size={19} />
            </Pressable>
          )}
        </View>

        {searchResult ? (
          <AddressRow
            icon="search"
            label={`Use "${searchResult}"`}
            onPress={() => onSelectAddress(searchResult)}
            selected={selectedAddress === searchResult}
          />
        ) : null}
        <AddressRow
          icon="location-outline"
          label={loading ? "Finding your location…" : "Use my current location"}
          onPress={onCurrentLocation}
          selected={!searchResult && selectedAddress !== "12 Allen Ave, Ikeja"}
          subtitle="Ikeja, Lagos"
        />
        {!searchResult && (
          <AddressRow
            icon="time-outline"
            label="Recent: 12 Allen Ave, Ikeja"
            onPress={() => onSelectAddress("12 Allen Ave, Ikeja")}
            selected={selectedAddress === "12 Allen Ave, Ikeja"}
          />
        )}
        {error ? <Text accessibilityRole="alert" style={styles.addressError}>{error}</Text> : null}
        <PrimaryButton
          disabled={!selectedAddress || loading}
          label="Confirm location"
          onPress={onConfirm}
          style={styles.addressConfirm}
        />
      </View>
    </SafeAreaView>
  );
}

function AddressRow({
  icon,
  label,
  subtitle,
  selected,
  onPress,
}: {
  icon: IconName;
  label: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.addressRow}
    >
      <View style={[styles.addressRowIcon, selected && styles.addressRowIconSelected]}>
        <Ionicons color={selected ? colors.forestGreen : colors.bodyMuted} name={icon} size={19} />
      </View>
      <View style={styles.addressRowCopy}>
        <Text numberOfLines={1} style={styles.addressRowLabel}>{label}</Text>
        {subtitle ? <Text style={styles.addressRowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Ionicons color={colors.subtleText} name="chevron-forward" size={20} />
    </Pressable>
  );
}

export function WorkspaceScreen({
  mode,
  activeTab,
  error,
  onChangeMode,
  onChangeTab,
}: {
  mode: "customer" | "merchant";
  activeTab: string;
  error?: string;
  onChangeMode: (mode: "customer" | "merchant") => void;
  onChangeTab: (tab: string) => void;
}) {
  const tabNames = mode === "customer"
    ? ["Home", "Search", "Bookings", "Messages", "Profile"]
    : ["Today", "Requests", "Calendar", "Messages", "Wallet"];

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.workspace}>
      <View style={styles.workspaceHeader}>
        <Image accessibilityLabel="Nweta" resizeMode="contain" source={logo} style={styles.workspaceLogo} />
        <View accessibilityRole="tablist" style={styles.modeSwitcher}>
          {(["customer", "merchant"] as const).map((option) => (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === option }}
              key={option}
              onPress={() => onChangeMode(option)}
              style={[styles.modeButton, mode === option && styles.modeButtonSelected]}
            >
              <Text style={[styles.modeLabel, mode === option && styles.modeLabelSelected]}>
                {option === "customer" ? "Customer" : "Merchant"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.workspaceBody}>
        <Text style={styles.workspaceTitle}>{activeTab}</Text>
        <Text style={styles.workspaceText}>
          {mode === "customer" ? "Your marketplace starts here." : "Your merchant workspace starts here."}
        </Text>
        {error ? <Text accessibilityRole="alert" style={styles.permissionError}>{error}</Text> : null}
      </View>
      <View accessibilityRole="tablist" style={styles.tabBar}>
        {tabNames.map((tab) => (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === tab }}
            key={tab}
            onPress={() => onChangeTab(tab)}
            style={styles.tab}
          >
            <Text style={[styles.tabLabel, activeTab === tab && styles.tabLabelSelected]}>{tab}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

function AuthFrame({ children, onBack }: { children: ReactNode; onBack: () => void }) {
  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.page}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.authContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BackButton onPress={onBack} />
          <Image accessibilityLabel="Nweta" resizeMode="contain" source={logo} style={styles.authLogo} />
          <View style={styles.authForm}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityLabel="Go back" accessibilityRole="button" onPress={onPress} style={styles.backButton}>
      <Ionicons color={colors.charcoal} name="chevron-back" size={25} />
    </Pressable>
  );
}

function InputField({
  icon,
  label,
  error,
  secure,
  ...props
}: ComponentProps<typeof TextInput> & {
  icon: IconName;
  label: string;
  error?: string;
  secure?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[
        styles.inputFrame,
        focused && styles.inputFrameFocused,
        error && styles.inputFrameError,
      ]}>
        <Ionicons color={colors.subtleText} name={icon} size={20} />
        <TextInput
          {...props}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          placeholderTextColor={colors.subtleText}
          secureTextEntry={secure ? !revealed : props.secureTextEntry}
          selectionColor={colors.forestGreen}
          style={styles.textInput}
        />
        {secure && (
          <Pressable
            accessibilityLabel={revealed ? "Hide password" : "Show password"}
            accessibilityRole="button"
            onPress={() => setRevealed(!revealed)}
            hitSlop={8}
          >
            <Ionicons
              color={colors.subtleText}
              name={revealed ? "eye-off-outline" : "eye-outline"}
              size={20}
            />
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

function PrimaryButton({
  label,
  onPress,
  style,
  disabled,
}: {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.primaryButton, style, pressed && styles.buttonPressed, disabled && styles.buttonDisabled]}
    >
      <Text style={styles.primaryButtonLabel}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.secondaryButton, style, pressed && styles.buttonPressed]}
    >
      <Text style={styles.secondaryButtonLabel}>{label}</Text>
    </Pressable>
  );
}

function TextButton({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.textButton, style, pressed && styles.textPressed]}>
      <Text style={styles.textButtonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { flex: 1, backgroundColor: colors.softIvory },
  splash: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.forestGreen,
  },
  splashLogo: { width: "72%", height: 100 },
  welcomeContent: {
    flexGrow: 1,
    alignItems: "center",
    paddingTop: spacing[4],
    paddingBottom: spacing[10],
  },
  welcomeLogo: { width: 172, height: 46, alignSelf: "flex-start", marginLeft: 25, marginBottom: spacing[5] },
  carouselCard: {
    height: 300,
    marginHorizontal: 25,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    backgroundColor: colors.forestTint,
  },
  carouselIconCircle: {
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
    backgroundColor: "#FFFFFF",
  },
  carouselCaption: {
    marginTop: spacing[4],
    color: colors.forestGreen,
    fontFamily: font.medium,
    fontSize: typography.sizes.small,
  },
  welcomeTitle: {
    marginTop: spacing[5],
    marginHorizontal: 25,
    color: colors.charcoal,
    fontFamily: font.bold,
    fontSize: 24,
    lineHeight: 32,
    textAlign: "center",
  },
  welcomeDescription: {
    marginTop: spacing[3],
    marginHorizontal: 25,
    color: colors.bodyMuted,
    fontFamily: font.regular,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    marginTop: spacing[5],
    marginBottom: spacing[5],
  },
  dot: { width: 8, height: 8, borderRadius: radii.pill, backgroundColor: colors.line },
  activeDot: { width: 24, backgroundColor: colors.forestGreen },
  primaryButton: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.button,
    backgroundColor: colors.electricLime,
    paddingHorizontal: spacing[4],
  },
  primaryButtonLabel: {
    color: colors.forestGreen,
    fontFamily: font.semiBold,
    fontSize: typography.sizes.body,
  },
  secondaryButton: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.button,
    backgroundColor: "transparent",
    paddingHorizontal: spacing[4],
  },
  secondaryButtonLabel: {
    color: colors.charcoal,
    fontFamily: font.medium,
    fontSize: typography.sizes.body,
  },
  buttonPressed: { opacity: 0.78 },
  buttonDisabled: { opacity: 0.6 },
  textButton: { alignItems: "center", justifyContent: "center", minHeight: 44 },
  textButtonLabel: {
    color: colors.forestGreen,
    fontFamily: font.semiBold,
    fontSize: typography.sizes.small,
    textAlign: "center",
  },
  textPressed: { opacity: 0.65 },
  welcomeLogin: { marginTop: spacing[4], minHeight: 48 },
  authContent: {
    flexGrow: 1,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[6],
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.pill,
    backgroundColor: "#FFFFFF",
  },
  authLogo: { width: 160, height: 48, marginTop: spacing[5], marginBottom: spacing[4] },
  authForm: { gap: spacing[4] },
  screenTitle: {
    color: colors.charcoal,
    fontFamily: font.bold,
    fontSize: 24,
    lineHeight: 32,
  },
  subtitle: {
    color: colors.bodyMuted,
    fontFamily: font.regular,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
  },
  fieldGroup: { gap: spacing[2] },
  fieldLabel: {
    color: colors.bodyMuted,
    fontFamily: font.medium,
    fontSize: typography.sizes.small,
  },
  inputFrame: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.medium,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: spacing[3],
  },
  inputFrameFocused: { borderWidth: 2, borderColor: colors.forestGreen },
  inputFrameError: { borderWidth: 2, borderColor: colors.danger },
  textInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: spacing[3],
    color: colors.charcoal,
    fontFamily: font.regular,
    fontSize: typography.sizes.body,
  },
  fieldError: {
    color: colors.danger,
    fontFamily: font.regular,
    fontSize: typography.sizes.caption,
  },
  formButton: { width: "100%" },
  orText: {
    marginTop: -spacing[2],
    marginBottom: -spacing[2],
    color: colors.subtleText,
    fontFamily: font.regular,
    fontSize: typography.sizes.small,
    textAlign: "center",
  },
  formLink: { marginTop: spacing[1], minHeight: 48 },
  otpRow: { flexDirection: "row", justifyContent: "space-between", gap: spacing[2], marginHorizontal: spacing[1] },
  otpCell: {
    flex: 1,
    maxWidth: 52,
    height: 60,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.medium,
    backgroundColor: "#FFFFFF",
    color: colors.charcoal,
    fontFamily: font.bold,
    fontSize: 22,
    textAlign: "center",
  },
  otpCellFilled: { borderColor: colors.forestGreen },
  resendButton: { alignSelf: "center", minHeight: 28, justifyContent: "center" },
  resendText: { color: colors.subtleText, fontFamily: font.medium, fontSize: typography.sizes.small },
  resendActive: { color: colors.forestGreen },
  termsRow: { flexDirection: "row", alignItems: "center", gap: spacing[2], marginTop: -spacing[1] },
  checkbox: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
  },
  checkboxChecked: { borderColor: colors.forestGreen, backgroundColor: colors.forestGreen },
  termsText: { color: colors.bodyMuted, fontFamily: font.regular, fontSize: typography.sizes.caption },
  googleAfterCreate: { marginTop: -spacing[1] },
  forgotLink: { alignSelf: "flex-start", minHeight: 26, marginTop: -spacing[2] },
  passwordRules: {
    gap: spacing[2],
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.card,
    backgroundColor: "#FFFFFF",
  },
  passwordRule: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  ruleLabel: { color: colors.bodyMuted, fontFamily: font.regular, fontSize: typography.sizes.caption },
  permissionContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[5],
  },
  permissionIconCircle: {
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
    backgroundColor: colors.forestTint,
    marginBottom: spacing[5],
  },
  permissionTitle: {
    color: colors.charcoal,
    fontFamily: font.bold,
    fontSize: 24,
    lineHeight: 32,
    textAlign: "center",
  },
  permissionDescription: {
    marginTop: spacing[4],
    color: colors.bodyMuted,
    fontFamily: font.regular,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    textAlign: "center",
  },
  permissionError: {
    marginTop: spacing[3],
    color: colors.danger,
    fontFamily: font.medium,
    fontSize: typography.sizes.small,
    textAlign: "center",
  },
  permissionPrimary: { width: "100%", marginTop: spacing[5] },
  permissionSecondary: { width: "100%", marginTop: spacing[3], minHeight: 48 },
  addressPage: { flex: 1, backgroundColor: colors.softIvory },
  mapPreview: {
    height: "44%",
    position: "relative",
    paddingHorizontal: 1,
    paddingTop: 1,
    paddingBottom: spacing[2],
  },
  mapGrid: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignContent: "space-between",
    justifyContent: "space-between",
    gap: spacing[2],
  },
  mapTile: { width: "25%", backgroundColor: "#E7EEFC" },
  mapTileTall: { height: "38%" },
  mapTileWide: { width: "36%", height: "38%" },
  mapTileShort: { height: "29%" },
  mapTileCenter: { width: "36%", height: "29%" },
  mapTileBottom: { height: "28%" },
  mapPin: {
    position: "absolute",
    top: "42%",
    left: "50%",
    marginLeft: -15,
    marginTop: -15,
  },
  addressSheet: {
    flex: 1,
    marginTop: -spacing[2],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[5],
    paddingBottom: spacing[4],
    gap: spacing[3],
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "#FFFFFF",
  },
  addressTitle: {
    color: colors.charcoal,
    fontFamily: font.bold,
    fontSize: typography.sizes.h2,
    lineHeight: typography.lineHeights.h2,
  },
  addressSearch: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.medium,
    backgroundColor: "#FFFFFF",
  },
  addressSearchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: spacing[3],
    color: colors.charcoal,
    fontFamily: font.regular,
    fontSize: typography.sizes.body,
  },
  addressRow: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  addressRowIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
    backgroundColor: colors.softIvory,
  },
  addressRowIconSelected: { backgroundColor: colors.forestTint },
  addressRowCopy: { flex: 1, minWidth: 0, gap: 2 },
  addressRowLabel: {
    color: colors.charcoal,
    fontFamily: font.medium,
    fontSize: typography.sizes.small,
  },
  addressRowSubtitle: {
    color: colors.bodyMuted,
    fontFamily: font.regular,
    fontSize: typography.sizes.caption,
  },
  addressError: {
    color: colors.danger,
    fontFamily: font.medium,
    fontSize: typography.sizes.caption,
  },
  addressConfirm: { width: "100%", marginTop: spacing[1] },
  workspace: { flex: 1, backgroundColor: colors.softIvory },
  workspaceHeader: { paddingHorizontal: spacing[5], paddingTop: spacing[4], gap: spacing[4] },
  workspaceLogo: { width: 150, height: 40 },
  modeSwitcher: {
    flexDirection: "row",
    padding: spacing[1],
    borderRadius: radii.pill,
    backgroundColor: colors.forestTint,
  },
  modeButton: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 40, borderRadius: radii.pill },
  modeButtonSelected: { backgroundColor: colors.forestGreen },
  modeLabel: { color: colors.bodyMuted, fontFamily: font.medium, fontSize: typography.sizes.small },
  modeLabelSelected: { color: "#FFFFFF", fontFamily: font.semiBold },
  workspaceBody: { flex: 1, justifyContent: "center", padding: spacing[6] },
  workspaceTitle: { color: colors.charcoal, fontFamily: font.extraBold, fontSize: typography.sizes.display, lineHeight: typography.lineHeights.display },
  workspaceText: { marginTop: spacing[2], color: colors.bodyMuted, fontFamily: font.regular, fontSize: typography.sizes.body },
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: spacing[1],
    paddingVertical: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: "#FFFFFF",
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 44 },
  tabLabel: { color: colors.subtleText, fontFamily: font.medium, fontSize: 11 },
  tabLabelSelected: { color: colors.forestGreen, fontFamily: font.bold },
});
