import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import { assertCardWidthInRange } from "./cardSize";

export type CarouselProject = CollectionEntry<"projects"> & {
  data: Extract<CollectionEntry<"projects">["data"], { placement: "carousel" }>;
};

export type AsideProject = CollectionEntry<"projects"> & {
  data: Extract<CollectionEntry<"projects">["data"], { placement: "aside" }>;
};

export async function getBio() {
  const bio = await getEntry("bio", "index");
  if (!bio) throw new Error("Missing src/content/bio/index.md");
  return bio;
}

export async function getCarouselProjects(): Promise<CarouselProject[]> {
  const projects = await getCollection(
    "projects",
    (entry): entry is CarouselProject =>
      !entry.data.draft && entry.data.placement === "carousel",
  );
  const sorted = projects.sort((a, b) => a.data.order - b.data.order);
  for (const project of sorted) {
    assertCardWidthInRange(
      project.id,
      project.data.cover.width / project.data.cover.height,
    );
  }
  return sorted;
}

export async function getAsideProjects(): Promise<AsideProject[]> {
  const projects = await getCollection(
    "projects",
    (entry): entry is AsideProject =>
      !entry.data.draft && entry.data.placement === "aside",
  );
  return projects.sort((a, b) => a.data.order - b.data.order);
}
