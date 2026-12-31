import { getCategory } from "../../lib/places";

const SIZES = {
  sm: { box: "h-11 w-11 rounded-xl", icon: 20 },
  md: { box: "h-14 w-14 rounded-2xl", icon: 25 },
};

function PlaceLogo({ place, size = "sm" }) {
  const category = getCategory(place.category);
  const Icon = category.icon;
  const { box, icon } = SIZES[size];

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden ${box} ${
        place.logo
          ? "border border-gray-100 bg-white dark:border-gray-700"
          : category.tile
      }`}
    >
      {place.logo ? (
        <img
          src={place.logo}
          alt=""
          className="h-4/5 w-4/5 object-contain"
        />
      ) : (
        <Icon size={icon} />
      )}
    </div>
  );
}

export default PlaceLogo;
