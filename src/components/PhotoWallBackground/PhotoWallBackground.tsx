import React from "react";
import { photoWallComposites } from "../../data/photoWallComposites";
import "./PhotoWallBackground.scss";

const getComposite = (variant: "desktop" | "tablet" | "mobile") =>
  photoWallComposites.find((composite) => composite.variant === variant);

const PhotoWallBackground: React.FC = () => {
  const desktop = getComposite("desktop");
  const tablet = getComposite("tablet");
  const mobile = getComposite("mobile");

  if (!desktop || !tablet || !mobile) {
    return null;
  }

  return (
    <div className="photo-wall-background" aria-hidden="true">
      <picture className="photo-wall-background__picture">
        <source media="(max-width: 767px)" srcSet={mobile.src} />
        <source media="(max-width: 1279px)" srcSet={tablet.src} />
        <img
          className="photo-wall-background__image"
          src={desktop.src}
          alt=""
          decoding="async"
          draggable={false}
          loading="eager"
        />
      </picture>
      <div className="photo-wall-background__scrim" />
    </div>
  );
};

export default PhotoWallBackground;
