import { describe, expect, it } from "vitest";

import { collections } from "@/admin/collections";
import { problemWith, tidy } from "@/admin/fields";
import { findScreen, screenGroups } from "@/admin/screens";
import { sectionFields } from "@/admin/section-fields";
import { lengthLabel } from "@/admin/uploads";
import {
  closestShape,
  embedUrl,
  mediaUrl,
  parseVideoLink,
  sealLetter,
  type Media,
} from "@/lib/site";

const media = (patch: Partial<Media>): Media => ({
  kind: "image",
  bucket: "media",
  storage_path: null,
  external_url: null,
  embed_provider: null,
  alt_text: "",
  width: null,
  height: null,
  duration_seconds: null,
  poster_media_id: null,
  ...patch,
});

describe("video links", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3", "dQw4w9WgXcQ"],
    ["https://m.youtube.com/watch?app=desktop&v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?si=x", "dQw4w9WgXcQ"],
    ["https://youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ])("reads %s", (link, id) => {
    expect(parseVideoLink(link)).toEqual({ provider: "youtube", id });
  });

  it("keeps the private hash of an unlisted Vimeo video", () => {
    expect(parseVideoLink("https://vimeo.com/123456789/ab12cd34ef")).toEqual({
      provider: "vimeo",
      id: "123456789",
      hash: "ab12cd34ef",
    });
    expect(
      embedUrl(media({ kind: "embed", external_url: "https://vimeo.com/123456789/ab12cd34ef" })),
    ).toContain("h=ab12cd34ef");
  });

  it("refuses other addresses", () => {
    expect(parseVideoLink("https://example.com/video")).toBeNull();
    expect(embedUrl(media({ kind: "embed", external_url: "javascript:alert(1)" }))).toBeNull();
  });
});

describe("media", () => {
  it("serves starter photos from the bundle and uploads from storage", () => {
    expect(mediaUrl(media({ storage_path: "photos/m-cake.jpg" }))).not.toContain("/storage/");
    expect(mediaUrl(media({ storage_path: "photos/abc.jpg" }))).toMatch(
      /\/storage\/v1\/object\/public\/media\/photos\/abc\.jpg$/,
    );
    expect(mediaUrl(undefined)).toBeNull();
  });

  it("picks the closest frame shape", () => {
    expect(closestShape(3000, 4000)).toBe("aspect-[4/5]");
    expect(closestShape(1000, 1000)).toBe("aspect-square");
    expect(closestShape(4000, 3000)).toBe("aspect-[3/2]");
    expect(closestShape(1920, 1080)).toBe("aspect-[16/9]");
  });

  it("formats recording lengths", () => {
    expect(lengthLabel(72.4)).toBe("1:12");
    expect(lengthLabel(null)).toBe("");
  });
});

describe("editor forms", () => {
  it("asks for required fields", () => {
    const { fields } = collections.letters;
    expect(problemWith(fields, { author_name: " ", body: "x" })).toBe("From can't be empty.");
    expect(problemWith(fields, { author_name: "Ma", body: "x" })).toBeNull();
  });

  it("drops blank and repeated lines from lists", () => {
    expect(
      tidy([{ name: "options", label: "", type: "lines" }], { options: ["Ma", " ", "Ma ", "Dev"] }),
    ).toEqual({ options: ["Ma", "Dev"] });
  });
});

describe("dashboard screens", () => {
  it("have unique addresses and fall back to the overview", () => {
    const tabs = screenGroups.flatMap((g) => g.screens.map((s) => s.tab));
    expect(new Set(tabs).size).toBe(tabs.length);
    expect(findScreen("names").label).toBe("Names");
    expect(findScreen("nope").tab).toBe("overview");
  });

  it("never show the same field twice in one form", () => {
    for (const [type, fields] of Object.entries(sectionFields)) {
      const names = fields.map((f) => f.name);
      expect(new Set(names).size, type).toBe(names.length);
    }
  });
});

describe("wax seals", () => {
  it("use the birthday person's initial unless a letter is set", () => {
    expect(sealLetter({}, { person_name: "riya" })).toBe("R");
    expect(sealLetter({ seal_letter: "Z" }, { person_name: "Riya" })).toBe("Z");
  });
});
