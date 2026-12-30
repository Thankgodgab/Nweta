import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radii, spacing, typography } from "../../../../packages/shared/src/theme/index";
import { ProviderBookingScreens } from "./ProviderBookingScreens";

type IconName = ComponentProps<typeof Ionicons>["name"];
type Mode = "customer" | "merchant";
type Screen = "home" | "categories" | "category" | "search" | "results" | "filters" | "map" | "saved" | "urgent" | "compare" | "other" | "flow";
type FlowStart = "profile" | "product";
type SortOption = "Recommended" | "Top rated" | "Nearest" | "Lowest price";

type Category = {
  name: string;
  icon: IconName;
  tint: string;
};

type Provider = {
  id: string;
  name: string;
  category: string;
  icon: IconName;
  tint: string;
  rating: string;
  reviews: number;
  distance: string;
  price: string;
  badge?: string;
};

const SAVED_PROVIDERS_KEY = "nweta.savedProviders";
const categories: Category[] = [
  { name: "Tailoring", icon: "cut-outline", tint: "#E4ECE8" },
  { name: "Plumbing", icon: "build-outline", tint: "#F0F9C9" },
  { name: "Catering", icon: "restaurant-outline", tint: "#E7EEFC" },
  { name: "Cleaning", icon: "sparkles-outline", tint: "#FDEBEC" },
  { name: "Electrical", icon: "flash-outline", tint: "#E2F5EB" },
  { name: "Beauty & hair", icon: "heart-outline", tint: "#E4ECE8" },
  { name: "Auto repair", icon: "car-outline", tint: "#F0F9C9" },
  { name: "Ready-made products", icon: "cube-outline", tint: "#E7EEFC" },
  { name: "Photography", icon: "camera-outline", tint: "#FDEBEC" },
  { name: "Events", icon: "briefcase-outline", tint: "#E2F5EB" },
  { name: "Renovation", icon: "business-outline", tint: "#E4ECE8" },
  { name: "Appliance repair", icon: "sunny-outline", tint: "#F0F9C9" },
];

const providers: Provider[] = [
  {
    id: "ade",
    name: "Ade Couture",
    category: "Tailor",
    icon: "cut-outline",
    tint: "#E4ECE8",
    rating: "4.9",
    reviews: 128,
    distance: "1.2 km",
    price: "From ₦25,000",
    badge: "Featured",
  },
  {
    id: "zara",
    name: "Zara Stitches",
    category: "Seamstress",
    icon: "cut-outline",
    tint: "#F0F9C9",
    rating: "4.7",
    reviews: 54,
    distance: "3.0 km",
    price: "From ₦18,000",
  },
  {
    id: "fixit",
    name: "FixIt Plumbing",
    category: "Plumbing",
    icon: "build-outline",
    tint: "#E7EEFC",
    rating: "4.8",
    reviews: 86,
    distance: "2.4 km",
    price: "Call-out ₦5,000",
  },
  {
    id: "sparkle",
    name: "Sparkle Home Care",
    category: "Cleaning",
    icon: "sparkles-outline",
    tint: "#E2F5EB",
    rating: "4.7",
    reviews: 203,
    distance: "5.0 km",
    price: "₦12,000 / room",
  },
  {
    id: "kemifashion",
    name: "Kemi Fashion House",
    category: "Designer",
    icon: "cut-outline",
    tint: "#E2F5EB",
    rating: "4.6",
    reviews: 31,
    distance: "4.1 km",
    price: "Quote based",
  },
];

const categoryFilters: Record<string, string[]> = {
  Tailoring: ["All", "Dresses", "Suits", "Native wear", "Alterations"],
  Plumbing: ["All", "Repairs", "Installation", "Drainage", "Emergency"],
  Catering: ["All", "Weddings", "Small chops", "Cakes", "Meal prep"],
};

const recentSearches = ["plumber", "wedding caterer", "house cleaning"];
const popularSearches = ["Tailor", "Seamstress", "Pipe fitter", "Braiding", "Generator repair", "Cake"];
const tabItems: { name: string; icon: IconName }[] = [
  { name: "Home", icon: "home-outline" },
  { name: "Search", icon: "search-outline" },
  { name: "Bookings", icon: "calendar-outline" },
  { name: "Messages", icon: "chatbubble-ellipses-outline" },
  { name: "Profile", icon: "person-outline" },
];

export function MarketplaceShell({
  onChangeMode,
  address,
}: {
  onChangeMode: (mode: Mode) => void;
  address: string;
}) {
  const [screen, setScreen] = useState<Screen>("home");
  const [tab, setTab] = useState("Home");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tailoring");
  const [subCategory, setSubCategory] = useState("All");
  const [sort, setSort] = useState<SortOption>("Recommended");
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [openNow, setOpenNow] = useState(false);
  const [minimumRating, setMinimumRating] = useState("4.5+");
  const [minimumPrice, setMinimumPrice] = useState(20000);
  const [savedIds, setSavedIds] = useState<string[]>(["ade", "fixit", "sparkle"]);
  const [dataError, setDataError] = useState<string>();
  const [urgentDescription, setUrgentDescription] = useState("");
  const [filterOrigin, setFilterOrigin] = useState<"results" | "category">("results");
  const [compareReturn, setCompareReturn] = useState<Screen>("results");
  const [resultsReturn, setResultsReturn] = useState<Screen>("search");
  const [flowStart, setFlowStart] = useState<FlowStart>("profile");
  const [flowProviderName, setFlowProviderName] = useState("Ade Couture");
  const [flowReturn, setFlowReturn] = useState<Exclude<Screen, "flow">>("home");
  const { width } = useWindowDimensions();

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(SAVED_PROVIDERS_KEY)
      .then((saved) => {
        if (!active || saved === null) return;
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
          throw new Error("Saved providers data is invalid.");
        }
        setSavedIds(parsed);
      })
      .catch(() => {
        if (active) setDataError("Saved providers could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProviders = useMemo(() => {
    const activeQuery = (screen === "category" ? category : query).toLowerCase();
    const result = providers.filter((provider) => {
      const isTailoring = ["ade", "zara", "kemifashion"].includes(provider.id);
      const matchesQuery = !activeQuery
        || activeQuery === "all"
        || (activeQuery.includes("tailor") && isTailoring)
        || (activeQuery.includes("seamstress") && provider.id === "zara")
        || (activeQuery.includes("plumb") && provider.id === "fixit")
        || (activeQuery.includes("clean") && provider.id === "sparkle")
        || provider.name.toLowerCase().includes(activeQuery)
        || provider.category.toLowerCase().includes(activeQuery);
      const matchesRating = minimumRating === "Any"
        || Number(provider.rating) >= Number(minimumRating.replace("+", ""));
      return matchesQuery && matchesRating;
    });

    return [...result].sort((first, second) => {
      if (sort === "Top rated") return Number(second.rating) - Number(first.rating);
      if (sort === "Nearest") return Number.parseFloat(first.distance) - Number.parseFloat(second.distance);
      if (sort === "Lowest price") {
        const price = (provider: Provider) => Number(provider.price.replace(/[^\d]/g, "")) || Number.MAX_SAFE_INTEGER;
        return price(first) - price(second);
      }
      return 0;
    });
  }, [category, minimumRating, query, screen, sort]);

  const changeTab = (nextTab: string) => {
    setTab(nextTab);
    if (nextTab === "Home") setScreen("home");
    else if (nextTab === "Search") setScreen("search");
    else setScreen("other");
  };

  const openSearchResults = (value: string) => {
    const normalized = value.trim();
    if (!normalized) return;
    setResultsReturn(screen);
    setQuery(normalized);
    setTab("Search");
    setScreen("results");
  };

  const openCompare = () => {
    setCompareReturn(screen);
    setScreen("compare");
  };

  const openFlow = (start: FlowStart, providerName: string) => {
    setFlowStart(start);
    setFlowProviderName(providerName);
    setFlowReturn(screen === "flow" ? "home" : screen);
    setScreen("flow");
  };

  const openCategory = (name: string) => {
    if (name === "Ready-made products") {
      openFlow("product", "Nweta Store");
      return;
    }
    setCategory(name);
    setSubCategory("All");
    setQuery("");
    setTab("Search");
    setScreen("category");
  };

  const toggleSaved = async (providerId: string) => {
    const next = savedIds.includes(providerId)
      ? savedIds.filter((id) => id !== providerId)
      : [...savedIds, providerId];
    try {
      await AsyncStorage.setItem(SAVED_PROVIDERS_KEY, JSON.stringify(next));
      setSavedIds(next);
      setDataError(undefined);
    } catch {
      setDataError("Could not save this provider. Check device storage and try again.");
    }
  };

  const returnFromResults = () => setScreen(resultsReturn);
  const currentProviders = screen === "saved"
    ? providers.filter((provider) => savedIds.includes(provider.id))
    : filteredProviders;
  const activeFilters = Number(verifiedOnly) + Number(openNow) + (minimumRating !== "Any" ? 1 : 0);

  const renderMain = () => {
    switch (screen) {
      case "home":
        return (
          <HomeScreen
            address={address}
            onCategory={openCategory}
            onOpenCategories={() => {
              setTab("Search");
              setScreen("categories");
            }}
            onOpenSaved={() => {
              setTab("Profile");
              setScreen("saved");
            }}
            onSearch={() => {
              setQuery("");
              setTab("Search");
              setScreen("search");
            }}
            onUrgent={() => setScreen("urgent")}
            onViewAll={() => openSearchResults("tailor")}
            onProvider={(provider) => openFlow("profile", provider.name)}
            savedIds={savedIds}
            onToggleSaved={(id) => void toggleSaved(id)}
          />
        );
      case "categories":
        return (
          <CategoriesScreen
            onCategory={openCategory}
          />
        );
      case "category":
        return (
          <CategoryScreen
            category={category}
            filters={categoryFilters[category] ?? ["All", "Repairs", "Installation", "Popular"]}
            onBack={() => setScreen("categories")}
            onFilter={() => {
              setFilterOrigin("category");
              setScreen("filters");
            }}
            onCompare={openCompare}
            onSelectFilter={setSubCategory}
            onToggleSaved={(id) => void toggleSaved(id)}
            onOpenProvider={(provider) => openFlow("profile", provider.name)}
            onSearch={() => {
              setQuery(category.toLowerCase());
              setScreen("search");
            }}
            providers={currentProviders}
            savedIds={savedIds}
            selectedFilter={subCategory}
          />
        );
      case "search":
        return (
          <SearchScreen
            onQueryChange={setQuery}
            onSearch={openSearchResults}
            onSelect={openSearchResults}
            query={query}
          />
        );
      case "results":
        return (
          <ResultsScreen
            activeFilters={activeFilters}
            onBack={returnFromResults}
            onCompare={openCompare}
            onProvider={() => setScreen("search")}
            onOpenProvider={(provider) => openFlow("profile", provider.name)}
            onEditQuery={() => setScreen("search")}
            onFilter={() => {
              setFilterOrigin("results");
              setScreen("filters");
            }}
            onMap={() => setScreen("map")}
            onToggleSaved={(id) => void toggleSaved(id)}
            onUpdateSort={setSort}
            providers={filteredProviders}
            query={query}
            savedIds={savedIds}
            sort={sort}
            verifiedOnly={verifiedOnly}
          />
        );
      case "filters":
        return (
          <FiltersScreen
            minimumPrice={minimumPrice}
            minimumRating={minimumRating}
            onApply={() => setScreen(filterOrigin)}
            onMinimumPrice={setMinimumPrice}
            onMinimumRating={setMinimumRating}
            onOpenNow={setOpenNow}
            onReset={() => {
              setSort("Recommended");
              setMinimumPrice(5000);
              setMinimumRating("Any");
              setVerifiedOnly(false);
              setOpenNow(false);
            }}
            onSort={setSort}
            onVerified={setVerifiedOnly}
            openNow={openNow}
            sort={sort}
            verifiedOnly={verifiedOnly}
            resultCount={filteredProviders.length}
          />
        );
      case "map":
        return (
          <MapScreen
            onBack={() => setScreen("results")}
            onProvider={() => openFlow("profile", filteredProviders[0]?.name ?? "Ade Couture")}
            onSearch={() => setScreen("search")}
            provider={filteredProviders[0] ?? providers[0]}
          />
        );
      case "saved":
        return (
          <SavedScreen
            error={dataError}
            onBack={() => {
              setTab("Home");
              setScreen("home");
            }}
            onToggleSaved={(id) => void toggleSaved(id)}
            onOpenProvider={(provider) => openFlow("profile", provider.name)}
            providers={currentProviders}
            savedIds={savedIds}
          />
        );
      case "urgent":
        return (
          <UrgentRequestScreen
            address={address}
            description={urgentDescription}
            onBack={() => setScreen("home")}
            onDescription={setUrgentDescription}
            onSubmit={() => {
              if (!urgentDescription.trim()) {
                Alert.alert("Describe the problem", "Add a short description before continuing.");
                return;
              }
              Alert.alert("Request not sent", "Urgent provider dispatch will be connected to the marketplace API. Your request has not been sent.");
            }}
          />
        );
      case "compare":
        return <CompareScreen onBack={() => setScreen(compareReturn)} onBook={() => openFlow("profile", "Ade Couture")} />;
      case "flow":
        return (
          <ProviderBookingScreens
            initialPage={flowStart}
            onClose={() => setScreen(flowReturn)}
            providerName={flowProviderName}
          />
        );
      case "other":
        return (
          <OtherTabScreen
            onChangeMode={onChangeMode}
            onSaved={() => setScreen("saved")}
            onSearch={() => changeTab("Search")}
            tab={tab}
          />
        );
    }
  };

  if (screen === "filters") return <View style={styles.filterRoot}>{renderMain()}</View>;

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.app}>
      <View style={styles.body}>
        {renderMain()}
        {dataError && screen !== "saved" ? <Text accessibilityRole="alert" style={styles.globalError}>{dataError}</Text> : null}
      </View>
      {screen !== "urgent" && screen !== "compare" && screen !== "flow" && (
        <View accessibilityRole="tablist" style={styles.tabBar}>
          {tabItems.map((item) => (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === item.name }}
              key={item.name}
              onPress={() => changeTab(item.name)}
              style={styles.tab}
            >
              <Ionicons color={tab === item.name ? colors.forestGreen : colors.subtleText} name={item.icon} size={22} />
              <Text style={[styles.tabLabel, tab === item.name && styles.tabLabelSelected]}>{item.name}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

function HomeScreen({
  address,
  onCategory,
  onOpenCategories,
  onOpenSaved,
  onSearch,
  onUrgent,
  onViewAll,
  onProvider,
  savedIds,
  onToggleSaved,
}: {
  address: string;
  onCategory: (name: string) => void;
  onOpenCategories: () => void;
  onOpenSaved: () => void;
  onSearch: () => void;
  onUrgent: () => void;
  onViewAll: () => void;
  onProvider: (provider: Provider) => void;
  savedIds: string[];
  onToggleSaved: (id: string) => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.homeContent} showsVerticalScrollIndicator={false}>
      <View style={styles.homeHeading}>
        <View style={styles.flex}>
          <Text style={styles.greeting}>Good morning, Adaeze</Text>
          <View style={styles.locationLabel}>
            <Ionicons color={colors.forestGreen} name="location" size={15} />
            <Text numberOfLines={1} style={styles.locationText}>{address || "Ikeja, Lagos"}</Text>
            <Ionicons color={colors.bodyMuted} name="chevron-down" size={14} />
          </View>
        </View>
        <View style={styles.headerActions}>
          <IconButton icon="heart-outline" label="Saved providers" onPress={onOpenSaved} />
          <IconButton icon="notifications-outline" label="Notifications" onPress={() => Alert.alert("Notifications", "You’re all caught up.")} />
        </View>
      </View>
      <SearchBar onPress={onSearch} placeholder="Search tailor, plumber, caterer…" trailing="options-outline" />
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <Pressable onPress={onOpenCategories}><Text style={styles.linkText}>See all</Text></Pressable>
      </View>
      <View style={styles.homeCategories}>
        {categories.slice(0, 8).map((item) => (
          <Pressable accessibilityRole="button" key={item.name} onPress={() => onCategory(item.name)} style={styles.homeCategory}>
            <CategoryIcon item={item} size={56} />
            <Text numberOfLines={1} style={styles.homeCategoryLabel}>{item.name === "Ready-made products" ? "Products" : item.name.replace(" & hair", "")}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable onPress={onUrgent} style={styles.urgentPromo}>
        <View style={styles.promoBadge}><Text style={styles.promoBadgeText}>Featured</Text></View>
        <Text style={styles.promoTitle}>Need a plumber now?</Text>
        <Text style={styles.promoDescription}>Send an urgent request to pros nearby.</Text>
        <View style={styles.promoButton}><Text style={styles.promoButtonText}>Request now</Text></View>
      </Pressable>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Top rated near you</Text>
        <Pressable onPress={onViewAll}><Text style={styles.linkText}>See all</Text></Pressable>
      </View>
      {providers.slice(0, 3).map((provider) => (
        <ProviderCard
          compact
          key={provider.id}
          onPress={() => onProvider(provider)}
          onToggleSaved={() => onToggleSaved(provider.id)}
          provider={provider}
          saved={savedIds.includes(provider.id)}
        />
      ))}
    </ScrollView>
  );
}

function CategoriesScreen({ onCategory }: { onCategory: (name: string) => void }) {
  const [search, setSearch] = useState("");
  const filtered = categories.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <ScrollView contentContainerStyle={styles.screenContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.pageTitle}>Categories</Text>
      <SearchInput onChangeText={setSearch} onSubmitEditing={() => undefined} placeholder="Search categories" value={search} />
      <View style={styles.categoryGrid}>
        {filtered.map((item) => (
          <Pressable key={item.name} onPress={() => onCategory(item.name)} style={styles.categoryTile}>
            <CategoryIcon item={item} size={44} />
            <Text style={styles.categoryTileLabel}>{item.name}</Text>
          </Pressable>
        ))}
      </View>
      {filtered.length === 0 && <Text style={styles.emptyText}>No categories match “{search}”.</Text>}
    </ScrollView>
  );
}

function CategoryScreen({
  category,
  filters,
  onBack,
  onFilter,
  onCompare,
  onSelectFilter,
  onToggleSaved,
  onOpenProvider,
  onSearch,
  providers: visibleProviders,
  savedIds,
  selectedFilter,
}: {
  category: string;
  filters: string[];
  onBack: () => void;
  onFilter: () => void;
  onCompare: () => void;
  onSelectFilter: (filter: string) => void;
  onToggleSaved: (id: string) => void;
  onOpenProvider: (provider: Provider) => void;
  onSearch: () => void;
  providers: Provider[];
  savedIds: string[];
  selectedFilter: string;
}) {
  return (
    <View style={styles.flex}>
      <View style={styles.categoryTop}>
        <View style={styles.titleRow}>
          <IconButton icon="chevron-back" label="Back" onPress={onBack} />
          <Text style={styles.categoryHeaderTitle}>{category}</Text>
          <IconButton icon="options-outline" label="Filters" onPress={onFilter} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {filters.map((filter) => (
            <ChoiceChip key={filter} label={filter} selected={selectedFilter === filter} onPress={() => onSelectFilter(filter)} />
          ))}
        </ScrollView>
        <Text style={styles.resultMeta}>1,240 {category.toLowerCase()} providers in Lagos</Text>
      </View>
      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {visibleProviders.map((provider) => (
          <ProviderCard
            key={provider.id}
            onCompare={onCompare}
            onPress={() => onOpenProvider(provider)}
            onToggleSaved={() => onToggleSaved(provider.id)}
            provider={provider}
            saved={savedIds.includes(provider.id)}
          />
        ))}
        {visibleProviders.length === 0 && (
          <View style={styles.emptySaved}>
            <Ionicons color={colors.subtleText} name="search-outline" size={32} />
            <Text style={styles.sectionTitle}>No providers in this category yet</Text>
            <Text style={styles.resultMeta}>Try another category or check back later.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function SearchScreen({
  query,
  onQueryChange,
  onSearch,
  onSelect,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: (value: string) => void;
  onSelect: (value: string) => void;
}) {
  const [recent, setRecent] = useState(recentSearches);

  return (
    <ScrollView contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
      <SearchInput
        autoFocus
        onChangeText={onQueryChange}
        onSubmitEditing={() => onSearch(query)}
        placeholder="Search services or providers"
        returnKeyType="search"
        value={query}
      />
      {query.trim() ? (
        <View style={styles.searchSuggestion}>
          <Text style={styles.sectionTitle}>Search for “{query.trim()}”</Text>
          <Pressable onPress={() => onSearch(query)}><Ionicons color={colors.forestGreen} name="arrow-forward" size={21} /></Pressable>
        </View>
      ) : (
        <>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Recent searches</Text>
            <Pressable onPress={() => setRecent([])}><Text style={styles.linkText}>Clear</Text></Pressable>
          </View>
          {recent.map((item) => (
            <Pressable key={item} onPress={() => onSelect(item)} style={styles.recentRow}>
              <Ionicons color={colors.bodyMuted} name="time-outline" size={20} />
              <Text style={styles.recentText}>{item}</Text>
            </Pressable>
          ))}
          {recent.length === 0 && <Text style={styles.resultMeta}>No recent searches.</Text>}
          <Text style={[styles.sectionTitle, styles.popularTitle]}>Popular near you</Text>
          <View style={styles.popularChips}>
            {popularSearches.map((item) => (
              <ChoiceChip key={item} label={item} onPress={() => onSelect(item)} />
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function ResultsScreen({
  activeFilters,
  onBack,
  onCompare,
  onEditQuery,
  onProvider,
  onOpenProvider,
  onFilter,
  onMap,
  onToggleSaved,
  onUpdateSort,
  providers: visibleProviders,
  query,
  savedIds,
  sort,
  verifiedOnly,
}: {
  activeFilters: number;
  onBack: () => void;
  onCompare: () => void;
  onEditQuery: () => void;
  onProvider: () => void;
  onOpenProvider: (provider: Provider) => void;
  onFilter: () => void;
  onMap: () => void;
  onToggleSaved: (id: string) => void;
  onUpdateSort: (sort: SortOption) => void;
  providers: Provider[];
  query: string;
  savedIds: string[];
  sort: SortOption;
  verifiedOnly: boolean;
}) {
  const [sortOpen, setSortOpen] = useState(false);
  return (
    <View style={styles.flex}>
      <View style={styles.resultsTop}>
        <IconButton icon="chevron-back" label="Back" onPress={onBack} />
        <SearchInput
          autoCapitalize="none"
          onChangeText={onEditQuery}
          onSubmitEditing={() => undefined}
          placeholder={query}
          value={query}
          editable={false}
          onPress={onEditQuery}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        <ChoiceChip icon="options-outline" label={activeFilters ? `Filters ${activeFilters}` : "Filters"} onPress={onFilter} />
        <ChoiceChip label="Verified" selected={verifiedOnly} onPress={() => onFilter()} />
        <ChoiceChip label="4.5+" onPress={onFilter} />
        <ChoiceChip label="Open now" onPress={onFilter} />
      </ScrollView>
      <View style={styles.resultCountRow}>
        <Text style={styles.resultMeta}>{query.toLowerCase() === "tailor" ? "48" : visibleProviders.length} results for “{query}”</Text>
        <Pressable onPress={onCompare} style={styles.compareLink}><Ionicons color={colors.forestGreen} name="git-compare-outline" size={16} /><Text style={styles.linkText}>Compare</Text></Pressable>
      </View>
      <View style={styles.sortRow}>
        <Text style={styles.resultMeta}>Results</Text>
        <Pressable onPress={() => setSortOpen(!sortOpen)} style={styles.sortButton}>
          <Text style={styles.sortText}>{sort}</Text>
          <Ionicons color={colors.forestGreen} name={sortOpen ? "chevron-up" : "chevron-down"} size={16} />
        </Pressable>
        <IconButton icon="map-outline" label="Map view" onPress={onMap} />
      </View>
      {sortOpen && (
        <View style={styles.sortMenu}>
          {(["Recommended", "Top rated", "Nearest", "Lowest price"] as const).map((option) => (
            <Pressable key={option} onPress={() => { onUpdateSort(option); setSortOpen(false); }} style={styles.sortOption}>
              <Text style={styles.sortText}>{option}</Text>
              {sort === option && <Ionicons color={colors.forestGreen} name="checkmark" size={18} />}
            </Pressable>
          ))}
        </View>
      )}
      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {visibleProviders.map((provider) => (
          <ProviderCard
            key={provider.id}
            onCompare={onCompare}
            onPress={() => onOpenProvider(provider)}
            onToggleSaved={() => onToggleSaved(provider.id)}
            provider={provider}
            saved={savedIds.includes(provider.id)}
          />
        ))}
        {visibleProviders.length === 0 && (
          <View style={styles.emptySaved}>
            <Ionicons color={colors.subtleText} name="search-outline" size={32} />
            <Text style={styles.sectionTitle}>No providers found</Text>
            <Text style={styles.resultMeta}>Try another search or adjust your filters.</Text>
            <Pressable onPress={onProvider}><Text style={styles.linkText}>Edit search</Text></Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function FiltersScreen({
  minimumPrice,
  minimumRating,
  onApply,
  onMinimumPrice,
  onMinimumRating,
  onOpenNow,
  onReset,
  onSort,
  onVerified,
  openNow,
  sort,
  verifiedOnly,
  resultCount,
}: {
  minimumPrice: number;
  minimumRating: string;
  onApply: () => void;
  onMinimumPrice: (price: number) => void;
  onMinimumRating: (rating: string) => void;
  onOpenNow: (value: boolean) => void;
  onReset: () => void;
  onSort: (sort: SortOption) => void;
  onVerified: (value: boolean) => void;
  openNow: boolean;
  sort: SortOption;
  verifiedOnly: boolean;
  resultCount: number;
}) {
  const { width } = useWindowDimensions();
  const trackWidth = width - 40;
  return (
    <View style={styles.filterBackdrop}>
      <Pressable accessibilityLabel="Close filters" onPress={onApply} style={styles.filterDismiss} />
      <View style={styles.filterSheet}>
        <View style={styles.sheetHandle} />
        <Text style={styles.filterTitle}>Filters</Text>
        <Text style={styles.filterSectionTitle}>Sort by</Text>
        <View style={styles.filterSortChoices}>
          {(["Recommended", "Top rated", "Nearest", "Lowest price"] as const).map((option) => (
            <ChoiceChip key={option} label={option} selected={sort === option} onPress={() => onSort(option)} />
          ))}
        </View>
        <Text style={styles.filterSectionTitle}>Price range</Text>
        <Pressable
          accessibilityRole="adjustable"
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          accessibilityLabel="Minimum price"
          accessibilityValue={{ min: 5000, max: 100000, now: minimumPrice }}
          onAccessibilityAction={(event) => {
            onMinimumPrice(Math.max(5000, Math.min(100000, minimumPrice + (event.nativeEvent.actionName === "increment" ? 5000 : -5000))));
          }}
          onPress={(event) => {
            const fraction = Math.min(1, Math.max(0, event.nativeEvent.locationX / trackWidth));
            onMinimumPrice(Math.round((5000 + fraction * 95000) / 1000) * 1000);
          }}
          style={styles.sliderTrack}
        >
          <View style={[styles.sliderFill, { width: `${((minimumPrice - 5000) / 95000) * 100}%` }]} />
          <View style={[styles.sliderThumb, { left: `${((minimumPrice - 5000) / 95000) * 100}%` }]} />
        </Pressable>
        <View style={styles.priceLabels}>
          <Text style={styles.resultMeta}>₦{minimumPrice.toLocaleString()}</Text>
          <Text style={styles.resultMeta}>₦100,000+</Text>
        </View>
        <ToggleRow label="Verified only" value={verifiedOnly} onValueChange={onVerified} />
        <ToggleRow label="Open now" value={openNow} onValueChange={onOpenNow} />
        <Pressable onPress={() => Alert.alert("Availability date", "Date filtering will be connected to available provider calendars.")} style={styles.availableRow}>
          <Text style={styles.filterRowLabel}>Available on a date</Text>
          <Ionicons color={colors.bodyMuted} name="calendar-outline" size={20} />
        </Pressable>
        <Text style={styles.filterSectionTitle}>Minimum rating</Text>
        <View style={styles.ratingChips}>
          {["Any", "4.0+", "4.5+", "4.8+"].map((rating) => (
            <ChoiceChip key={rating} label={rating} selected={minimumRating === rating} onPress={() => onMinimumRating(rating)} />
          ))}
        </View>
        <View style={styles.filterActions}>
          <SecondaryButton label="Reset" onPress={onReset} />
          <PrimaryButton label={`Show ${resultCount} results`} onPress={onApply} />
        </View>
      </View>
    </View>
  );
}

function MapScreen({
  onBack,
  onProvider,
  onSearch,
  provider,
}: {
  onBack: () => void;
  onProvider: () => void;
  onSearch: () => void;
  provider: Provider;
}) {
  const pinPositions = [
    { left: "24%", top: "23%" },
    { left: "59%", top: "17%" },
    { left: "44%", top: "49%" },
    { left: "74%", top: "64%" },
    { left: "29%", top: "78%" },
  ];
  return (
    <View style={styles.mapScreen}>
      <View style={styles.mapBackground}>
        <View style={styles.mapScreenGrid}>
          {Array.from({ length: 9 }, (_, index) => <View key={index} style={styles.mapScreenTile} />)}
        </View>
        {pinPositions.map((position, index) => (
          <Pressable key={index} onPress={onProvider} style={[styles.mapMarker, position]}>
            <Ionicons color={colors.forestGreen} name="location" size={27} />
          </Pressable>
        ))}
      </View>
      <View style={styles.mapSearchOverlay}>
        <SearchBar onPress={onSearch} placeholder="Tailors near Ikeja" />
      </View>
      <View style={styles.mapProviderOverlay}>
        <ProviderCard compact onPress={onProvider} provider={provider} saved={false} onToggleSaved={() => undefined} />
      </View>
      <View style={styles.mapBackOverlay}><IconButton icon="chevron-back" label="Back to results" onPress={onBack} /></View>
    </View>
  );
}

function SavedScreen({
  error,
  onBack,
  onOpenProvider,
  onToggleSaved,
  providers: savedProviders,
  savedIds,
}: {
  error?: string;
  onBack: () => void;
  onOpenProvider: (provider: Provider) => void;
  onToggleSaved: (id: string) => void;
  providers: Provider[];
  savedIds: string[];
}) {
  return (
    <View style={styles.flex}>
      <View style={styles.pageHeader}>
        <IconButton icon="chevron-back" label="Back" onPress={onBack} />
        <Text style={styles.pageTitle}>Saved providers</Text>
      </View>
      {error ? <Text accessibilityRole="alert" style={styles.globalError}>{error}</Text> : null}
      <ScrollView contentContainerStyle={styles.listContent}>
        {savedProviders.map((provider) => (
          <ProviderCard
            key={provider.id}
            onPress={() => onOpenProvider(provider)}
            onToggleSaved={() => onToggleSaved(provider.id)}
            provider={provider}
            saved={savedIds.includes(provider.id)}
          />
        ))}
        {savedProviders.length === 0 && (
          <View style={styles.emptySaved}>
            <Ionicons color={colors.subtleText} name="heart-outline" size={34} />
            <Text style={styles.sectionTitle}>No saved providers yet</Text>
            <Text style={styles.resultMeta}>Tap the heart on a provider to save them here.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function UrgentRequestScreen({
  address,
  description,
  onBack,
  onDescription,
  onSubmit,
}: {
  address: string;
  description: string;
  onBack: () => void;
  onDescription: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.urgentContent} keyboardShouldPersistTaps="handled">
      <View style={styles.pageHeader}>
        <IconButton icon="chevron-back" label="Back" onPress={onBack} />
        <Text style={styles.pageTitle}>Urgent request</Text>
      </View>
      <Text style={styles.phaseLabel}>Phase 2</Text>
      <Text style={styles.urgentTitle}>Need a plumber now?</Text>
      <Text style={styles.urgentDescription}>We will alert available plumbers near you. The first to accept gets the job.</Text>
      <Text style={styles.fieldLabel}>Describe the problem</Text>
      <TextInput
        multiline
        onChangeText={onDescription}
        placeholder="Tell us what needs fixing"
        placeholderTextColor={colors.subtleText}
        style={styles.problemInput}
        textAlignVertical="top"
        value={description}
      />
      <Text style={styles.fieldLabel}>Address</Text>
      <View style={styles.addressSummary}>
        <Ionicons color={colors.subtleText} name="location-outline" size={20} />
        <Text numberOfLines={1} style={styles.recentText}>{address || "12 Allen Avenue, Ikeja"}</Text>
      </View>
      <View style={styles.availablePros}>
        <Ionicons color={colors.forestGreen} name="people-outline" size={20} />
        <Text style={styles.recentText}>14 available plumbers within 5 km</Text>
      </View>
      <PrimaryButton label="Send to nearby pros" onPress={onSubmit} />
    </ScrollView>
  );
}

function CompareScreen({ onBack, onBook }: { onBack: () => void; onBook: () => void }) {
  const rows = [
    ["Rating", "4.9", "4.7"],
    ["Price from", "₦25,000", "₦18,000"],
    ["Response", "12 min", "35 min"],
    ["Distance", "1.2 km", "3.0 km"],
    ["Jobs done", "340", "112"],
    ["Verified", "ID + Business", "ID"],
  ];
  return (
    <View style={styles.flex}>
      <View style={styles.pageHeader}>
        <IconButton icon="chevron-back" label="Back" onPress={onBack} />
        <Text style={styles.pageTitle}>Compare</Text>
      </View>
      <Text style={styles.phaseLabel}>Phase 3</Text>
      <View style={styles.compareCard}>
        <View style={styles.compareHeader}>
          <View style={styles.compareProvider}>
            <View style={[styles.compareAvatar, { backgroundColor: "#E4ECE8" }]}><Text style={styles.avatarText}>AC</Text></View>
            <Text style={styles.compareProviderName}>Ade Couture</Text>
          </View>
          <View style={styles.compareProvider}>
            <View style={[styles.compareAvatar, { backgroundColor: "#F0F9C9" }]}><Text style={styles.avatarText}>ZS</Text></View>
            <Text style={styles.compareProviderName}>Zara Stitches</Text>
          </View>
        </View>
        {rows.map(([label, first, second]) => (
          <View key={label} style={styles.compareRow}>
            <Text style={styles.compareLabel}>{label}</Text>
            <Text style={styles.compareValue}>{first}</Text>
            <Text style={styles.compareValue}>{second}</Text>
          </View>
        ))}
      </View>
      <View style={styles.compareButton}><PrimaryButton label="Book Ade Couture" onPress={onBook} /></View>
    </View>
  );
}

function OtherTabScreen({
  onChangeMode,
  onSaved,
  onSearch,
  tab,
}: {
  onChangeMode: (mode: Mode) => void;
  onSaved: () => void;
  onSearch: () => void;
  tab: string;
}) {
  return (
    <View style={styles.otherTab}>
      <Text style={styles.pageTitle}>{tab}</Text>
      <Text style={styles.resultMeta}>
        {tab === "Profile" ? "Manage your Nweta account and app mode." : `${tab} will appear here.`}
      </Text>
      {tab === "Profile" ? (
        <View style={styles.profileActions}>
          <Pressable onPress={() => onChangeMode("merchant")} style={styles.profileAction}>
            <Ionicons color={colors.forestGreen} name="storefront-outline" size={20} />
            <Text style={styles.recentText}>Switch to Merchant mode</Text>
            <Ionicons color={colors.subtleText} name="chevron-forward" size={18} />
          </Pressable>
          <Pressable onPress={onSaved} style={styles.profileAction}>
            <Ionicons color={colors.forestGreen} name="heart-outline" size={20} />
            <Text style={styles.recentText}>Saved providers</Text>
            <Ionicons color={colors.subtleText} name="chevron-forward" size={18} />
          </Pressable>
        </View>
      ) : (
        <PrimaryButton label="Explore services" onPress={onSearch} style={styles.otherAction} />
      )}
    </View>
  );
}

function ProviderCard({
  provider,
  saved,
  onPress,
  onToggleSaved,
  onCompare,
  compact,
}: {
  provider: Provider;
  saved: boolean;
  onPress?: () => void;
  onToggleSaved: () => void;
  onCompare?: () => void;
  compact?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.providerCard, compact && styles.providerCardCompact]}>
      <View style={[styles.providerImage, { backgroundColor: provider.tint }]}>
        <Ionicons color={colors.forestGreen} name={provider.icon} size={28} />
      </View>
      <View style={styles.providerInfo}>
        <View style={styles.providerNameRow}>
          <Text numberOfLines={1} style={styles.providerName}>{provider.name}</Text>
          <Ionicons color={colors.forestGreen} name="shield-checkmark" size={16} />
        </View>
        <Text style={styles.providerCategory}>{provider.category} · {provider.distance}</Text>
        <View style={styles.ratingRow}>
          <Ionicons color="#F6A623" name="star" size={16} />
          <Text style={styles.providerRating}>{provider.rating}</Text>
          <Text style={styles.providerReviews}>({provider.reviews})</Text>
        </View>
        <Text style={styles.providerPrice}>{provider.price}</Text>
        {provider.badge && <View style={styles.providerBadge}><Text style={styles.providerBadgeText}>{provider.badge}</Text></View>}
        {onCompare && <Pressable accessibilityRole="button" onPress={onCompare} style={styles.cardCompare}><Text style={styles.cardCompareText}>Compare</Text></Pressable>}
      </View>
      <Pressable
        accessibilityLabel={saved ? `Remove ${provider.name} from saved` : `Save ${provider.name}`}
        accessibilityRole="button"
        hitSlop={8}
        onPress={(event) => {
          event.stopPropagation();
          onToggleSaved();
        }}
        style={styles.saveButton}
      >
        <Ionicons color={saved ? colors.danger : colors.subtleText} name={saved ? "heart" : "heart-outline"} size={20} />
      </Pressable>
    </Pressable>
  );
}

function CategoryIcon({ item, size }: { item: Category; size: number }) {
  return (
    <View style={[styles.categoryIcon, { width: size, height: size, borderRadius: size / 2, backgroundColor: item.tint }]}>
      <Ionicons color={colors.forestGreen} name={item.icon} size={size * 0.43} />
    </View>
  );
}

function SearchBar({
  onPress,
  placeholder,
  trailing,
}: {
  onPress: () => void;
  placeholder: string;
  trailing?: IconName;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.searchBar}>
      <Ionicons color={colors.subtleText} name="search-outline" size={20} />
      <Text numberOfLines={1} style={styles.searchPlaceholder}>{placeholder}</Text>
      {trailing ? <Ionicons color={colors.bodyMuted} name={trailing} size={20} /> : null}
    </Pressable>
  );
}

function SearchInput({
  onChangeText,
  onSubmitEditing,
  placeholder,
  value,
  onPress,
  ...props
}: ComponentProps<typeof TextInput> & {
  onChangeText: (value: string) => void;
  onSubmitEditing: () => void;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.searchInputFrame}>
      <Ionicons color={colors.subtleText} name="search-outline" size={20} />
      <TextInput
        {...props}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={colors.subtleText}
        returnKeyType="search"
        style={styles.searchInput}
        value={value}
      />
      {value ? (
        <Pressable accessibilityLabel="Clear search" onPress={() => onChangeText("")}>
          <Ionicons color={colors.subtleText} name="close" size={20} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

function ChoiceChip({
  label,
  selected = false,
  onPress,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: IconName;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      {icon ? <Ionicons color={selected ? "#FFFFFF" : colors.bodyMuted} name={icon} size={16} /> : null}
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" onPress={onPress} style={styles.iconButton}>
      <Ionicons color={colors.charcoal} name={icon} size={21} />
    </Pressable>
  );
}

function ToggleRow({ label, value, onValueChange }: { label: string; value: boolean; onValueChange: (value: boolean) => void }) {
  return (
    <View style={styles.toggleRow}>
      <Text style={styles.filterRowLabel}>{label}</Text>
      <Switch
        onValueChange={onValueChange}
        thumbColor="#FFFFFF"
        trackColor={{ false: colors.line, true: colors.forestGreen }}
        value={value}
      />
    </View>
  );
}

function PrimaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: object }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.primaryButton, style, pressed && styles.pressed]}>
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.softIvory },
  body: { flex: 1 },
  flex: { flex: 1 },
  homeContent: { paddingHorizontal: spacing[4], paddingTop: spacing[3], paddingBottom: spacing[5], gap: spacing[4] },
  homeHeading: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  greeting: { color: colors.charcoal, fontFamily: "Manrope_600SemiBold", fontSize: 17 },
  locationLabel: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 2 },
  locationText: { maxWidth: 185, color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 12 },
  headerActions: { flexDirection: "row", gap: spacing[2] },
  iconButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, backgroundColor: "#FFFFFF" },
  flexGrow: { flexGrow: 1 },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing[1] },
  sectionTitle: { color: colors.charcoal, fontFamily: "Manrope_600SemiBold", fontSize: 16 },
  linkText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 13 },
  homeCategories: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: spacing[3] },
  homeCategory: { width: "23%", alignItems: "center", gap: spacing[1] },
  categoryIcon: { alignItems: "center", justifyContent: "center" },
  homeCategoryLabel: { maxWidth: "100%", color: colors.charcoal, fontFamily: "Manrope_400Regular", fontSize: 11, textAlign: "center" },
  urgentPromo: { padding: spacing[4], borderRadius: radii.card, backgroundColor: colors.forestGreen },
  promoBadge: { alignSelf: "flex-start", paddingHorizontal: spacing[2], paddingVertical: 3, borderRadius: radii.pill, backgroundColor: colors.limeTint },
  promoBadgeText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 10 },
  promoTitle: { marginTop: spacing[2], color: "#FFFFFF", fontFamily: "Manrope_700Bold", fontSize: 20 },
  promoDescription: { marginTop: spacing[1], color: "#E4ECE8", fontFamily: "Manrope_400Regular", fontSize: 13 },
  promoButton: { alignSelf: "flex-start", marginTop: spacing[2], paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: radii.button, backgroundColor: colors.electricLime },
  promoButtonText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 13 },
  searchBar: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: spacing[2], paddingHorizontal: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.medium, backgroundColor: "#FFFFFF" },
  searchPlaceholder: { flex: 1, color: colors.subtleText, fontFamily: "Manrope_400Regular", fontSize: 14 },
  screenContent: { paddingHorizontal: spacing[4], paddingTop: spacing[5], paddingBottom: spacing[5], gap: spacing[3] },
  pageTitle: { color: colors.charcoal, fontFamily: "Manrope_600SemiBold", fontSize: 17 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: spacing[3] },
  categoryTile: { width: "48.5%", minHeight: 70, flexDirection: "row", alignItems: "center", gap: spacing[2], paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  categoryTileLabel: { flex: 1, color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 14 },
  emptyText: { paddingVertical: spacing[5], color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 14 },
  hiddenBack: { height: 0, overflow: "hidden" },
  categoryTop: { paddingTop: spacing[3], gap: spacing[3] },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing[3], paddingHorizontal: spacing[4] },
  categoryHeaderTitle: { flex: 1, color: colors.charcoal, fontFamily: "Manrope_600SemiBold", fontSize: 17 },
  chipRow: { gap: spacing[2], paddingHorizontal: spacing[4], paddingVertical: spacing[1] },
  chip: { minHeight: 36, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingHorizontal: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, backgroundColor: "#FFFFFF" },
  chipSelected: { borderColor: colors.forestGreen, backgroundColor: colors.forestGreen },
  chipLabel: { color: colors.bodyMuted, fontFamily: "Manrope_500Medium", fontSize: 12 },
  chipLabelSelected: { color: "#FFFFFF" },
  resultMeta: { color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 12 },
  listContent: { paddingHorizontal: spacing[4], paddingTop: spacing[2], paddingBottom: spacing[5], gap: spacing[3] },
  providerCard: { minHeight: 142, flexDirection: "row", alignItems: "flex-start", gap: spacing[3], padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  providerCardCompact: { minHeight: 112 },
  providerImage: { width: 88, height: 88, alignItems: "center", justifyContent: "center", borderRadius: radii.medium },
  providerInfo: { flex: 1, minWidth: 0, gap: 3 },
  providerNameRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  providerName: { flexShrink: 1, color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 14 },
  providerCategory: { color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 12 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  providerRating: { color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 12 },
  providerReviews: { color: colors.subtleText, fontFamily: "Manrope_400Regular", fontSize: 12 },
  providerPrice: { color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 12 },
  providerBadge: { alignSelf: "flex-start", marginTop: 2, paddingHorizontal: spacing[2], paddingVertical: 3, borderRadius: radii.pill, backgroundColor: colors.limeTint },
  providerBadgeText: { color: colors.forestGreen, fontFamily: "Manrope_500Medium", fontSize: 10 },
  saveButton: { padding: 2 },
  cardCompare: { alignSelf: "flex-start", paddingVertical: 2 },
  cardCompareText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 11 },
  pageHeader: { flexDirection: "row", alignItems: "center", gap: spacing[3], paddingHorizontal: spacing[4], paddingTop: spacing[3], paddingBottom: spacing[2] },
  searchInputFrame: { minHeight: 52, flex: 1, flexDirection: "row", alignItems: "center", gap: spacing[2], paddingHorizontal: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.medium, backgroundColor: "#FFFFFF" },
  searchInput: { flex: 1, minWidth: 0, paddingVertical: spacing[3], color: colors.charcoal, fontFamily: "Manrope_400Regular", fontSize: 14 },
  searchSuggestion: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: spacing[2] },
  recentRow: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: spacing[3] },
  recentText: { flex: 1, color: colors.charcoal, fontFamily: "Manrope_400Regular", fontSize: 14 },
  popularTitle: { marginTop: spacing[3], marginBottom: spacing[1] },
  popularChips: { flexDirection: "row", flexWrap: "wrap", gap: spacing[2] },
  resultsTop: { flexDirection: "row", alignItems: "center", gap: spacing[3], paddingHorizontal: spacing[4], paddingTop: spacing[3], paddingBottom: spacing[2] },
  resultCountRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing[4], paddingVertical: spacing[2] },
  compareLink: { flexDirection: "row", alignItems: "center", gap: 4 },
  sortRow: { minHeight: 42, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing[4] },
  sortButton: { flexDirection: "row", alignItems: "center", gap: 4 },
  sortText: { color: colors.forestGreen, fontFamily: "Manrope_500Medium", fontSize: 12 },
  sortMenu: { position: "absolute", zIndex: 5, top: 170, right: spacing[4], width: 170, padding: spacing[2], borderWidth: 1, borderColor: colors.line, borderRadius: radii.medium, backgroundColor: "#FFFFFF", elevation: 5 },
  sortOption: { minHeight: 40, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing[2] },
  filterRoot: { flex: 1 },
  filterBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(10, 25, 21, 0.88)" },
  filterDismiss: { flex: 1 },
  filterSheet: { minHeight: "82%", paddingHorizontal: spacing[4], paddingTop: spacing[2], paddingBottom: spacing[4], borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: "#FFFFFF", gap: spacing[3] },
  sheetHandle: { width: 40, height: 4, alignSelf: "center", marginBottom: spacing[2], borderRadius: radii.pill, backgroundColor: colors.line },
  filterTitle: { color: colors.charcoal, fontFamily: "Manrope_700Bold", fontSize: 20 },
  filterSectionTitle: { marginTop: spacing[1], color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 15 },
  filterSortChoices: { flexDirection: "row", flexWrap: "wrap", gap: spacing[2] },
  sliderTrack: { height: 6, justifyContent: "center", marginTop: spacing[1], borderRadius: radii.pill, backgroundColor: colors.line },
  sliderFill: { height: 6, borderRadius: radii.pill, backgroundColor: colors.forestGreen },
  sliderThumb: { position: "absolute", width: 14, height: 14, marginLeft: -7, borderRadius: radii.pill, backgroundColor: colors.forestGreen },
  priceLabels: { flexDirection: "row", justifyContent: "space-between", marginTop: -spacing[2] },
  toggleRow: { minHeight: 34, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  filterRowLabel: { color: colors.charcoal, fontFamily: "Manrope_400Regular", fontSize: 14 },
  availableRow: { minHeight: 34, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  ratingChips: { flexDirection: "row", flexWrap: "wrap", gap: spacing[2] },
  filterActions: { flexDirection: "row", alignItems: "center", gap: spacing[2], marginTop: "auto", paddingTop: spacing[3], borderTopWidth: 1, borderTopColor: colors.line },
  primaryButton: { minHeight: 52, flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing[3], borderRadius: radii.button, backgroundColor: colors.electricLime },
  primaryButtonText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 14, textAlign: "center" },
  secondaryButton: { minHeight: 52, flex: 1, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line, borderRadius: radii.button, backgroundColor: "#FFFFFF" },
  secondaryButtonText: { color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 14 },
  pressed: { opacity: 0.75 },
  mapScreen: { flex: 1, position: "relative", backgroundColor: colors.softIvory },
  mapBackground: { flex: 1, position: "relative", overflow: "hidden", backgroundColor: "#FFFFFF" },
  mapScreenGrid: { flex: 1, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignContent: "space-between", gap: spacing[3] },
  mapScreenTile: { width: "25%", height: "31%", backgroundColor: "#E7EEFC" },
  mapMarker: { position: "absolute" },
  mapSearchOverlay: { position: "absolute", top: spacing[2], left: spacing[4], right: spacing[4] },
  mapBackOverlay: { position: "absolute", top: spacing[2], left: spacing[4] },
  mapProviderOverlay: { position: "absolute", left: spacing[4], right: spacing[4], bottom: spacing[5] },
  emptySaved: { alignItems: "center", gap: spacing[2], paddingVertical: spacing[10] },
  urgentContent: { paddingHorizontal: spacing[4], paddingBottom: spacing[5], gap: spacing[3] },
  phaseLabel: { marginHorizontal: spacing[4], marginTop: spacing[2], color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 12 },
  urgentTitle: { marginTop: spacing[2], color: colors.charcoal, fontFamily: "Manrope_700Bold", fontSize: 24 },
  urgentDescription: { color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 15, lineHeight: 22 },
  fieldLabel: { marginTop: spacing[1], color: colors.bodyMuted, fontFamily: "Manrope_500Medium", fontSize: 13 },
  problemInput: { minHeight: 100, padding: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.medium, backgroundColor: "#FFFFFF", color: colors.charcoal, fontFamily: "Manrope_400Regular", fontSize: 14 },
  addressSummary: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: spacing[2], paddingHorizontal: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.medium, backgroundColor: "#FFFFFF" },
  availablePros: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: spacing[2], paddingHorizontal: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  compareCard: { marginHorizontal: spacing[4], marginTop: spacing[2], paddingHorizontal: spacing[2], paddingVertical: spacing[2], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  compareHeader: { flexDirection: "row", justifyContent: "flex-end", gap: spacing[2], paddingBottom: spacing[2] },
  compareProvider: { width: "39%", alignItems: "center", gap: spacing[1] },
  compareAvatar: { width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: radii.pill },
  avatarText: { color: colors.forestGreen, fontFamily: "Manrope_600SemiBold", fontSize: 14 },
  compareProviderName: { color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 12, textAlign: "center" },
  compareRow: { minHeight: 47, flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderTopColor: colors.line },
  compareLabel: { flex: 1, color: colors.bodyMuted, fontFamily: "Manrope_400Regular", fontSize: 12 },
  compareValue: { width: "39%", color: colors.charcoal, fontFamily: "Manrope_500Medium", fontSize: 12, textAlign: "center" },
  compareButton: { marginTop: "auto", paddingHorizontal: spacing[4], paddingBottom: spacing[4] },
  otherTab: { flex: 1, padding: spacing[4], paddingTop: spacing[5], gap: spacing[3] },
  profileActions: { gap: spacing[2], marginTop: spacing[2] },
  profileAction: { minHeight: 54, flexDirection: "row", alignItems: "center", gap: spacing[3], paddingHorizontal: spacing[3], borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, backgroundColor: "#FFFFFF" },
  otherAction: { marginTop: spacing[3] },
  globalError: { paddingHorizontal: spacing[4], paddingVertical: spacing[2], color: colors.danger, fontFamily: "Manrope_500Medium", fontSize: 12 },
  tabBar: { minHeight: 60, flexDirection: "row", alignItems: "center", justifyContent: "space-around", borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: "#FFFFFF" },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  tabLabel: { color: colors.subtleText, fontFamily: "Manrope_400Regular", fontSize: 10 },
  tabLabelSelected: { color: colors.forestGreen, fontFamily: "Manrope_500Medium" },
});
