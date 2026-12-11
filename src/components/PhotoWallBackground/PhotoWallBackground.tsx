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

  // Background-image sized on width only: the wall never rescales when the page height changes.
  const style = {
    "--photo-wall-desktop": `url("${desktop.src}")`,
    "--photo-wall-tablet": `url("${tablet.src}")`,
    "--photo-wall-mobile": `url("${mobile.src}")`,
  } as React.CSSProperties;

  return (
    <div className="photo-wall-background" aria-hidden="true" style={style}>
      <div className="photo-wall-background__image" />
      <div className="photo-wall-background__scrim" />
    </div>
  );
};

export default PhotoWallBackground;
