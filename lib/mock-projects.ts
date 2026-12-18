import type { Project } from "@/types/project";

/** Placeholder data until projects are persisted. */
export const MOCK_PROJECTS: Project[] = [
  {
    id: "p1",
    name: "Payments Platform",
    slug: "payments-platform",
    isOwned: true,
  },
  { id: "p2", name: "Realtime Chat", slug: "realtime-chat", isOwned: true },
  { id: "p3", name: "Data Pipeline", slug: "data-pipeline", isOwned: true },
  { id: "p4", name: "Mobile Backend", slug: "mobile-backend", isOwned: false },
  { id: "p5", name: "Search Service", slug: "search-service", isOwned: false },
];
