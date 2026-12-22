// Temporary sample content. Replace with Harsh's real photos, messages and recordings.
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

export const images = {
  cake,
  table,
  road,
  chai,
  rooftop,
  beach,
  desk,
  street,
  balloons,
  sparkler,
  film,
  cafe,
};

export type Memory = {
  src: string;
  alt: string;
  caption: string;
  when: string;
  aspect: string;
};

export const memories: Memory[] = [
  { src: rooftop, alt: "Friends sitting on a rooftop at dusk under string lights", caption: "the terrace that heard everything", when: "Some monsoon", aspect: "aspect-[4/5]" },
  { src: chai, alt: "Two glasses of chai on a tea stall ledge", caption: "cutting chai, 6 a.m., no sleep", when: "Too early", aspect: "aspect-square" },
  { src: road, alt: "A hand out of a car window on a highway at golden hour", caption: "“are we lost?” — “no.” (we were)", when: "The long drive", aspect: "aspect-[3/2]" },
  { src: cake, alt: "A chocolate birthday cake with lit candles", caption: "the year the cake leaned left", when: "A birthday ago", aspect: "aspect-[4/5]" },
  { src: street, alt: "A night street with a parked scooter and warm lights", caption: "midnight, one scooter, three people", when: "Late", aspect: "aspect-[3/2]" },
  { src: sparkler, alt: "Hands holding a lit sparkler at night", caption: "make a wish, quickly", when: "Diwali-ish", aspect: "aspect-square" },
  { src: beach, alt: "A man walking along a beach at sunset, seen from behind", caption: "he said five minutes. it was an hour.", when: "By the sea", aspect: "aspect-[4/5]" },
  { src: table, alt: "Friends laughing around a crowded dinner table", caption: "nobody remembers the joke", when: "Dinner no. 400", aspect: "aspect-[3/2]" },
  { src: desk, alt: "A film camera, cassettes and prints on a wooden desk", caption: "his desk, exactly as chaotic as him", when: "Always", aspect: "aspect-square" },
  { src: balloons, alt: "Bronze and cream balloons against a dark wall", caption: "the morning after", when: "Last year", aspect: "aspect-[4/5]" },
  { src: cafe, alt: "Two coffee cups by a rainy cafe window", caption: "rain outside, plans inside", when: "A slow Sunday", aspect: "aspect-[3/2]" },
  { src: film, alt: "A projector beam in a dark living room", caption: "movie night, volume up", when: "Every winter", aspect: "aspect-[16/9]" },
];

export type GuestNote = { from: string; relation: string; text: string };

export const guestNotes: GuestNote[] = [
  { from: "Aanya", relation: "partner in crime", text: "You make ordinary Tuesdays feel like the last day of school. Never stop being the person who says “one more round”." },
  { from: "Kabir", relation: "flatmate, survivor", text: "Three years of your alarm clock and I still showed up. That's love. Happy birthday, brother." },
  { from: "Meher", relation: "college", text: "You once walked forty minutes in the rain to return my umbrella. Think about that. I do." },
  { from: "Ma", relation: "the original fan", text: "My boy. Eat properly, sleep on time, and call me before I have to call you. Stay blessed always." },
  { from: "Rohan", relation: "football, Sundays", text: "Worst left foot in the city, best heart on the pitch. Many more years of both." },
  { from: "Ishita", relation: "work wife", text: "Thank you for every coffee you pretended was “on the way”. This year's cake is on me." },
];

export const guestPhotos = [
  { src: table, alt: "Friends laughing around a dinner table", caption: "from Kabir — proof it happened", aspect: "aspect-[3/2]" },
  { src: sparkler, alt: "Hands holding a sparkler", caption: "from Meher — you nearly burnt my sleeve", aspect: "aspect-square" },
  { src: road, alt: "A hand out of a car window", caption: "from Aanya — your hand, my playlist", aspect: "aspect-[3/2]" },
  { src: balloons, alt: "Balloons against a dark wall", caption: "from Ishita — office surprise, take two", aspect: "aspect-[4/5]" },
];

export const letters = [
  {
    from: "Aanya",
    title: "On being impossible to stay mad at",
    body: "Believe me, I have tried. Genuinely. I've rehearsed speeches in the lift. And then you show up with that grin and a samosa, and the whole case collapses. Here's to another year of you winning arguments you were wrong about.",
  },
  {
    from: "Dev",
    title: "A formal note of appreciation",
    body: "For the 2 a.m. airport pickup. For the spare key. For never once mentioning the karaoke incident. You are the most dependable chaos I know.",
  },
  {
    from: "Tanvi",
    title: "Little things I noticed",
    body: "You remember everyone's coffee order. You hold doors a second too long. You hum when you're happy and you don't know you do it. Please never find out.",
  },
];

export const wishes = [
  { from: "Rohan", text: "More goals. Any goals, really." },
  { from: "Meher", text: "A year so good you forget to post about it." },
  { from: "Kabir", text: "May your alarm finally learn silence." },
  { from: "Ma", text: "Health, peace, and a proper breakfast." },
  { from: "Ishita", text: "The window seat. Every single time." },
];

export const voiceNotes = [
  { from: "Ma", title: "The one where she sings", length: "1:12" },
  { from: "Kabir", title: "Recorded in an auto, apologies", length: "0:48" },
  { from: "Aanya", title: "Don't play this in public", length: "2:05" },
];
