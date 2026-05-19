export type PhotoWallComposite = {
  variant: "desktop" | "tablet" | "mobile";
  publicId: string;
  width: number;
  height: number;
  bytes: number;
  src: string;
};

export const photoWallComposites = [
  {
    variant: "mobile",
    publicId: "mercilille-photo-wall-composites/photo-wall-composite-mobile",
    width: 980,
    height: 6974,
    bytes: 768644,
    src: "https://res.cloudinary.com/dkopgsetb/image/upload/f_auto/q_auto:good/c_limit,w_980/v1779165437/mercilille-photo-wall-composites/photo-wall-composite-mobile",
  },
  {
    variant: "tablet",
    publicId: "mercilille-photo-wall-composites/photo-wall-composite-tablet",
    width: 1500,
    height: 7136,
    bytes: 1203625,
    src: "https://res.cloudinary.com/dkopgsetb/image/upload/f_auto/q_auto:good/c_limit,w_1500/v1779165439/mercilille-photo-wall-composites/photo-wall-composite-tablet",
  },
  {
    variant: "desktop",
    publicId: "mercilille-photo-wall-composites/photo-wall-composite-desktop",
    width: 2200,
    height: 5788,
    bytes: 1411227,
    src: "https://res.cloudinary.com/dkopgsetb/image/upload/f_auto/q_auto:good/c_limit,w_2200/v1779165436/mercilille-photo-wall-composites/photo-wall-composite-desktop",
  },
] satisfies PhotoWallComposite[];
