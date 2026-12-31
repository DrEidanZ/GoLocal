import { useEffect, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LocateFixed, Minus, Navigation, Plus } from "lucide-react";
import * as maptilersdk from "@maptiler/sdk";
import "@maptiler/sdk/dist/maptiler-sdk.css";

import { getCategory } from "../../lib/places";

const CEBU_CITY = [123.8854, 10.3157];
const CITY_ZOOM = 13;
const PLACE_ZOOM = 16;

maptilersdk.config.apiKey = "0Ou1wc3v64cLkxstebAo";

const getMapStyle = (darkMode) =>
  `https://api.maptiler.com/maps/${
    darkMode ? "streets-v2-dark" : "streets-v2"
  }/style.json`;

// Text and URLs are set as properties, never as HTML, so a place's name or
// logo can't inject markup into the page.
const createPin = (place, onClick) => {
  const { icon: Icon, color } = getCategory(place.category);
  const root = document.createElement("div");
  const pin = document.createElement("button");

  pin.type = "button";
  pin.className = "place-pin";
  pin.style.setProperty("--pin-color", color);
  pin.setAttribute("aria-label", place.name);
  pin.title = place.name;

  if (place.logo) {
    const image = document.createElement("img");
    image.src = place.logo;
    image.alt = "";
    pin.classList.add("has-logo");
    pin.append(image);
  } else {
    pin.innerHTML = renderToStaticMarkup(<Icon size={19} strokeWidth={2.4} />);
  }

  pin.addEventListener("click", onClick);
  root.append(pin);
  return { root, pin };
};

const controlClass =
  "flex h-11 w-11 items-center justify-center bg-white text-gray-700 transition hover:text-blue-600 active:scale-90 dark:bg-gray-900 dark:text-gray-200 dark:hover:text-blue-400";

function MapView({
  places,
  selectedPlace,
  onPlaceSelect,
  position,
  setPosition,
  resetMap,
  darkMode,
}) {
  const container = useRef(null);
  const map = useRef(null);
  const pins = useRef(new Map());
  const userMarker = useRef(null);
  const currentStyle = useRef(getMapStyle(darkMode));

  const [isAway, setIsAway] = useState(false);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState("");

  const selectedId = selectedPlace?.id;

  useEffect(() => {
    const instance = new maptilersdk.Map({
      container: container.current,
      style: currentStyle.current,
      center: CEBU_CITY,
      zoom: CITY_ZOOM,
      navigationControl: false,
      geolocateControl: false,
      fullscreenControl: false,
      scaleControl: false,
    });

    map.current = instance;

    instance.on("moveend", () => {
      const center = instance.getCenter();
      setIsAway(
        Math.abs(center.lng - CEBU_CITY[0]) > 0.002 ||
          Math.abs(center.lat - CEBU_CITY[1]) > 0.002 ||
          Math.abs(instance.getZoom() - CITY_ZOOM) > 0.15
      );
    });

    return () => {
      map.current = null;
      userMarker.current = null;
      instance.remove();
    };
  }, []);

  useEffect(() => {
    const style = getMapStyle(darkMode);
    if (style === currentStyle.current) return;

    currentStyle.current = style;
    map.current?.setStyle(style);
  }, [darkMode]);

  useEffect(() => {
    const currentPins = pins.current;

    places.forEach((place) => {
      const { root, pin } = createPin(place, () => onPlaceSelect(place));
      const marker = new maptilersdk.Marker({ element: root })
        .setLngLat(place.coordinates)
        .addTo(map.current);

      currentPins.set(place.id, { marker, pin });
    });

    return () => {
      currentPins.forEach(({ marker }) => marker.remove());
      currentPins.clear();
    };
  }, [places, onPlaceSelect]);

  useEffect(() => {
    pins.current.forEach(({ marker, pin }, id) => {
      const isSelected = id === selectedId;
      pin.classList.toggle("is-selected", isSelected);
      marker.getElement().style.zIndex = isSelected ? "2" : "1";
    });
  }, [selectedId, places]);

  useEffect(() => {
    if (!selectedPlace) return;

    map.current?.flyTo({
      center: selectedPlace.coordinates,
      zoom: PLACE_ZOOM,
      duration: 900,
    });
  }, [selectedPlace]);

  useEffect(() => {
    if (!position) return;

    if (!userMarker.current) {
      const element = document.createElement("div");
      element.className = "user-pin";
      userMarker.current = new maptilersdk.Marker({ element });
    }

    userMarker.current.setLngLat(position).addTo(map.current);
  }, [position]);

  const recenter = () =>
    map.current?.flyTo({ center: CEBU_CITY, zoom: CITY_ZOOM, duration: 700 });

  useEffect(() => {
    if (resetMap) recenter();
  }, [resetMap]);

  useEffect(() => {
    if (!notice) return undefined;

    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const locateUser = () => {
    if (!navigator.geolocation) {
      setNotice("This device doesn't support location.");
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const coordinates = [coords.longitude, coords.latitude];
        setLocating(false);
        setPosition(coordinates);
        map.current?.flyTo({ center: coordinates, zoom: 15, duration: 900 });
      },
      (error) => {
        setLocating(false);
        setNotice(
          error.code === 1
            ? "Allow location access to see places near you."
            : "We couldn't find your location. Please try again."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="absolute inset-0">
      <div ref={container} className="h-full w-full" />

      <div className="absolute bottom-[316px] right-4 z-30 flex flex-col items-end gap-2 md:bottom-6">
        {isAway && (
          <button
            type="button"
            onClick={recenter}
            className={`${controlClass} animate-fade rounded-2xl shadow-lg`}
            aria-label="Back to city view"
          >
            <Navigation size={19} />
          </button>
        )}

        <div className="hidden overflow-hidden rounded-2xl shadow-lg md:block">
          <button
            type="button"
            onClick={() => map.current?.zoomIn()}
            className={controlClass}
            aria-label="Zoom in"
          >
            <Plus size={20} />
          </button>
          <button
            type="button"
            onClick={() => map.current?.zoomOut()}
            className={controlClass}
            aria-label="Zoom out"
          >
            <Minus size={20} />
          </button>
        </div>

        <button
          type="button"
          onClick={locateUser}
          disabled={locating}
          className={`${controlClass} rounded-2xl shadow-lg`}
          aria-label="Show my location"
        >
          <LocateFixed size={20} className={locating ? "animate-pulse" : ""} />
        </button>
      </div>

      {notice && (
        <p
          role="status"
          className="animate-rise absolute bottom-[316px] left-4 right-20 z-30 rounded-2xl bg-gray-900 px-4 py-3 text-sm font-medium text-white shadow-lg md:bottom-6 md:left-auto md:right-20 md:w-80"
        >
          {notice}
        </p>
      )}
    </div>
  );
}

export default MapView;
