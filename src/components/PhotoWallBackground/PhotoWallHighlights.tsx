import React from "react";
import { photoWallImages } from "../../data/photoWallImages";
import "./PhotoWallHighlights.scss";

const highlightConfig = [
  {
    match: "photo-wall-slalom-056",
    title: "Pat B",
    position: "pat-b",
  },
  {
    match: "photo-wall-heliu-036",
    title: "Hysta",
    position: "hysta",
  },
  {
    match: "photo-wall-heliu-031",
    title: "Nosferatu",
    position: "nosferatu",
  },
  {
    match: "photo-wall-mathis-027",
    title: "Rebelion",
    position: "rebelion",
  },
  {
    match: "photo-wall-final-028",
    title: "Geck-o & Mish",
    position: "gecko-mish",
  },
];

const highlightedPhotos = highlightConfig
  .map((highlight) => {
    const image = photoWallImages.find(
      (photo) =>
        photo.fileName.includes(highlight.match) || photo.publicId.includes(highlight.match)
    );

    if (!image) {
      return null;
    }

    return {
      ...highlight,
      src: image.src,
    };
  })
  .filter(Boolean) as Array<(typeof highlightConfig)[number] & { src: string }>;

const PhotoWallHighlights: React.FC = () => {
  if (highlightedPhotos.length === 0) {
    return null;
  }

  return (
    <div className="photo-wall-highlights" aria-hidden="true">
      {highlightedPhotos.map((photo) => (
        <div
          key={photo.match}
          className={`photo-wall-highlights__card photo-wall-highlights__card--${photo.position}`}
        >
          <img src={photo.src} alt="" decoding="async" draggable={false} />
          <span className="photo-wall-highlights__label">{photo.title}</span>
        </div>
      ))}
    </div>
  );
};

export default PhotoWallHighlights;
