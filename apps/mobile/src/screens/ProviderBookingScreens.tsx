import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, ReactNode } from "react";
import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors, radii, spacing } from "../../../../packages/shared/src/theme/index";

type IconName = ComponentProps<typeof Ionicons>["name"];
type Page =
  | "profile"
  | "portfolio"
  | "reviews"
  | "services"
  | "fixedService"
  | "hourlyService"
  | "cateringPackages"
  | "product"
  | "about"
  | "report"
  | "bookingDate"
  | "bookingDetails"
  | "reviewPay"
  | "payment"
  | "bankTransfer"
  | "bookingRequested"
  | "quoteBrief"
  | "quoteSent"
  | "quoteReceived"
  | "quoteDeposit"
  | "eventDetails"
  | "estimate"
  | "cart"
  | "productCheckout"
  | "orderPlaced";
type FlowStart = "profile" | "product";

const galleryTints = ["#E4ECE8", "#F0F9C9", "#FDEBEC", "#E7EEFC", "#E2F5EB", "#F0F9C9"];
const slotChoices = ["9:00 AM", "10:30 AM", "12:00 PM", "2:00 PM", "3:30 PM", "5:00 PM"];
const ratingRows = [
  { stars: 5, width: "68%" as const },
  { stars: 4, width: "5%" as const },
  { stars: 3, width: "2%" as const },
  { stars: 2, width: "2%" as const },
  { stars: 1, width: "2%" as const },
];

export function ProviderBookingScreens({
  initialPage,
  providerName,
  onClose,
}: {
  initialPage: FlowStart;
  providerName: string;
  onClose: () => void;
}) {
  const [page, setPage] = useState<Page>(initialPage);
  const [history, setHistory] = useState<Page[]>([]);
  const [profileTab, setProfileTab] = useState<"Portfolio" | "Services" | "Reviews" | "About">("Portfolio");
  const [portfolioFilter, setPortfolioFilter] = useState("All");
  const [selectedDate, setSelectedDate] = useState("9");
  const [selectedTime, setSelectedTime] = useState("2:00 PM");
  const [bookingAddress, setBookingAddress] = useState("12 Allen Avenue, Ikeja");
  const [bookingNotes, setBookingNotes] = useState("Kitchen sink is leaking under the cabinet.");
  const [selectedPackage, setSelectedPackage] = useState("Classic Buffet");
  const [guests, setGuests] = useState(120);
  const [venue, setVenue] = useState("Eko Hotel, Victoria Island");
  const [eventNotes, setEventNotes] = useState("No pork. 10 vegetarian plates.");
  const [quoteDescription, setQuoteDescription] = useState("A knee-length Ankara dress with puff sleeves for a wedding.");
  const [quoteBudget, setQuoteBudget] = useState("₦60,000 – ₦80,000");
  const [productSize, setProductSize] = useState("M");
  const [productColor, setProductColor] = useState("#E8B94F");
  const [selectedPayment, setSelectedPayment] = useState("Card");
  const [paymentContext, setPaymentContext] = useState<"booking" | "quote" | "product">("booking");
  const [reportReason, setReportReason] = useState("Asked to pay outside the app");
  const [reportDetails, setReportDetails] = useState("");

  const navigate = (next: Page) => {
    setHistory((previous) => [...previous, page]);
    setPage(next);
  };

  const goBack = () => {
    if (history.length === 0) {
      onClose();
      return;
    }
    const previous = history[history.length - 1];
    setHistory((items) => items.slice(0, -1));
    setPage(previous);
  };

  const beginPayment = (context: "booking" | "quote" | "product") => {
    setPaymentContext(context);
    setSelectedPayment("Card");
    navigate("payment");
  };

  const paymentAmount = paymentContext === "quote"
    ? "₦36,750"
    : paymentContext === "product"
      ? "₦38,500"
      : "₦5,250";

  const renderPage = () => {
    switch (page) {
      case "profile":
        return (
          <ProviderProfile
            providerName={providerName}
            tab={profileTab}
            onBack={goBack}
            onTab={(nextTab) => {
              setProfileTab(nextTab);
              if (nextTab === "Portfolio") navigate("portfolio");
              else if (nextTab === "Services") navigate("services");
              else if (nextTab === "Reviews") navigate("reviews");
              else navigate("about");
            }}
            onPortfolio={() => navigate("portfolio")}
            onQuote={() => navigate("quoteBrief")}
            onBook={() => navigate("services")}
            onChat={() => Alert.alert("Chat unavailable", "Messaging will be connected in a later phase.")}
          />
        );
      case "portfolio":
        return (
          <PortfolioScreen
            filter={portfolioFilter}
            onFilter={setPortfolioFilter}
            onOpenImage={() => Alert.alert("Portfolio image", "Portfolio photos will load from the provider profile.")}
            onShare={() => Alert.alert("Share portfolio", "Sharing will be available when provider profiles are published.")}
            onBack={goBack}
          />
        );
      case "reviews":
        return <ReviewsScreen providerName={providerName} onBack={goBack} />;
      case "services":
        return (
          <ProviderServicesScreen
            providerName={providerName}
            onBack={goBack}
            onFixed={() => navigate("fixedService")}
            onHourly={() => navigate("hourlyService")}
            onPackages={() => navigate("cateringPackages")}
            onProduct={() => navigate("product")}
            onQuote={() => navigate("quoteBrief")}
          />
        );
      case "fixedService":
        return (
          <ServiceDetailScreen
            kind="fixed"
            onBack={goBack}
            onBook={() => navigate("bookingDate")}
          />
        );
      case "hourlyService":
        return (
          <ServiceDetailScreen
            kind="hourly"
            onBack={goBack}
            onBook={() => navigate("bookingDate")}
          />
        );
      case "cateringPackages":
        return (
          <CateringPackagesScreen
            selectedPackage={selectedPackage}
            onBack={goBack}
            onSelect={setSelectedPackage}
            onEstimate={() => navigate("eventDetails")}
          />
        );
      case "product":
        return (
          <ProductScreen
            color={productColor}
            size={productSize}
            onBack={goBack}
            onColor={setProductColor}
            onSize={setProductSize}
            onAddToCart={() => navigate("cart")}
            onBuy={() => navigate("productCheckout")}
          />
        );
      case "about":
        return <AboutScreen providerName={providerName} onBack={goBack} onReport={() => navigate("report")} />;
      case "report":
        return (
          <ReportScreen
            details={reportDetails}
            onBack={goBack}
            onDetails={setReportDetails}
            onReason={setReportReason}
            onSubmit={() => Alert.alert("Report not sent", "Reporting will be connected to the support API. No report was submitted.")}
            reason={reportReason}
          />
        );
      case "bookingDate":
        return (
          <BookingDateScreen
            date={selectedDate}
            time={selectedTime}
            onBack={goBack}
            onDate={setSelectedDate}
            onTime={setSelectedTime}
            onContinue={() => navigate("bookingDetails")}
          />
        );
      case "bookingDetails":
        return (
          <BookingDetailsScreen
            address={bookingAddress}
            notes={bookingNotes}
            onAddress={setBookingAddress}
            onBack={goBack}
            onNotes={setBookingNotes}
            onContinue={() => navigate("reviewPay")}
          />
        );
      case "reviewPay":
        return (
          <ReviewPayScreen
            address={bookingAddress}
            date={selectedDate}
            time={selectedTime}
            onBack={goBack}
            onPay={() => beginPayment("booking")}
          />
        );
      case "payment":
        return (
          <PaymentMethodScreen
            amount={paymentAmount}
            onBack={goBack}
            onBankTransfer={() => navigate("bankTransfer")}
            onPay={() => navigate(paymentContext === "product" ? "orderPlaced" : "bookingRequested")}
            onSelect={setSelectedPayment}
            selected={selectedPayment}
          />
        );
      case "bankTransfer":
        return (
          <BankTransferScreen
            amount={paymentAmount}
            onBack={goBack}
            onReturn={() => Alert.alert("Payment not verified", "No transfer details or payment gateway are configured. No payment has been recorded.")}
          />
        );
      case "bookingRequested":
        return (
          <BookingRequestedScreen
            kind={paymentContext}
            onBackHome={onClose}
            onViewBooking={() => Alert.alert("Booking unavailable", "Booking records will be connected to the API.")}
          />
        );
      case "quoteBrief":
        return (
          <QuoteBriefScreen
            budget={quoteBudget}
            description={quoteDescription}
            onBack={goBack}
            onBudget={setQuoteBudget}
            onDescription={setQuoteDescription}
            onSend={() => {
              if (!quoteDescription.trim()) {
                Alert.alert("Describe what you need", "Add a short brief before continuing.");
                return;
              }
              navigate("quoteSent");
            }}
          />
        );
      case "quoteSent":
        return (
          <QuoteSentScreen
            providerName={providerName}
            onBackHome={onClose}
            onChat={() => Alert.alert("Chat unavailable", "Messaging will be connected in a later phase.")}
            onPreviewQuote={() => navigate("quoteReceived")}
          />
        );
      case "quoteReceived":
        return (
          <QuoteReceivedScreen
            providerName={providerName}
            onBack={goBack}
            onChat={() => Alert.alert("Chat unavailable", "Messaging will be connected in a later phase.")}
            onDeposit={() => navigate("quoteDeposit")}
            onDecline={() => Alert.alert("Quote not declined", "Quote actions will be connected to the API.")}
          />
        );
      case "quoteDeposit":
        return <QuoteDepositScreen onBack={goBack} onPay={() => beginPayment("quote")} />;
      case "eventDetails":
        return (
          <EventDetailsScreen
            guests={guests}
            notes={eventNotes}
            packageName={selectedPackage}
            venue={venue}
            onBack={goBack}
            onGuests={setGuests}
            onNotes={setEventNotes}
            onVenue={setVenue}
            onEstimate={() => navigate("estimate")}
          />
        );
      case "estimate":
        return (
          <CateringEstimateScreen
            guests={guests}
            packageName={selectedPackage}
            onBack={goBack}
            onRequest={() => Alert.alert("Estimate not sent", "Caterer availability and date confirmation will be connected to the API.")}
          />
        );
      case "cart":
        return <CartScreen onBack={goBack} onCheckout={() => navigate("productCheckout")} />;
      case "productCheckout":
        return <ProductCheckoutScreen onBack={goBack} onPay={() => beginPayment("product")} />;
      case "orderPlaced":
        return <OrderPlacedScreen onContinue={onClose} onTrack={() => Alert.alert("Order not placed", "This is a checkout preview. No order or payment was created.")} />;
    }
  };

  return <View style={styles.flow}>{renderPage()}</View>;
}

function ProviderProfile({
  providerName,
  tab,
  onBack,
  onTab,
  onPortfolio,
  onQuote,
  onBook,
  onChat,
}: {
  providerName: string;
  tab: string;
  onBack: () => void;
  onTab: (tab: "Portfolio" | "Services" | "Reviews" | "About") => void;
  onPortfolio: () => void;
  onQuote: () => void;
  onBook: () => void;
  onChat: () => void;
}) {
  return (
    <View style={styles.flow}>
      <ScrollView contentContainerStyle={styles.profileContent}>
        <View style={styles.profileBanner}>
          <FlowBackButton onPress={onBack} />
        </View>
        <View style={styles.profileIdentity}>
          <View style={styles.providerAvatar}><Text style={styles.avatarInitials}>AC</Text></View>
          <View style={styles.identityCopy}>
            <Text style={styles.providerHeading}>{providerName}</Text>
            <Text style={styles.muted}>Tailor · Ikeja, Lagos</Text>
          </View>
          <IconButton icon="heart-outline" onPress={() => Alert.alert("Saved provider", "Use the provider heart to save them to your list.")} />
        </View>
        <View style={styles.tagRow}>
          <Tag label="ID verified" success />
          <Tag label="Business verified" success />
          <Tag label="Top Rated" />
        </View>
        <View style={styles.statsRow}>
          <StatCard value="4.9 ★" label="128 reviews" />
          <StatCard value="340" label="Jobs done" />
          <StatCard value="~12 min" label="Response" />
        </View>
        <View style={styles.profileTabs}>
          {(["Portfolio", "Services", "Reviews", "About"] as const).map((item) => (
            <Pressable key={item} onPress={() => onTab(item)} style={styles.profileTab}>
              <Text style={[styles.profileTabText, tab === item && styles.profileTabSelected]}>{item}</Text>
              {tab === item && <View style={styles.profileTabUnderline} />}
            </Pressable>
          ))}
        </View>
        <View style={styles.portfolioPreview}>
          {galleryTints.slice(0, 3).map((tint, index) => (
            <Pressable key={index} onPress={onPortfolio} style={[styles.previewTile, { backgroundColor: tint }]}>
              <Ionicons color={colors.forestGreen} name="image-outline" size={25} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={styles.profileActions}>
        <IconButton icon="chatbubble-outline" onPress={onChat} />
        <SecondaryButton label="Request quote" onPress={onQuote} />
        <PrimaryButton label="Book now" onPress={onBook} />
      </View>
    </View>
  );
}

function PortfolioScreen({
  filter,
  onFilter,
  onOpenImage,
  onShare,
  onBack,
}: {
  filter: string;
  onFilter: (filter: string) => void;
  onOpenImage: () => void;
  onShare: () => void;
  onBack: () => void;
}) {
  const images = filter === "All"
    ? galleryTints
    : filter === "Dresses"
      ? galleryTints.slice(0, 3)
      : galleryTints.slice(2);
  return (
    <FlowPage title="Portfolio" onBack={onBack} trailing={<IconButton icon="share-outline" onPress={onShare} />}>
      <View style={styles.filterChips}>
        {["All", "Dresses", "Native", "Before/After"].map((item) => (
          <Chip key={item} label={item} selected={filter === item} onPress={() => onFilter(item)} />
        ))}
      </View>
      <View style={styles.galleryGrid}>
        {images.map((tint, index) => (
          <Pressable key={`${tint}-${index}`} onPress={onOpenImage} style={[styles.galleryTile, { backgroundColor: tint }]}>
            <Ionicons color={colors.forestGreen} name="image-outline" size={26} />
          </Pressable>
        ))}
      </View>
    </FlowPage>
  );
}

function ReviewsScreen({ providerName, onBack }: { providerName: string; onBack: () => void }) {
  return (
    <FlowPage title="Reviews" onBack={onBack}>
      <View style={styles.ratingSummary}>
        <View style={styles.ratingOverall}>
          <Text style={styles.ratingNumber}>4.9</Text>
          <Text style={styles.muted}>128 reviews</Text>
        </View>
        <View style={styles.ratingBars}>
          {ratingRows.map((row) => (
            <View key={row.stars} style={styles.ratingBarRow}>
              <Text style={styles.ratingStarCount}>{row.stars}</Text>
              <View style={styles.ratingTrack}><View style={[styles.ratingFill, { width: row.width }]} /></View>
            </View>
          ))}
        </View>
      </View>
      <ReviewCard initials="C" name="Chioma N." date="2 weeks ago" body="Made my aso-ebi perfectly and delivered on time. Communication was excellent." reply={`Thank you Chioma! It was a pleasure. — ${providerName}`} />
      <ReviewCard initials="T" name="Tolu A." date="1 month ago" body="Great finishing. Slight delay but kept me updated with progress photos." />
    </FlowPage>
  );
}

function ProviderServicesScreen({
  providerName,
  onBack,
  onFixed,
  onHourly,
  onPackages,
  onProduct,
  onQuote,
}: {
  providerName: string;
  onBack: () => void;
  onFixed: () => void;
  onHourly: () => void;
  onPackages: () => void;
  onProduct: () => void;
  onQuote: () => void;
}) {
  return (
    <FlowPage title={providerName} onBack={onBack}>
      <View style={styles.profileTabs}>
        {["Portfolio", "Services", "Reviews", "About"].map((item) => (
          <View key={item} style={styles.profileTab}>
            <Text style={[styles.profileTabText, item === "Services" && styles.profileTabSelected]}>{item}</Text>
            {item === "Services" && <View style={styles.profileTabUnderline} />}
          </View>
        ))}
      </View>
      <ServiceRow icon="cut-outline" tint="#E4ECE8" title="Custom dress" description="Made to your measurements" price="Quote based" badge="Request a quote" onPress={onQuote} />
      <ServiceRow icon="cut-outline" tint="#F0F9C9" title="Alterations" description="Hemming, resizing, repairs" price="From ₦3,000" badge="Book now" onPress={onFixed} />
      <ServiceRow icon="cut-outline" tint="#E7EEFC" title="Native wear (agbada)" description="Men’s 3-piece set" price="Quote based" badge="Request a quote" onPress={onQuote} />
      <Text style={styles.sectionHeading}>Ready-made</Text>
      <ServiceRow icon="cube-outline" tint="#E2F5EB" title="Ankara co-ord set" description="In stock · sizes S–XL" price="₦35,000" badge="Buy now" onPress={onProduct} />
      <ServiceRow icon="construct-outline" tint="#E7EEFC" title="Leak repair & call-out" description="Call-out fee plus hourly rate" price="₦5,000 call-out" badge="Book a slot" onPress={onHourly} />
      <ServiceRow icon="restaurant-outline" tint="#F0F9C9" title="Catering packages" description="Choose buffet and event size" price="From ₦6,500 / head" badge="See packages" onPress={onPackages} />
    </FlowPage>
  );
}

function ServiceDetailScreen({ kind, onBack, onBook }: { kind: "fixed" | "hourly"; onBack: () => void; onBook: () => void }) {
  if (kind === "hourly") {
    return (
      <FlowPage title="" onBack={onBack} footer={<PrimaryButton label="Book a slot" onPress={onBook} />}>
        <View style={[styles.serviceHero, { backgroundColor: "#E4ECE8" }]}><Ionicons color={colors.forestGreen} name="build-outline" size={34} /></View>
        <Text style={styles.detailTitle}>Leak repair & call-out</Text>
        <View style={styles.priceTable}>
          <PriceRow label="Call-out fee (pay now)" value="₦5,000" />
          <PriceRow label="Hourly rate after 1st hour" value="₦4,000 / hr" />
          <PriceRow label="Parts & extras" value="Priced on site" />
        </View>
        <Notice icon="information-circle-outline" tint="#E7EEFC" text="Extra work is added in the app. You approve each price before work continues." />
        <Text style={styles.sectionHeading}>Next open slot</Text>
        <View style={styles.slotGrid}>
          {["Today 2:00 PM", "Today 4:30 PM", "Tomorrow 9:00 AM"].map((slot, index) => <Chip key={slot} label={slot} selected={index === 0} onPress={() => undefined} />)}
        </View>
      </FlowPage>
    );
  }
  return (
    <FlowPage title="" onBack={onBack} footer={<PrimaryButton label="Book now · ₦17,000" onPress={onBook} />}>
      <View style={[styles.serviceHero, { backgroundColor: colors.forestTint }]}><Ionicons color={colors.forestGreen} name="sparkles-outline" size={34} /></View>
      <Text style={styles.detailTitle}>House cleaning (per room)</Text>
      <View style={styles.servicePriceRow}><Text style={styles.priceLarge}>₦12,000</Text><Tag label="Instant booking" success /></View>
      <View style={styles.serviceMeta}><Ionicons color={colors.bodyMuted} name="time-outline" size={17} /><Text style={styles.muted}>~2 hrs per room</Text><Ionicons color={colors.bodyMuted} name="shield-checkmark-outline" size={17} /><Text style={styles.muted}>Held in escrow</Text></View>
      <Text style={styles.bodyText}>Deep clean of one room including floors, surfaces and windows. Supplies included.</Text>
      <Text style={styles.sectionHeading}>Add-ons</Text>
      <AddonRow label="Inside oven" amount="+ ₦5,000" selected />
      <AddonRow label="Fridge clean" amount="+ ₦3,500" />
      <View style={styles.policyCard}><Text style={styles.policyTitle}>Cancellation policy</Text><Text style={styles.muted}>Free up to 24 hrs before. Within 24 hrs a 30% fee applies.</Text></View>
    </FlowPage>
  );
}

function CateringPackagesScreen({
  selectedPackage,
  onBack,
  onSelect,
  onEstimate,
}: {
  selectedPackage: string;
  onBack: () => void;
  onSelect: (value: string) => void;
  onEstimate: () => void;
}) {
  const packages = [
    { title: "Classic Buffet", price: "₦6,500 / head", detail: "Jollof, fried rice, 2 proteins, salad, drinks. Min 50 guests." },
    { title: "Premium Plated", price: "₦12,000 / head", detail: "4-course plated service with waiters. Min 30 guests." },
    { title: "Small Chops", price: "₦3,000 / head", detail: "Puff-puff, spring rolls, samosa, peppered snail." },
  ];
  return (
    <FlowPage title="Choice Cuisine" onBack={onBack} trailing={<IconButton icon="heart-outline" onPress={() => undefined} />} footer={<PrimaryButton label="Get instant estimate" onPress={onEstimate} />}>
      <View style={styles.serviceHero}><Ionicons color={colors.forestGreen} name="restaurant-outline" size={34} /></View>
      {packages.map((item) => (
        <Pressable key={item.title} onPress={() => onSelect(item.title)} style={[styles.packageCard, selectedPackage === item.title && styles.packageSelected]}>
          <View style={styles.packageHeading}><Text style={styles.serviceTitle}>{item.title}</Text><Ionicons color={selectedPackage === item.title ? colors.forestGreen : colors.line} name={selectedPackage === item.title ? "radio-button-on" : "radio-button-off"} size={22} /></View>
          <Text style={styles.priceText}>{item.price}</Text>
          <Text style={styles.muted}>{item.detail}</Text>
        </Pressable>
      ))}
      <Notice icon="calendar-outline" tint={colors.limeTint} text="Dates are confirmed by the caterer. No auto-booking." />
    </FlowPage>
  );
}

function ProductScreen({
  color,
  size,
  onBack,
  onColor,
  onSize,
  onAddToCart,
  onBuy,
}: {
  color: string;
  size: string;
  onBack: () => void;
  onColor: (value: string) => void;
  onSize: (value: string) => void;
  onAddToCart: () => void;
  onBuy: () => void;
}) {
  return (
    <FlowPage
      title=""
      onBack={onBack}
      trailing={<View style={styles.headerActions}><IconButton icon="heart-outline" onPress={() => undefined} /><IconButton icon="share-outline" onPress={() => undefined} /></View>}
      footer={<View style={styles.dualActions}><SecondaryButton label="Add to cart" onPress={onAddToCart} /><PrimaryButton label="Buy now" onPress={onBuy} /></View>}
    >
      <View style={[styles.productHero, { backgroundColor: colors.forestTint }]}><Ionicons color={colors.forestGreen} name="cube-outline" size={45} /></View>
      <Text style={styles.detailTitle}>Ankara co-ord set</Text>
      <View style={styles.servicePriceRow}><Text style={styles.priceLarge}>₦35,000</Text><Tag label="In stock: 6" success /></View>
      <View style={styles.serviceMeta}><Ionicons color="#F6A623" name="star" size={16} /><Text style={styles.bodyText}>4.8 (42)</Text></View>
      <Text style={styles.sectionHeading}>Size</Text>
      <View style={styles.slotGrid}>{["S", "M", "L", "XL"].map((item) => <Chip key={item} label={item} selected={size === item} onPress={() => onSize(item)} />)}</View>
      <Text style={styles.sectionHeading}>Colour</Text>
      <View style={styles.colorChoices}>{["#E8B94F", "#2F6FED", "#D64545", "#202522"].map((item) => <Pressable key={item} accessibilityLabel={`Choose colour ${item}`} onPress={() => onColor(item)} style={[styles.colorSwatch, { backgroundColor: item }, color === item && styles.colorSelected]} />)}</View>
      <View style={styles.policyCard}><InfoRow icon="car-outline" title="Delivery in 2–4 days" subtitle="Lagos ₦2,500 · Other states ₦4,500" /><View style={styles.divider} /><InfoRow icon="shield-checkmark-outline" title="Held safely until delivery" /></View>
    </FlowPage>
  );
}

function AboutScreen({ providerName, onBack, onReport }: { providerName: string; onBack: () => void; onReport: () => void }) {
  return (
    <FlowPage title="About" onBack={onBack}>
      <Text style={styles.bodyText}>{providerName} creates bespoke dresses, native wear and alterations. 8 years of experience.</Text>
      <Text style={styles.sectionHeading}>Service area</Text>
      <MapPreview />
      <Text style={styles.sectionHeading}>Opening hours</Text>
      <View style={styles.policyCard}>
        <PriceRow label="Mon–Fri" value="9:00 – 18:00" />
        <PriceRow label="Saturday" value="10:00 – 16:00" />
        <PriceRow label="Sunday" value="Closed" />
      </View>
      <Text style={styles.sectionHeading}>Verification</Text>
      <View style={styles.policyCard}>
        <VerificationRow icon="call-outline" label="Phone verified" />
        <VerificationRow icon="card-outline" label="ID verified" />
        <VerificationRow icon="business-outline" label="Business verified" />
      </View>
      <Text style={styles.memberSince}>Member since March 2023</Text>
      <Pressable onPress={onReport}><Text style={styles.reportLink}>Report this provider</Text></Pressable>
    </FlowPage>
  );
}

function ReportScreen({
  details,
  onBack,
  onDetails,
  onReason,
  onSubmit,
  reason,
}: {
  details: string;
  onBack: () => void;
  onDetails: (value: string) => void;
  onReason: (value: string) => void;
  onSubmit: () => void;
  reason: string;
}) {
  const reasons = ["Fake profile or photos", "Asked to pay outside the app", "Rude or unsafe behaviour", "Misleading price or service", "Other"];
  return (
    <FlowPage title="Report provider" onBack={onBack} footer={<DestructiveButton label="Submit report" onPress={onSubmit} />}>
      <Text style={styles.sectionHeading}>What is the issue?</Text>
      {reasons.map((item) => (
        <Pressable key={item} onPress={() => onReason(item)} style={styles.radioRow}>
          <Ionicons color={reason === item ? colors.forestGreen : colors.line} name={reason === item ? "radio-button-on" : "radio-button-off"} size={21} />
          <Text style={styles.bodyText}>{item}</Text>
        </Pressable>
      ))}
      <Text style={styles.fieldLabel}>Details (optional)</Text>
      <TextInput multiline onChangeText={onDetails} placeholder="Tell us what happened" placeholderTextColor={colors.subtleText} style={styles.multilineField} textAlignVertical="top" value={details} />
    </FlowPage>
  );
}

function BookingDateScreen({
  date,
  time,
  onBack,
  onDate,
  onTime,
  onContinue,
}: {
  date: string;
  time: string;
  onBack: () => void;
  onDate: (value: string) => void;
  onTime: (value: string) => void;
  onContinue: () => void;
}) {
  const dates = ["7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31"];
  return (
    <FlowPage title="Book appointment" onBack={onBack} footer={<PrimaryButton label="Continue" onPress={onContinue} />}>
      <ProgressSteps active={1} />
      <ProviderMiniCard name="FixIt Plumbing" description="Leak repair · ₦5,000 call-out" initials="FI" />
      <Text style={styles.sectionHeading}>Pick a date</Text>
      <View style={styles.calendarCard}>
        <View style={styles.calendarHeading}><Text style={styles.serviceTitle}>December 2026</Text><View style={styles.headerActions}><Ionicons color={colors.bodyMuted} name="chevron-back" size={18} /><Ionicons color={colors.bodyMuted} name="chevron-forward" size={18} /></View></View>
        <View style={styles.calendarGrid}>
          {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <Text key={`${day}-${index}`} style={styles.weekday}>{day}</Text>)}
          <View style={styles.calendarOffset} />
          {dates.map((item) => (
            <Pressable key={item} onPress={() => onDate(item)} style={[styles.calendarDay, date === item && styles.calendarDaySelected]}>
              <Text style={[styles.calendarDayText, date === item && styles.calendarDayTextSelected]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Text style={styles.sectionHeading}>Available times</Text>
      <View style={styles.slotGrid}>
        {slotChoices.map((slot) => <Chip key={slot} label={slot} selected={time === slot} onPress={() => onTime(slot)} />)}
      </View>
    </FlowPage>
  );
}

function BookingDetailsScreen({
  address,
  notes,
  onAddress,
  onBack,
  onNotes,
  onContinue,
}: {
  address: string;
  notes: string;
  onAddress: (value: string) => void;
  onBack: () => void;
  onNotes: (value: string) => void;
  onContinue: () => void;
}) {
  return (
    <FlowPage title="Book appointment" onBack={onBack} footer={<PrimaryButton label="Continue" onPress={onContinue} />}>
      <ProgressSteps active={2} />
      <Text style={styles.sectionHeading}>Where is the job?</Text>
      <MapPreview />
      <Text style={styles.fieldLabel}>Address</Text>
      <TextInput onChangeText={onAddress} style={styles.singleField} value={address} />
      <Text style={styles.fieldLabel}>Describe the fault</Text>
      <TextInput multiline onChangeText={onNotes} style={styles.multilineField} textAlignVertical="top" value={notes} />
      <View style={styles.uploadRow}>
        <Pressable onPress={() => Alert.alert("Photo upload unavailable", "Photo uploads will be connected through signed storage URLs.")} style={styles.uploadTile}><Ionicons color={colors.forestGreen} name="camera-outline" size={24} /></Pressable>
        <Pressable onPress={() => Alert.alert("Photo upload unavailable", "Photo uploads will be connected through signed storage URLs.")} style={styles.addPhoto}><Ionicons color={colors.subtleText} name="add" size={26} /></Pressable>
      </View>
    </FlowPage>
  );
}

function ReviewPayScreen({
  address,
  date,
  time,
  onBack,
  onPay,
}: {
  address: string;
  date: string;
  time: string;
  onBack: () => void;
  onPay: () => void;
}) {
  return (
    <FlowPage title="Review & pay" onBack={onBack} footer={<PrimaryButton label="Continue to payment" onPress={onPay} />}>
      <ProgressSteps active={3} />
      <ProviderMiniCard name="FixIt Plumbing" description="Plumber · 4.8 ★" initials="FI" />
      <View style={styles.summaryCard}>
        <PriceRow label="Service" value="Leak repair & call-out" />
        <PriceRow label="Date" value={`${date} Dec · ${time}`} />
        <PriceRow label="Address" value={address} />
        <View style={styles.divider} />
        <PriceRow label="Call-out fee" value="₦5,000" />
        <PriceRow label="Service fee" value="₦250" />
        <View style={styles.divider} />
        <PriceRow label="Total today" value="₦5,250" strong />
      </View>
      <Notice icon="shield-checkmark-outline" tint="#E2F5EB" text="Your money is held safely and only released to the pro when the job is confirmed." />
      <Text style={styles.muted}>Free cancellation up to 24 hrs before the slot.</Text>
    </FlowPage>
  );
}

function PaymentMethodScreen({
  amount,
  onBack,
  onBankTransfer,
  onPay,
  onSelect,
  selected,
}: {
  amount: string;
  onBack: () => void;
  onBankTransfer: () => void;
  onPay: () => void;
  onSelect: (value: string) => void;
  selected: string;
}) {
  const methods = [
    { name: "Card", detail: "Debit or credit card · secured checkout", icon: "card-outline" as IconName },
    { name: "Bank transfer", detail: "Pay from any bank app", icon: "business-outline" as IconName },
    { name: "USSD", detail: "Dial a code from your phone", icon: "call-outline" as IconName },
    { name: "NWETA credit", detail: "Wallet balance unavailable in demo", icon: "wallet-outline" as IconName },
  ];
  return (
    <FlowPage title={`Pay ${amount}`} onBack={onBack} footer={<PrimaryButton label={`Continue · ${amount}`} onPress={selected === "Bank transfer" ? onBankTransfer : onPay} />}>
      <Notice icon="information-circle-outline" tint="#E7EEFC" text="Demo only. Secure payment setup is not connected; no payment will be initiated." />
      {methods.map((method) => (
        <Pressable key={method.name} onPress={() => onSelect(method.name)} style={[styles.methodCard, selected === method.name && styles.methodSelected]}>
          <View style={styles.methodIcon}><Ionicons color={colors.forestGreen} name={method.icon} size={20} /></View>
          <View style={styles.methodCopy}><Text style={styles.serviceTitle}>{method.name}</Text><Text style={styles.muted}>{method.detail}</Text></View>
          <Ionicons color={selected === method.name ? colors.forestGreen : colors.line} name={selected === method.name ? "radio-button-on" : "radio-button-off"} size={21} />
        </Pressable>
      ))}
    </FlowPage>
  );
}

function BankTransferScreen({ amount, onBack, onReturn }: { amount: string; onBack: () => void; onReturn: () => void }) {
  return (
    <FlowPage title="Bank transfer" onBack={onBack}>
      <Text style={styles.detailTitle}>Transfer exactly {amount}</Text>
      <View style={styles.summaryCard}>
        <PriceRow label="Bank" value="Details shown after payment setup" />
        <PriceRow label="Account number" value="Not available in demo" />
        <PriceRow label="Account name" value="Secure gateway transfer" />
        <PriceRow label="Amount" value={amount} strong />
      </View>
      <Notice icon="time-outline" tint={colors.limeTint} text="Transfer instructions and automatic confirmation will appear after a secure payment provider is connected." />
      <PrimaryButton label="I have paid" onPress={onReturn} />
      <SecondaryButton label="Back to payment methods" onPress={onBack} />
    </FlowPage>
  );
}

function BookingRequestedScreen({
  kind,
  onBackHome,
  onViewBooking,
}: {
  kind: "booking" | "quote" | "product";
  onBackHome: () => void;
  onViewBooking: () => void;
}) {
  const isQuote = kind === "quote";
  return (
    <View style={styles.successScreen}>
      <View style={styles.successIcon}><Ionicons color="#FFFFFF" name="checkmark" size={42} /></View>
      <Text style={styles.detailTitle}>{isQuote ? "Deposit preview" : "Booking request preview"}</Text>
      <Text style={styles.bodyCentered}>No payment or {isQuote ? "quote deposit" : "booking"} was submitted. Connect the API and payment webhook to create a real request.</Text>
      <View style={styles.summaryCard}>
        <PriceRow label={isQuote ? "Quote deposit" : "Booking"} value="Preview only" />
        {!isQuote && <PriceRow label="When" value="Dec 9 · 2:00 PM" />}
        <PriceRow label="Status" value="Not submitted" />
      </View>
      <PrimaryButton label={isQuote ? "View quote" : "View booking"} onPress={onViewBooking} />
      <TextButton label="Back to home" onPress={onBackHome} />
    </View>
  );
}

function QuoteBriefScreen({
  budget,
  description,
  onBack,
  onBudget,
  onDescription,
  onSend,
}: {
  budget: string;
  description: string;
  onBack: () => void;
  onBudget: (value: string) => void;
  onDescription: (value: string) => void;
  onSend: () => void;
}) {
  return (
    <FlowPage title="Request a quote" onBack={onBack} footer={<PrimaryButton label="Send request" onPress={onSend} />}>
      <ProviderMiniCard name="Ade Couture" description="Custom dress" initials="AD" />
      <Text style={styles.fieldLabel}>Describe what you need</Text>
      <TextInput multiline onChangeText={onDescription} style={styles.multilineField} textAlignVertical="top" value={description} />
      <Text style={styles.fieldLabel}>Inspiration photos</Text>
      <View style={styles.uploadRow}>
        <PhotoPlaceholder tint="#E4ECE8" />
        <PhotoPlaceholder tint="#F0F9C9" />
        <Pressable onPress={() => Alert.alert("Photo upload unavailable", "Photo uploads will use signed storage URLs.")} style={styles.addPhoto}><Ionicons color={colors.subtleText} name="add" size={26} /></Pressable>
      </View>
      <Text style={styles.sectionHeading}>Measurements</Text>
      <View style={styles.measurementRow}>
        {["Bust (in)", "Waist (in)", "Hip (in)"].map((item, index) => (
          <View key={item} style={styles.measurementField}>
            <Text style={styles.fieldLabel}>{item}</Text>
            <TextInput keyboardType="decimal-pad" style={styles.singleField} defaultValue={["36", "28", "40"][index]} />
          </View>
        ))}
      </View>
      <Text style={styles.fieldLabel}>Budget (₦)</Text>
      <TextInput onChangeText={onBudget} style={styles.singleField} value={budget} />
      <Text style={styles.fieldLabel}>Needed by</Text>
      <TextInput style={styles.singleField} defaultValue="20 Dec 2026" />
    </FlowPage>
  );
}

function QuoteSentScreen({
  providerName,
  onBackHome,
  onChat,
  onPreviewQuote,
}: {
  providerName: string;
  onBackHome: () => void;
  onChat: () => void;
  onPreviewQuote: () => void;
}) {
  return (
    <View style={styles.successScreen}>
      <View style={styles.softIcon}><Ionicons color={colors.forestGreen} name="paper-plane-outline" size={34} /></View>
      <Text style={styles.detailTitle}>Request preview for {providerName}</Text>
      <Text style={styles.bodyCentered}>This is a preview only. No quote request was sent.</Text>
      <PrimaryButton label="Open chat" onPress={onChat} />
      <SecondaryButton label="Preview received quote" onPress={onPreviewQuote} />
      <TextButton label="Back to home" onPress={onBackHome} />
    </View>
  );
}

function QuoteReceivedScreen({
  providerName,
  onBack,
  onChat,
  onDeposit,
  onDecline,
}: {
  providerName: string;
  onBack: () => void;
  onChat: () => void;
  onDeposit: () => void;
  onDecline: () => void;
}) {
  return (
    <FlowPage title="Quote" onBack={onBack} footer={<View style={styles.dualActions}><SecondaryButton label="Decline" onPress={onDecline} /><PrimaryButton label="Accept & pay deposit" onPress={onDeposit} /></View>}>
      <ProviderMiniCard name={providerName} description="Tailor · 4.9 ★" initials="AD" />
      <View style={styles.summaryCard}>
        <PriceRow label="Custom Ankara dress" value="₦70,000" strong />
        <Text style={styles.muted}>Includes fabric sourcing, 2 fittings, delivery.</Text>
        <View style={styles.divider} />
        <Text style={styles.policyTitle}>Payment milestones</Text>
        <Notice icon="information-circle-outline" tint="#E7EEFC" text="Sample quote for UI preview; no real offer was received." />
        <Milestone label="Deposit · 50%" detail="₦35,000 on acceptance" active />
        <Milestone label="Balance · 50%" detail="₦35,000 on delivery" />
        <View style={styles.divider} />
        <PriceRow label="Valid until" value="15 Dec 2026" />
        <PriceRow label="Ready by" value="19 Dec 2026" />
      </View>
      <Notice icon="shield-checkmark-outline" tint="#E2F5EB" text="Quote and escrow actions are previews only; no deposit will be taken." />
      <SecondaryButton label="Negotiate in chat" onPress={onChat} />
    </FlowPage>
  );
}

function QuoteDepositScreen({ onBack, onPay }: { onBack: () => void; onPay: () => void }) {
  return (
    <FlowPage title="Confirm deposit" onBack={onBack} footer={<PrimaryButton label="Continue to payment" onPress={onPay} />}>
      <View style={styles.summaryCard}>
        <PriceRow label="Quote total" value="₦70,000" />
        <PriceRow label="Deposit now (50%)" value="₦35,000" strong />
        <PriceRow label="Balance on delivery" value="₦35,000" />
        <View style={styles.divider} />
        <PriceRow label="Service fee" value="₦1,750" />
        <PriceRow label="Pay now" value="₦36,750" strong />
      </View>
      <PaymentMethodRow icon="card-outline" title="Card ending 0003" subtitle="Saved payment method · demo" selected />
      <PaymentMethodRow icon="business-outline" title="Bank transfer" subtitle="Instructions unavailable in demo" />
      <Notice icon="information-circle-outline" tint="#E7EEFC" text="No payment is initiated in this preview." />
    </FlowPage>
  );
}

function EventDetailsScreen({
  guests,
  notes,
  packageName,
  venue,
  onBack,
  onGuests,
  onNotes,
  onVenue,
  onEstimate,
}: {
  guests: number;
  notes: string;
  packageName: string;
  venue: string;
  onBack: () => void;
  onGuests: (value: number) => void;
  onNotes: (value: string) => void;
  onVenue: (value: string) => void;
  onEstimate: () => void;
}) {
  return (
    <FlowPage title="Event details" onBack={onBack} footer={<PrimaryButton label="See estimate" onPress={onEstimate} />}>
      <ProviderMiniCard name="Choice Cuisine" description={packageName} initials="CH" />
      <Text style={styles.fieldLabel}>Event date</Text>
      <TextInput style={styles.singleField} defaultValue="Sat 27 Feb 2027" />
      <View style={styles.guestRow}>
        <Text style={styles.fieldLabel}>Guests</Text>
        <IconButton icon="remove" onPress={() => onGuests(Math.max(1, guests - 10))} />
        <Text style={styles.guestCount}>{guests}</Text>
        <IconButton icon="add" onPress={() => onGuests(guests + 10)} />
      </View>
      <Text style={styles.fieldLabel}>Venue</Text>
      <TextInput onChangeText={onVenue} style={styles.singleField} value={venue} />
      <Text style={styles.fieldLabel}>Notes</Text>
      <TextInput multiline onChangeText={onNotes} style={styles.multilineField} textAlignVertical="top" value={notes} />
    </FlowPage>
  );
}

function CateringEstimateScreen({
  guests,
  packageName,
  onBack,
  onRequest,
}: {
  guests: number;
  packageName: string;
  onBack: () => void;
  onRequest: () => void;
}) {
  const pricePerGuest = packageName === "Premium Plated" ? 12000 : packageName === "Small Chops" ? 3000 : 6500;
  const packageTotal = guests * pricePerGuest;
  const estimatedTotal = packageTotal + 60000;
  return (
    <FlowPage title="Estimate" onBack={onBack} footer={<PrimaryButton label="Request date confirmation" onPress={onRequest} />}>
      <View style={styles.summaryCard}>
        <PriceRow label={`${packageName} × ${guests}`} value={`₦${packageTotal.toLocaleString()}`} />
        <PriceRow label="Service & setup" value="₦60,000" />
        <View style={styles.divider} />
        <PriceRow label="Estimated total" value={`₦${estimatedTotal.toLocaleString()}`} strong />
      </View>
      <Notice icon="calendar-outline" tint={colors.limeTint} text="The caterer must confirm the date is free, then sends a final quote. You pay a deposit to hold the date." />
      <View style={styles.policyCard}>
        <Text style={styles.policyTitle}>How it works</Text>
        <Milestone label="Caterer confirms date" detail="Usually within 24 hrs" active />
        <Milestone label="Final quote + deposit" detail="Pay to hold the date" />
        <Milestone label="Balance before event" detail="Then review" />
      </View>
    </FlowPage>
  );
}

function CartScreen({ onBack, onCheckout }: { onBack: () => void; onCheckout: () => void }) {
  return (
    <FlowPage title="Cart" onBack={onBack} footer={<PrimaryButton label="Checkout · ₦73,500" onPress={onCheckout} />}>
      <Text style={styles.phaseLabel}>Phase 2 preview · multi-merchant cart</Text>
      <Text style={styles.fieldLabel}>Ade Couture</Text>
      <CartItem title="Ankara co-ord set" detail="Size M · Gold" amount="₦35,000" />
      <Text style={styles.fieldLabel}>Kemi Bakes</Text>
      <CartItem title="Celebration cake box" detail="Chocolate · 8 inch" amount="₦36,000" />
      <Notice icon="information-circle-outline" tint="#E7EEFC" text="Multi-merchant checkout is a requested preview and is not connected to the single-merchant order API." />
    </FlowPage>
  );
}

function ProductCheckoutScreen({ onBack, onPay }: { onBack: () => void; onPay: () => void }) {
  return (
    <FlowPage title="Checkout" onBack={onBack} footer={<PrimaryButton label="Continue to secure payment" onPress={onPay} />}>
      <Text style={styles.sectionHeading}>Delivery address</Text>
      <ProviderMiniCard name="Adaeze Okafor" description="12 Allen Ave, Ikeja" initials="AD" />
      <Text style={styles.sectionHeading}>Delivery option</Text>
      <PaymentMethodRow icon="car-outline" title="Standard · 2–4 days" subtitle="₦2,500" selected />
      <PaymentMethodRow icon="cube-outline" title="Pickup from seller" subtitle="Free" />
      <View style={styles.summaryCard}>
        <PriceRow label="Ankara co-ord set × 1" value="₦35,000" />
        <PriceRow label="Delivery (Lagos)" value="₦2,500" />
        <PriceRow label="Service fee" value="₦1,000" />
        <View style={styles.divider} />
        <PriceRow label="Total" value="₦38,500" strong />
      </View>
    </FlowPage>
  );
}

function OrderPlacedScreen({ onContinue, onTrack }: { onContinue: () => void; onTrack: () => void }) {
  return (
    <View style={styles.successScreen}>
      <View style={styles.successIcon}><Ionicons color="#FFFFFF" name="cube-outline" size={36} /></View>
      <Text style={styles.detailTitle}>Order preview</Text>
      <Text style={styles.bodyCentered}>This is a checkout preview. No order was placed and no funds were taken.</Text>
      <PrimaryButton label="Track order" onPress={onTrack} />
      <TextButton label="Continue shopping" onPress={onContinue} />
    </View>
  );
}

function FlowPage({
  title,
  onBack,
  children,
  trailing,
  footer,
}: {
  title: string;
  onBack: () => void;
  children: ReactNode;
  trailing?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <View style={styles.flow}>
      <View style={styles.flowHeader}>
        <IconButton icon="chevron-back" onPress={onBack} />
        {title ? <Text numberOfLines={1} style={styles.flowHeaderTitle}>{title}</Text> : <View style={styles.flex} />}
        {trailing ?? <View style={styles.trailingPlaceholder} />}
      </View>
      <ScrollView contentContainerStyle={styles.flowContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      {footer ? <View style={styles.flowFooter}>{footer}</View> : null}
    </View>
  );
}

function FlowBackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityLabel="Back" accessibilityRole="button" onPress={onPress} style={styles.flowBack}>
      <Ionicons color={colors.charcoal} name="chevron-back" size={24} />
    </Pressable>
  );
}

function IconButton({ icon, onPress }: { icon: IconName; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.iconButton}>
      <Ionicons color={colors.forestGreen} name={icon} size={20} />
    </Pressable>
  );
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function DestructiveButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.destructiveButton, pressed && styles.pressed]}>
      <Text style={styles.destructiveButtonText}>{label}</Text>
    </Pressable>
  );
}

function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.textButton}><Text style={styles.textButtonLabel}>{label}</Text></Pressable>;
}

function Chip({ label, selected = false, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function Tag({ label, success = false }: { label: string; success?: boolean }) {
  return <View style={[styles.tag, success && styles.tagSuccess]}><Text style={[styles.tagText, success && styles.tagSuccessText]}>{label}</Text></View>;
}

function StatCard({ value, label }: { value: string; label: string }) {
  return <View style={styles.statCard}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

function ReviewCard({ initials, name, date, body, reply }: { initials: string; name: string; date: string; body: string; reply?: string }) {
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewAvatar}><Text style={styles.reviewAvatarText}>{initials}</Text></View>
        <View style={styles.flex}><Text style={styles.serviceTitle}>{name}</Text><Text style={styles.muted}>{date}</Text></View>
        <Text style={styles.reviewScore}>★ 5.0</Text>
      </View>
      <Tag label="Verified job · paid" success />
      <Text style={styles.bodyText}>{body}</Text>
      {reply ? <View style={styles.replyCard}><Text style={styles.policyTitle}>Reply from Ade Couture</Text><Text style={styles.muted}>{reply}</Text></View> : null}
    </View>
  );
}

function ServiceRow({
  icon,
  tint,
  title,
  description,
  price,
  badge,
  onPress,
}: {
  icon: IconName;
  tint: string;
  title: string;
  description: string;
  price: string;
  badge: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.serviceRow}>
      <View style={[styles.serviceIcon, { backgroundColor: tint }]}><Ionicons color={colors.forestGreen} name={icon} size={24} /></View>
      <View style={styles.flex}>
        <Text style={styles.serviceTitle}>{title}</Text>
        <Text style={styles.muted}>{description}</Text>
        <Text style={styles.priceText}>{price}</Text>
        <Tag label={badge} />
      </View>
    </Pressable>
  );
}

function PriceRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.priceRow}>
      <Text style={[styles.priceRowLabel, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.priceRowValue, strong && styles.strong]}>{value}</Text>
    </View>
  );
}

function Notice({ icon, tint, text }: { icon: IconName; tint: string; text: string }) {
  return (
    <View style={[styles.notice, { backgroundColor: tint }]}>
      <Ionicons color={colors.forestGreen} name={icon} size={19} />
      <Text style={styles.noticeText}>{text}</Text>
    </View>
  );
}

function AddonRow({ label, amount, selected = false }: { label: string; amount: string; selected?: boolean }) {
  return (
    <Pressable onPress={() => undefined} style={styles.addonRow}>
      <Ionicons color={selected ? colors.forestGreen : colors.line} name={selected ? "checkbox" : "square-outline"} size={21} />
      <Text style={styles.bodyText}>{label}</Text>
      <Text style={styles.muted}>{amount}</Text>
    </Pressable>
  );
}

function MapPreview() {
  return (
    <View style={styles.mapPreview}>
      <View style={styles.mapRow}><View style={styles.mapBlock} /><View style={[styles.mapBlock, styles.mapBlockCenter]} /><View style={styles.mapBlock} /></View>
      <View style={styles.mapRow}><View style={styles.mapBlock} /><View style={[styles.mapBlock, styles.mapBlockCenter]} /><View style={styles.mapBlock} /></View>
      <View style={styles.mapRow}><View style={styles.mapBlock} /><View style={[styles.mapBlock, styles.mapBlockCenter]} /><View style={styles.mapBlock} /></View>
      <Ionicons color={colors.forestGreen} name="location" size={25} style={styles.mapPin} />
    </View>
  );
}

function VerificationRow({ icon, label }: { icon: IconName; label: string }) {
  return <View style={styles.verificationRow}><Ionicons color={colors.forestGreen} name={icon} size={18} /><Text style={styles.bodyText}>{label}</Text><Ionicons color={colors.success} name="checkmark" size={19} /></View>;
}

function ProgressSteps({ active }: { active: number }) {
  return (
    <View style={styles.progressSteps}>
      {[1, 2, 3].map((step) => <View key={step} style={[styles.progressStep, step <= active && styles.progressStepActive]} />)}
    </View>
  );
}

function ProviderMiniCard({ name, description, initials }: { name: string; description: string; initials: string }) {
  return (
    <View style={styles.miniProvider}>
      <View style={styles.miniAvatar}><Text style={styles.miniAvatarText}>{initials}</Text></View>
      <View style={styles.flex}><Text style={styles.serviceTitle}>{name}</Text><Text style={styles.muted}>{description}</Text></View>
      <Ionicons color={colors.forestGreen} name="shield-checkmark-outline" size={18} />
    </View>
  );
}

function Milestone({ label, detail, active = false }: { label: string; detail: string; active?: boolean }) {
  return (
    <View style={styles.milestone}>
      <View style={[styles.milestoneDot, active && styles.milestoneDotActive]} />
      <View><Text style={[styles.bodyText, !active && styles.disabledText]}>{label}</Text><Text style={styles.muted}>{detail}</Text></View>
    </View>
  );
}

function PaymentMethodRow({ icon, title, subtitle, selected = false }: { icon: IconName; title: string; subtitle: string; selected?: boolean }) {
  return (
    <View style={[styles.methodCard, selected && styles.methodSelected]}>
      <View style={styles.methodIcon}><Ionicons color={colors.forestGreen} name={icon} size={20} /></View>
      <View style={styles.methodCopy}><Text style={styles.serviceTitle}>{title}</Text><Text style={styles.muted}>{subtitle}</Text></View>
      <Ionicons color={selected ? colors.forestGreen : colors.line} name={selected ? "radio-button-on" : "radio-button-off"} size={21} />
    </View>
  );
}

function PhotoPlaceholder({ tint }: { tint: string }) {
  return <View style={[styles.uploadTile, { backgroundColor: tint }]}><Ionicons color={colors.forestGreen} name="image-outline" size={24} /></View>;
}

function InfoRow({ icon, title, subtitle }: { icon: IconName; title: string; subtitle?: string }) {
  return <View style={styles.infoRow}><View style={styles.infoIcon}><Ionicons color={colors.forestGreen} name={icon} size={18} /></View><View style={styles.flex}><Text style={styles.bodyText}>{title}</Text>{subtitle ? <Text style={styles.muted}>{subtitle}</Text> : null}</View></View>;
}

function CartItem({ title, detail, amount }: { title: string; detail: string; amount: string }) {
  return (
    <View style={styles.cartItem}>
      <View style={[styles.serviceIcon, { backgroundColor: colors.limeTint }]}><Ionicons color={colors.forestGreen} name="cube-outline" size={24} /></View>
      <View style={styles.flex}><Text style={styles.serviceTitle}>{title}</Text><Text style={styles.muted}>{detail}</Text><Text style={styles.priceText}>{amount}</Text></View>
      <View style={styles.quantity}><Ionicons color={colors.forestGreen} name="add" size={17} /><Text style={styles.serviceTitle}>1</Text><Ionicons color={colors.subtleText} name="chevron-down" size={16} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  flow: { flex: 1, backgroundColor: colors.softIvory },
  flex: { flex: 1, minWidth: 0 },
  profileContent: { paddingBottom: spacing[3] },
  profileBanner: { height: 130, justifyContent: "flex-start", padding: spacing[4], backgroundColor: colors.forestTint },
  flowBack: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: radii.pill, backgroundColor: "#FFFFFF" },
  profileIdentity: { flexDirection: "row", alignItems: "center", gap: spacing[3], marginTop: -spacing[1], paddingHorizontal: spacing[4] },
  providerAvatar: { width: 72, height: 72, alignItems: "center", justifyContent: "center", borderRadius: radii.pill, backgroundColor: "#FFFFFF" },
  avatarInitials: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 17 },
  identityCopy: { flex: 1 },
  providerHeading: { color: colors.charcoal, fontFamily: "Manrope_700Bold", fontSize: 19 },
  muted: { color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 12, lineHeight: 18 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing[1], paddingHorizontal: spacing[4], marginTop: spacing[2] },
  tag: { alignSelf: "flex-start", paddingHorizontal: spacing[2], paddingVertical: 4, borderRadius: radii.pill, backgroundColor: colors.limeTint },
  tagSuccess: { backgroundColor: "#E2F5EB" },
  tagText: { color: colors.forestGreen, fontFamily: "Manrope_500Medium", fontSize: 10 },
  tagSuccessText: { color: colors.success },
  statsRow: { flexDirection: "row", gap: spacing[1], paddingHorizontal: spacing[4], marginTop: spacing[3] },
  statCard: { flex: 1, minHeight: 62, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  statValue: { color: colors.charcoal, fontFamily: "Manrope_700Bold", fontSize: 16 },
  statLabel: { color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 10 },
  profileTabs: { flexDirection: "row", gap: spacing[4], paddingHorizontal: spacing[4], marginTop: spacing[3] },
  profileTab: { minHeight: 32, alignItems: "center", justifyContent: "center" },
  profileTabText: { color: colors.subtleText, fontFamily: "Manrope_500Medium", fontSize: 12 },
  profileTabSelected: { color: colors.forestGreen },
  profileTabUnderline: { position: "absolute", bottom: 0, left: 0, right: 0, height: 2, backgroundColor: colors.forestGreen },
  portfolioPreview: { flexDirection: "row", gap: spacing[1], paddingHorizontal: spacing[4], marginTop: spacing[2] },
  previewTile: { flex: 1, height: 120, alignItems: "center", justifyContent: "center", borderRadius: radii.medium },
  profileActions: { flexDirection: "row", alignItems: "center", gap: spacing[2], padding: spacing[3], borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: "#FFFFFF" },
  iconButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, backgroundColor: "#FFFFFF" },
  primaryButton: { minHeight: 52, flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing[3], borderRadius: radii.button, backgroundColor: colors.electricLime },
  primaryButtonText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 14, textAlign: "center" },
  secondaryButton: { minHeight: 52, flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing[3], borderRadius: radii.button, backgroundColor: colors.forestTint },
  secondaryButtonText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 13, textAlign: "center" },
  destructiveButton: { minHeight: 52, alignItems: "center", justifyContent: "center", borderRadius: radii.button, backgroundColor: colors.danger },
  destructiveButtonText: { color: "#FFFFFF", fontFamily: "Manrope_600SemiBold", fontSize: 14 },
  pressed: { opacity: 0.75 },
  textButton: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  textButtonLabel: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 13 },
  flowHeader: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: spacing[3], paddingHorizontal: spacing[4] },
  flowHeaderTitle: { flex: 1, color: colors.charcoal, fontFamily: "Manrope_600SemiBold", fontSize: 17 },
  trailingPlaceholder: { width: 40 },
  headerActions: { flexDirection: "row", gap: spacing[2] },
  flowContent: { flexGrow: 1, paddingHorizontal: spacing[4], paddingTop: spacing[2], paddingBottom: spacing[5], gap: spacing[3] },
  flowFooter: { padding: spacing[3], borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: "#FFFFFF" },
  filterChips: { flexDirection: "row", flexWrap: "wrap", gap: spacing[2] },
  chip: { minHeight: 36, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, backgroundColor: "#FFFFFF" },
  chipSelected: { borderColor: colors.forestGreen, backgroundColor: colors.forestGreen },
  chipText: { color: colors.bodyMuted, fontFamily: "Manrope_500Medium", fontSize: 12 },
  chipTextSelected: { color: "#FFFFFF" },
  galleryGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: spacing[2] },
  galleryTile: { width: "48.5%", height: 150, alignItems: "center", justifyContent: "center", borderRadius: radii.medium },
  ratingSummary: { minHeight: 132, flexDirection: "row", alignItems: "center", gap: spacing[3], padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  ratingOverall: { alignItems: "center", gap: 2 },
  ratingNumber: { color: colors.charcoal, fontFamily: "Manrope_700Bold", fontSize: 30 },
  ratingBars: { flex: 1, gap: spacing[1] },
  ratingBarRow: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  ratingStarCount: { width: 12, color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 10, textAlign: "right" },
  ratingTrack: { flex: 1, height: 6, borderRadius: radii.pill, backgroundColor: colors.line },
  ratingFill: { height: 6, borderRadius: radii.pill, backgroundColor: colors.forestGreen },
  reviewCard: { gap: spacing[2], padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  reviewHeader: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  reviewAvatar: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: radii.pill, backgroundColor: colors.forestTint },
  reviewAvatarText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 12 },
  reviewScore: { color: "#E99A1E", fontFamily: "Manrope_600SemiBold", fontSize: 12 },
  bodyText: { color: colors.charcoal, fontFamily: "Manrope_400Regular", fontSize: 14, lineHeight: 21 },
  replyCard: { gap: 3, padding: spacing[3], borderRadius: radii.medium, backgroundColor: colors.softIvory },
  serviceRow: { flexDirection: "row", alignItems: "center", gap: spacing[3], padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  serviceIcon: { width: 76, height: 76, alignItems: "center", justifyContent: "center", borderRadius: radii.medium },
  serviceTitle: { color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 14 },
  priceText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 13 },
  sectionHeading: { color: colors.charcoal, fontFamily: "Manrope_600SemiBold", fontSize: 16 },
  serviceHero: { height: 170, alignItems: "center", justifyContent: "center", borderRadius: radii.card, backgroundColor: colors.forestTint },
  detailTitle: { color: colors.charcoal, fontFamily: "Manrope_700Bold", fontSize: 21, lineHeight: 28 },
  servicePriceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  priceLarge: { color: colors.forestGreen, fontFamily: "Manrope_700Bold", fontSize: 19 },
  serviceMeta: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  policyCard: { gap: spacing[2], padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  policyTitle: { color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 12 },
  addonRow: { minHeight: 30, flexDirection: "row", alignItems: "center", gap: spacing[2] },
  priceTable: { paddingHorizontal: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  priceRow: { minHeight: 30, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing[2] },
  priceRowLabel: { flex: 1, color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 12 },
  priceRowValue: { color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 12, textAlign: "right" },
  strong: { color: colors.charcoal, fontFamily: "Manrope_700Bold" },
  packageCard: { gap: spacing[2], padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  packageSelected: { borderWidth: 2, borderColor: colors.forestGreen },
  packageHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  notice: { flexDirection: "row", alignItems: "flex-start", gap: spacing[2], padding: spacing[3], borderRadius: radii.card },
  noticeText: { flex: 1, color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 12, lineHeight: 18 },
  productHero: { height: 200, alignItems: "center", justifyContent: "center", borderRadius: radii.card },
  slotGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing[2] },
  colorChoices: { flexDirection: "row", gap: spacing[3] },
  colorSwatch: { width: 32, height: 32, borderWidth: 2, borderColor: "#FFFFFF", borderRadius: radii.pill },
  colorSelected: { borderColor: colors.forestGreen },
  divider: { height: 1, backgroundColor: colors.line },
  infoRow: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  infoIcon: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: radii.pill, backgroundColor: colors.forestTint },
  mapPreview: { height: 130, justifyContent: "space-between", overflow: "hidden", borderRadius: radii.medium, backgroundColor: "#FFFFFF" },
  mapRow: { flex: 1, flexDirection: "row", gap: spacing[2], marginBottom: spacing[1] },
  mapBlock: { flex: 1, backgroundColor: "#E7EEFC" },
  mapBlockCenter: { flex: 1.4 },
  mapPin: { position: "absolute", alignSelf: "center", top: 45 },
  verificationRow: { minHeight: 28, flexDirection: "row", alignItems: "center", gap: spacing[2] },
  verificationRowText: { flex: 1 },
  memberSince: { color: colors.subtleText, fontFamily: "Manrope_400Regular", fontSize: 11 },
  reportLink: { color: colors.danger, fontFamily: "Manrope_500Medium", fontSize: 12 },
  fieldLabel: { color: colors.bodyMuted, fontFamily: "Manrope_500Medium", fontSize: 12 },
  radioRow: { minHeight: 31, flexDirection: "row", alignItems: "center", gap: spacing[2] },
  multilineField: { minHeight: 100, padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.medium, backgroundColor: "#FFFFFF", color: colors.charcoal, fontFamily: "Manrope_400Regular", fontSize: 14 },
  progressSteps: { flexDirection: "row", gap: spacing[1] },
  progressStep: { flex: 1, height: 4, borderRadius: radii.pill, backgroundColor: colors.line },
  progressStepActive: { backgroundColor: colors.forestGreen },
  miniProvider: { minHeight: 66, flexDirection: "row", alignItems: "center", gap: spacing[2], padding: spacing[2], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  miniAvatar: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: radii.pill, backgroundColor: colors.forestTint },
  miniAvatarText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 12 },
  calendarCard: { padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  calendarHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing[2] },
  calendarGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  weekday: { width: "14.28%", paddingVertical: spacing[1], color: colors.subtleText, fontFamily: "Manrope_400Regular", fontSize: 10, textAlign: "center" },
  calendarOffset: { width: "14.28%", height: 35 },
  calendarDay: { width: "14.28%", height: 35, alignItems: "center", justifyContent: "center", borderRadius: radii.pill },
  calendarDaySelected: { backgroundColor: colors.forestGreen },
  calendarDayText: { color: colors.charcoal, fontFamily: "Manrope_400Regular", fontSize: 12 },
  calendarDayTextSelected: { color: "#FFFFFF" },
  singleField: { minHeight: 48, paddingHorizontal: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.medium, backgroundColor: "#FFFFFF", color: colors.charcoal, fontFamily: "Manrope_400Regular", fontSize: 14 },
  uploadRow: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  uploadTile: { width: 72, height: 72, alignItems: "center", justifyContent: "center", borderRadius: radii.medium, backgroundColor: colors.forestTint },
  addPhoto: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  measurementRow: { flexDirection: "row", gap: spacing[2] },
  measurementField: { flex: 1, gap: spacing[1] },
  summaryCard: { gap: spacing[1], padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  methodCard: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: spacing[2], padding: spacing[2], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  methodSelected: { borderWidth: 2, borderColor: colors.forestGreen },
  methodIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: radii.pill, backgroundColor: colors.forestTint },
  methodCopy: { flex: 1 },
  successScreen: { flex: 1, justifyContent: "center", gap: spacing[4], padding: spacing[4] },
  successIcon: { width: 96, height: 96, alignItems: "center", justifyContent: "center", alignSelf: "center", borderRadius: radii.pill, backgroundColor: colors.success },
  softIcon: { width: 96, height: 96, alignItems: "center", justifyContent: "center", alignSelf: "center", borderRadius: radii.pill, backgroundColor: colors.forestTint },
  bodyCentered: { color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 14, lineHeight: 21, textAlign: "center" },
  milestone: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: spacing[2] },
  milestoneDot: { width: 20, height: 20, borderRadius: radii.pill, backgroundColor: colors.line },
  milestoneDotActive: { borderWidth: 4, borderColor: colors.forestGreen, backgroundColor: "#FFFFFF" },
  disabledText: { color: colors.subtleText },
  dualActions: { flexDirection: "row", gap: spacing[2] },
  guestRow: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: spacing[2] },
  guestCount: { color: colors.charcoal, fontFamily: "Manrope_600SemiBold", fontSize: 16 },
  cartItem: { flexDirection: "row", alignItems: "center", gap: spacing[2], padding: spacing[2], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  quantity: { alignItems: "center", gap: 2 },
  phaseLabel: { color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 11 },
});
