import type { Metric } from "../types/portfolio";

export const METRICS: Metric[] = [
  {
    id: "commits",
    kind: "counter",
    value: 1400,
    prefix: "~",
    label: { id: "Total commit pribadi", en: "Personal commits" },
    context: { id: "2026, di 17 repo", en: "2026, across 17 repositories" },
  },
  {
    id: "repos",
    kind: "counter",
    value: 17,
    label: { id: "Repo dikerjakan", en: "Repositories" },
    context: { id: "6 domain di Bluebird Group", en: "6 domains at Bluebird Group" },
  },
  {
    id: "libraries",
    kind: "counter",
    value: 6,
    label: { id: "Library dipublikasikan", en: "Libraries published" },
    context: {
      id: "Ke registry internal (@area-management, @iam, @finance)",
      en: "To the internal registry (@area-management, @iam, @finance)",
    },
  },
  {
    id: "tests",
    kind: "counter",
    value: 4458,
    label: { id: "Test lulus", en: "Passing tests" },
    context: { id: "Web Reservasi Bluebird", en: "Bluebird Reservation Web" },
  },
  {
    id: "area-commits",
    kind: "counter",
    value: 601,
    label: { id: "Commit Area Management", en: "Area Management commits" },
    context: { id: "Di 3 repo", en: "Across 3 repositories" },
  },
  {
    id: "billing-time",
    kind: "text",
    text: { id: "30–40%", en: "30–40%" },
    label: { id: "Waktu pemrosesan tagihan berkurang", en: "Billing processing time reduced" },
    context: {
      id: "Tagihan & pembayaran, Telkom Indonesia",
      en: "Billing & payments, Telkom Indonesia",
    },
  },
  {
    id: "ui-defects",
    kind: "text",
    text: { id: ">80%", en: ">80%" },
    label: { id: "Cacat UI berkurang", en: "UI defects reduced" },
    context: {
      id: "Jest/Enzyme dan Storybook, Telkom Indonesia",
      en: "Jest/Enzyme and Storybook, Telkom Indonesia",
    },
  },
  {
    id: "lighthouse",
    kind: "text",
    text: { id: "15–25 poin", en: "15–25 pts" },
    label: { id: "Kenaikan skor Lighthouse", en: "Lighthouse score increase" },
    context: {
      id: "Landing page & PDP, SALT Indonesia",
      en: "Landing pages & PDPs, SALT Indonesia",
    },
  },
];
