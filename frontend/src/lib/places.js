import { Car, Hotel, Package, Utensils } from "lucide-react";

import chowkingLogo from "../assets/logos/chowking.png";
import jollibeeLogo from "../assets/logos/jollibee.png";

export const CATEGORIES = [
  {
    name: "Food",
    icon: Utensils,
    color: "#f97316",
    heading: "Food near you",
    tile: "bg-orange-50 text-orange-500 dark:bg-orange-500/15 dark:text-orange-400",
    art: "from-orange-400 to-rose-500",
  },
  {
    name: "Hotels",
    icon: Hotel,
    color: "#8b5cf6",
    heading: "Places to stay",
    tile: "bg-violet-50 text-violet-500 dark:bg-violet-500/15 dark:text-violet-400",
    art: "from-violet-400 to-indigo-600",
  },
  {
    name: "Delivery",
    icon: Package,
    color: "#16a34a",
    heading: "Delivery services",
    tile: "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-400",
    art: "from-emerald-400 to-green-600",
  },
  {
    name: "Rides",
    icon: Car,
    color: "#2563eb",
    heading: "Get a ride",
    tile: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    art: "from-sky-400 to-blue-600",
  },
];

const BUNDLED_LOGOS = {
  Jollibee: jollibeeLogo,
  Chowking: chowkingLogo,
};

export const getCategory = (name) =>
  CATEGORIES.find((category) => category.name === name) || CATEGORIES[0];

export const normalizePlace = (place) => {
  const longitude = Number(place.longitude ?? place.lng);
  const latitude = Number(place.latitude ?? place.lat);

  return {
    ...place,
    category: place.category || "Food",
    description: place.description || "",
    logo: BUNDLED_LOGOS[place.name] || place.logo || "",
    coordinates:
      Number.isFinite(longitude) && Number.isFinite(latitude)
        ? [longitude, latitude]
        : place.coordinates || null,
  };
};

const toRadians = (degrees) => (degrees * Math.PI) / 180;

export const distanceKm = (from, to) => {
  if (!from || !to) return null;

  const [lng1, lat1] = from.map(toRadians);
  const [lng2, lat2] = to.map(toRadians);
  const a =
    Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2;

  return 6371 * 2 * Math.asin(Math.sqrt(a));
};

export const formatPrice = (value) =>
  `₱${Number(value).toLocaleString("en-PH")}`;

// "1.2 km · From ₱120": only the parts we actually have data for.
export const describePlace = (place, position) => {
  const distance = distanceKm(position, place.coordinates);
  const hasPrice = place.price !== null && place.price !== undefined;

  return [
    distance !== null && `${distance.toFixed(1)} km`,
    hasPrice && `From ${formatPrice(place.price)}`,
  ]
    .filter(Boolean)
    .join(" · ");
};

export const directionsUrl = ([longitude, latitude]) =>
  `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
