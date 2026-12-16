/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { EventItem } from "@/types/event";
import { useState, useEffect } from "react";
import { Calendar, Heart, Users, Star } from "lucide-react";

function formatDateRange(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return s.toDateString() === e.toDateString()
    ? s.toLocaleDateString(undefined, opts)
    : `${s.toLocaleDateString(undefined, opts)} - ${e.toLocaleDateString(undefined, opts)}`;
}

function lowestPrice(event: EventItem) {
  if (!event.ticketTiers?.length) return "Free";
  const min = Math.min(...event.ticketTiers.map((t) => t.price));
  return min === 0 ? "Free" : `₹${min.toLocaleString("en-IN")}`;
}

function daysUntil(date: string) {
  const diff = Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
  if (diff <= 0) return "Happening now";
  if (diff === 1) return "Tomorrow";
  return `In ${diff} days`;
}

// Single neutral color - no per-category gradients
const CATEGORY_NEUTRAL = "slate";

// Single lucide icon per category (one visual moment)
const CATEGORY_ICONS = {
  conference: "Calendar",
  concert: "Music",
  wedding: "Ring",
  b2b: "Users",
};

// Removed mock avatars - no FOMO avatar section