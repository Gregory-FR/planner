"use client";

import { Calendar } from "@/features/calendar/calendar";
import { localToday } from "@/lib/format";

export default function Page() {
  return <Calendar today={localToday()} />;
}
