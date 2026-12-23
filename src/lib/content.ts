// The starter photographs that ship with the site. Everything else (text, photos, letters,
// recordings) lives in the database and is edited at /admin.
import cake from "@/assets/m-cake.jpg";
import table from "@/assets/m-table.jpg";
import road from "@/assets/m-road.jpg";
import chai from "@/assets/m-chai.jpg";
import rooftop from "@/assets/m-rooftop.jpg";
import beach from "@/assets/m-beach.jpg";
import desk from "@/assets/m-desk.jpg";
import street from "@/assets/m-street.jpg";
import balloons from "@/assets/m-balloons.jpg";
import sparkler from "@/assets/m-sparkler.jpg";
import film from "@/assets/m-film.jpg";
import cafe from "@/assets/m-cafe.jpg";

/** Database storage path -> bundled file, so the starter photos need no upload. */
export const bundledPhotos: Record<string, string> = {
  "photos/m-cake.jpg": cake,
  "photos/m-table.jpg": table,
  "photos/m-road.jpg": road,
  "photos/m-chai.jpg": chai,
  "photos/m-rooftop.jpg": rooftop,
  "photos/m-beach.jpg": beach,
  "photos/m-desk.jpg": desk,
  "photos/m-street.jpg": street,
  "photos/m-balloons.jpg": balloons,
  "photos/m-sparkler.jpg": sparkler,
  "photos/m-film.jpg": film,
  "photos/m-cafe.jpg": cafe,
};

export const filmPlaceholder = film;
