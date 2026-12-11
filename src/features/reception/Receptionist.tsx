import { useEffect, useRef, useState } from "react";
import { RECEPTIONIST_IMAGE, RECEPTIONIST_NAME } from "./config";

export function Receptionist() {
  const imageRef = useRef<HTMLImageElement>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const img = imageRef.current;
    if (img && img.complete && img.naturalWidth === 0) setMissing(true);
  }, []);

  if (missing) {
    return (
      <div className="receptionist-missing">
        Add your receptionist image at public{RECEPTIONIST_IMAGE}
      </div>
    );
  }

  return (
    <img
      ref={imageRef}
      className="receptionist-img"
      src={RECEPTIONIST_IMAGE}
      alt={`${RECEPTIONIST_NAME}, the guild receptionist`}
      onError={() => setMissing(true)}
    />
  );
}
