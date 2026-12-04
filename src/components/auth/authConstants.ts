/** Where the user lands after login / signup (leaderboard + game). Change this one line to your real route. */
export const AUTH_REDIRECT_ROUTE = "/";

/* Images inside public/images (served as /images/...). If an extension differs, edit it here only. */
export const IMG_BACKGROUND = "/images/logsinback.png";
export const IMG_PERPRUN_LOGO = "/images/proprun.png";
export const IMG_FLAME_LOGO = "/images/loginlogo.png";


/** 21 avatars: public/images/avatars/avatar-01.png ... avatar-21.png (same files as the main project). */
export const AVATAR_DIR = "/images/avatars";
export const AVATARS = Array.from(
  { length: 21 },
  (_, i) => `${AVATAR_DIR}/avatar-${String(i + 1).padStart(2, "0")}.png`,
);