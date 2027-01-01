import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";

import { useOrders } from "../hooks/useOrders";
import { describeStatus, getOrderType } from "../lib/orders";
import { useRestaurants } from "../hooks/useRestaurants";
import { useUserLocation } from "../hooks/useUserLocation";
import { normalizePlace } from "../lib/places";
import { readStoredJSON } from "../lib/storage";
import CategoryBar from "./categories/CategoryBar";
import BottomNav from "./layout/BottomNav";
import Header from "./layout/Header";
import OrderPanel from "./orders/OrderPanel";
import Orders from "./orders/Orders";
import PlaceCard from "./places/PlaceCard";
import Profile from "./profile/Profile";
import Saved from "./profile/Saved";
import AIAssistant from "./search/AIAssistant";
import SearchBar from "./search/SearchBar";
import Toast from "./ui/Toast";

// The map library is most of the bundle, so it loads after sign-in.
const MapView = lazy(() => import("./map/MapView"));
const AdminRestaurants = lazy(() => import("./admin/AdminRestaurants"));

const TABS = ["explore", "orders", "saved", "profile", "admin"];

const readStoredTab = () => {
  const tab = localStorage.getItem("golocal-active-tab");
  return TABS.includes(tab) ? tab : "explore";
};

const readSavedPlaces = () => {
  const places = readStoredJSON("golocal-saved", []);
  return Array.isArray(places) ? places : [];
};

let nextMessageId = 1;

function Main({ user, onLogout, onUserUpdate, darkMode, onToggleDarkMode }) {
  const [tab, setTab] = useState(readStoredTab);
  const [category, setCategory] = useState("Food");
  const [search, setSearch] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [cardPosition, setCardPosition] = useState(null);
  const [orderPlace, setOrderPlace] = useState(null);
  const [resetMap, setResetMap] = useState(0);
  const [saved, setSaved] = useState(readSavedPlaces);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState(null);

  const showError = useCallback(
    (message) => setToast({ id: nextMessageId++, message, type: "error" }),
    []
  );

  const notify = useCallback((title, message) => {
    const notification = { id: nextMessageId++, title, message, read: false };
    setNotifications((current) => [notification, ...current]);
    setToast({ id: notification.id, message, type: "success" });
  }, []);

  const handleStatusChange = useCallback(
    (order) =>
      notify("Order update", `${order.restaurantName}: ${describeStatus(order)}.`),
    [notify]
  );

  const { places, refresh } = useRestaurants();
  const { position, locating, locate } = useUserLocation(showError);
  const { orders, createOrder, removeOrder } = useOrders(places, {
    onSessionExpired: onLogout,
    onStatusChange: handleStatusChange,
  });

  const activeTab = tab === "admin" && !user.isAdmin ? "profile" : tab;

  useEffect(() => {
    localStorage.setItem("golocal-active-tab", tab);
  }, [tab]);

  useEffect(() => {
    localStorage.setItem("golocal-saved", JSON.stringify(saved));
  }, [saved]);

  const categoryPlaces = useMemo(
    () => places.filter((place) => place.category === category),
    [places, category]
  );

  // Prefer live details over the copy stored when the place was saved.
  const savedPlaces = useMemo(
    () =>
      saved.map(
        (item) =>
          places.find((place) => place.id === item.id) || normalizePlace(item)
      ),
    [saved, places]
  );

  const query = search.trim().toLowerCase();
  const searchResults = query
    ? places
        .filter((place) =>
          [place.name, place.description, place.category].some((value) =>
            value.toLowerCase().includes(query)
          )
        )
        .slice(0, 10)
    : [];

  const selectPlace = useCallback((place) => {
    setSelectedPlace(place);
    setCategory(place.category);
    setSearch("");
    setTab("explore");
  }, []);

  const changeCategory = (name) => {
    setCategory(name);
    setSelectedPlace(null);
  };

  const closePlace = () => {
    setSelectedPlace(null);
    setResetMap((current) => current + 1);
  };

  const toggleSaved = (place) =>
    setSaved((current) =>
      current.some((item) => item.id === place.id)
        ? current.filter((item) => item.id !== place.id)
        : [...current, place]
    );

  const toggleNotifications = (isOpen) => {
    setShowNotifications(isOpen);
    if (!isOpen) {
      setNotifications((current) =>
        current.map((item) => ({ ...item, read: true }))
      );
    }
  };

  const finishOrder = () => {
    setOrderPlace(null);
    setTab("orders");
    const { noun } = getOrderType(orderPlace.category);
    notify("Order placed", `Your ${noun} at ${orderPlace.name} was placed.`);
  };

  const handleRemoveOrder = async (orderId) => {
    try {
      await removeOrder(orderId);
    } catch (error) {
      showError(error.message);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gray-50 dark:bg-gray-950">
      <div
        className={`fixed inset-0 overflow-hidden ${activeTab === "explore" ? "" : "invisible opacity-0"}`}
      >
        <Suspense fallback={null}>
          <MapView
            places={categoryPlaces}
            selectedPlace={selectedPlace}
            onPlaceSelect={selectPlace}
            onCardPositionChange={setCardPosition}
            position={position}
            locating={locating}
            onLocate={locate}
            resetMap={resetMap}
            darkMode={darkMode}
          />
        </Suspense>

        <div className="absolute left-0 right-0 top-0 z-40">
          <Header
            notifications={notifications}
            showNotifications={showNotifications}
            onToggleNotifications={toggleNotifications}
            onProfile={() => setTab("profile")}
            darkMode={darkMode}
            onToggleDarkMode={onToggleDarkMode}
          />
          <SearchBar
            search={search}
            setSearch={setSearch}
            results={searchResults}
            position={position}
            onSelectPlace={selectPlace}
          />
          <CategoryBar
            selectedCategory={category}
            setSelectedCategory={changeCategory}
          />
          <AIAssistant onSelectPlace={selectPlace} position={position} />
        </div>

        {/* Hidden while searching so it can't cover the results. */}
        {selectedPlace && cardPosition && !query && (
          <PlaceCard
            key={selectedPlace.id}
            place={selectedPlace}
            cardPosition={cardPosition}
            userPosition={position}
            isSaved={saved.some((item) => item.id === selectedPlace.id)}
            onSave={() => toggleSaved(selectedPlace)}
            onOrder={() => setOrderPlace(selectedPlace)}
            onClose={closePlace}
          />
        )}
      </div>

      {activeTab === "orders" && (
        <Orders orders={orders} onRemove={handleRemoveOrder} />
      )}

      {activeTab === "saved" && (
        <Saved
          places={savedPlaces}
          position={position}
          onRemove={toggleSaved}
          onSelect={selectPlace}
          onExplore={() => setTab("explore")}
        />
      )}

      {activeTab === "profile" && (
        <Profile
          user={user}
          savedCount={saved.length}
          orderCount={orders.length}
          darkMode={darkMode}
          onToggleDarkMode={onToggleDarkMode}
          onSaved={() => setTab("saved")}
          onOrders={() => setTab("orders")}
          onNotifications={() => {
            setTab("explore");
            toggleNotifications(true);
          }}
          onLocation={() => {
            setTab("explore");
            locate();
          }}
          onAdmin={() => setTab("admin")}
          onLogout={onLogout}
          onUserUpdate={onUserUpdate}
        />
      )}

      {activeTab === "admin" ? (
        <Suspense fallback={null}>
          <AdminRestaurants
            onBack={() => {
              refresh();
              setTab("profile");
            }}
          />
        </Suspense>
      ) : (
        <BottomNav activeTab={activeTab} setActiveTab={setTab} />
      )}

      {orderPlace && (
        <OrderPanel
          place={orderPlace}
          onClose={() => setOrderPlace(null)}
          onOrder={createOrder}
          onDone={finishOrder}
        />
      )}

      {toast && (
        <Toast key={toast.id} toast={toast} onClose={() => setToast(null)} />
      )}
    </div>
  );
}

export default Main;
