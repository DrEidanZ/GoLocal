import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";

import { useOrders } from "../hooks/useOrders";
import { useRestaurants } from "../hooks/useRestaurants";
import { normalizePlace } from "../lib/places";
import { readStoredJSON } from "../lib/storage";
import CategoryBar from "./categories/CategoryBar";
import BottomNav from "./layout/BottomNav";
import Header from "./layout/Header";
import OrderPanel from "./orders/OrderPanel";
import Orders from "./orders/Orders";
import PlaceCard from "./places/PlaceCard";
import PlaceList from "./places/PlaceList";
import Profile from "./profile/Profile";
import Saved from "./profile/Saved";
import AIAssistant from "./search/AIAssistant";
import SearchBar from "./search/SearchBar";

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

function Main({ user, onLogout, onUserUpdate, darkMode, onToggleDarkMode }) {
  const [tab, setTab] = useState(readStoredTab);
  const [category, setCategory] = useState("Food");
  const [search, setSearch] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [orderPlace, setOrderPlace] = useState(null);
  const [position, setPosition] = useState(null);
  const [resetMap, setResetMap] = useState(0);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [saved, setSaved] = useState(readSavedPlaces);
  const [notifications, setNotifications] = useState([]);

  const { places, status, refresh } = useRestaurants();
  const { orders, createOrder, removeOrder } = useOrders(places, onLogout);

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
  const savedIds = useMemo(() => new Set(saved.map(({ id }) => id)), [saved]);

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

  const notify = (message, type = "success") =>
    setNotifications((current) => [
      { id: crypto.randomUUID?.() ?? `${Date.now()}`, message, type, read: false },
      ...current,
    ]);

  const handleOrder = async (place, quantity) => {
    await createOrder(place, quantity);
    notify(`Order placed at ${place.name}.`);
  };

  const handleRemoveOrder = async (orderId) => {
    try {
      await removeOrder(orderId);
    } catch (error) {
      notify(error.message, "error");
    }
  };

  return (
    <>
      <div className={`fixed inset-0 ${activeTab === "explore" ? "" : "invisible"}`}>
        <Suspense fallback={null}>
          <MapView
            places={categoryPlaces}
            selectedPlace={selectedPlace}
            onPlaceSelect={selectPlace}
            position={position}
            setPosition={setPosition}
            resetMap={resetMap}
            darkMode={darkMode}
          />
        </Suspense>

        <div className="pointer-events-none absolute inset-0 z-40 flex flex-col justify-between pb-[76px] md:inset-y-4 md:left-4 md:right-auto md:w-[400px] md:justify-start md:gap-3 md:pb-0">
          <div className="pointer-events-auto relative z-10 rounded-b-3xl bg-white shadow-xl md:rounded-3xl dark:bg-gray-900">
            <div className="space-y-4 bg-gradient-to-br from-blue-600 to-cyan-500 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] md:rounded-t-3xl dark:from-blue-800 dark:to-cyan-800">
              <Header
                user={user}
                notifications={notifications}
                onNotificationsRead={() =>
                  setNotifications((current) =>
                    current.map((item) => ({ ...item, read: true }))
                  )
                }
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
                onAskAI={() => setAssistantOpen(true)}
              />
            </div>
            <div className="p-2">
              <CategoryBar
                selectedCategory={category}
                setSelectedCategory={changeCategory}
              />
            </div>
          </div>

          <div className="pointer-events-auto min-h-0">
            {selectedPlace ? (
              <PlaceCard
                key={selectedPlace.id}
                place={selectedPlace}
                position={position}
                isSaved={savedIds.has(selectedPlace.id)}
                onSave={() => toggleSaved(selectedPlace)}
                onOrder={() => setOrderPlace(selectedPlace)}
                onClose={closePlace}
              />
            ) : (
              <PlaceList
                key={category}
                category={category}
                places={categoryPlaces}
                status={status}
                position={position}
                savedIds={savedIds}
                onSelect={selectPlace}
                onToggleSaved={toggleSaved}
              />
            )}
          </div>
        </div>
      </div>

      {activeTab === "orders" && (
        <Orders
          orders={orders}
          onRemove={handleRemoveOrder}
          onExplore={() => setTab("explore")}
        />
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
          onOrder={handleOrder}
          onDone={() => {
            setOrderPlace(null);
            setTab("orders");
          }}
        />
      )}

      {assistantOpen && (
        <AIAssistant
          messages={chatMessages}
          setMessages={setChatMessages}
          onClose={() => setAssistantOpen(false)}
          onSelectPlace={(place) => {
            setAssistantOpen(false);
            selectPlace(place);
          }}
          position={position}
        />
      )}
    </>
  );
}

export default Main;
