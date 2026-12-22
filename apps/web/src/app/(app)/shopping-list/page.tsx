"use client";

import { ShoppingListPage } from "@/features/shopping-list/shopping-list-page";
import { localToday } from "@/lib/format";

export default function Page() {
  return <ShoppingListPage today={localToday()} />;
}
