import { useState } from "react";

export function useUserLocation(onError) {
  const [position, setPosition] = useState(null);
  const [locating, setLocating] = useState(false);

  const locate = () => {
    if (!navigator.geolocation) {
      onError("Your device does not support location services.");
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        setPosition([coords.longitude, coords.latitude]);
      },
      (error) => {
        setLocating(false);
        onError(
          error.code === 1
            ? "Please allow GoLocal to access your location."
            : "We couldn't get your location. Please try again."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return { position, locating, locate };
}
