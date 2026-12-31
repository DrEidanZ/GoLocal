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
    pin.append(image);
  } else {
    pin.innerHTML = renderToStaticMarkup(<Icon size={21} strokeWidth={2.3} />);
  }

  root.append(pin);
  root.addEventListener("click", onClick);
  return { root, pin };
};

const zoomButtonClass =
  "flex h-11 w-11 items-center justify-center text-gray-700 transition-all duration-150 hover:bg-blue-50 hover:text-blue-600 active:scale-90 dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-blue-400";

const roundButtonClass =
  "absolute bottom-[155px] z-30 flex h-12 w-12 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-700 shadow-lg transition-all duration-200 hover:scale-105 hover:text-blue-600 hover:shadow-xl active:scale-90 sm:bottom-28 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200";

function MapView({
  places,
  selectedPlace,
  onPlaceSelect,
  onCardPositionChange,
  position,
  locating,
  onLocate,
  resetMap,
  darkMode,
}) {
  const container = useRef(null);
  const map = useRef(null);
  const pins = useRef(new Map());
  const userMarker = useRef(null);
  const currentStyle = useRef(getMapStyle(darkMode));

  const [isAway, setIsAway] = useState(false);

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
      const marker = new maptilersdk.Marker({
        element: root,
        anchor: "bottom",
      })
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
    const instance = map.current;
    if (!selectedPlace || !instance) return undefined;

    // The place card floats above its pin, so it follows every map movement.
    const updateCardPosition = () => {
      const { x, y } = instance.project(selectedPlace.coordinates);
      onCardPositionChange({ x, y });
    };

    updateCardPosition();
    instance.on("move", updateCardPosition);
    instance.on("resize", updateCardPosition);
    instance.flyTo({
      center: selectedPlace.coordinates,
      zoom: PLACE_ZOOM,
      duration: 1000,
    });

    return () => {
      instance.off("move", updateCardPosition);
      instance.off("resize", updateCardPosition);
    };
  }, [selectedPlace, onCardPositionChange]);

  useEffect(() => {
    if (!position) return;

    if (!userMarker.current) {
      const element = document.createElement("div");
      element.className = "user-pin";
      userMarker.current = new maptilersdk.Marker({ element });
    }

    userMarker.current.setLngLat(position).addTo(map.current);
    map.current.flyTo({ center: position, zoom: PLACE_ZOOM, duration: 1000 });
  }, [position]);

  const recenter = () =>
    map.current?.flyTo({ center: CEBU_CITY, zoom: CITY_ZOOM, duration: 700 });

  useEffect(() => {
    if (resetMap) recenter();
  }, [resetMap]);

  return (
    <div className="absolute inset-0 h-full w-full">
      <div ref={container} className="h-full w-full" />

      <div className="absolute bottom-[225px] right-4 z-30 flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg sm:bottom-40 dark:border-gray-700 dark:bg-gray-900">
        <button
          type="button"
          onClick={() => map.current?.zoomIn({ duration: 250 })}
          className={zoomButtonClass}
          aria-label="Zoom in"
        >
          <Plus size={21} strokeWidth={2.2} />
        </button>
        <div className="mx-2 border-t border-gray-100 dark:border-gray-700" />
        <button
          type="button"
          onClick={() => map.current?.zoomOut({ duration: 250 })}
          className={zoomButtonClass}
          aria-label="Zoom out"
        >
          <Minus size={21} strokeWidth={2.2} />
        </button>
      </div>

      <button
        type="button"
        onClick={recenter}
        className={`left-4 ${roundButtonClass} ${
          isAway ? "" : "pointer-events-none scale-75 opacity-0"
        }`}
        aria-label="Recenter map"
      >
        <Navigation size={21} strokeWidth={2.2} />
      </button>

      <button
        type="button"
        onClick={onLocate}
        disabled={locating}
        className={`right-4 ${roundButtonClass} ${
          position ? "text-blue-600 dark:text-blue-400" : ""
        }`}
        aria-label="Locate me"
      >
        <LocateFixed
          size={22}
          strokeWidth={2.2}
          className={locating ? "animate-spin text-blue-500" : ""}
        />
      </button>
    </div>
  );
}

export default MapView;
