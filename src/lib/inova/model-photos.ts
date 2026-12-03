export const modelPhotoViews = [
  { field: "photo_front", title: "1. Frente a 45°", hint: "Mostre a frente e um pouco da parte de cima." },
  { field: "photo_top", title: "2. De cima", hint: "Deixe o prato inteiro no quadro, sem cortar a louça." },
  { field: "photo_other", title: "3. Lado oposto a 45°", hint: "Dê a volta no prato, sem mover a louça nem trocar a luz." },
] as const;

// Three images and multipart overhead must fit the site's 5 MB request limit.
export const MODEL_PHOTO_MAX_BYTES = 1_250_000;
