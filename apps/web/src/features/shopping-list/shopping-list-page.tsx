"use client";

import {
  addDays,
  formatQuantity,
  type ShoppingList,
} from "@planner/shared";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { shoppingListKey } from "@/features/calendar/planned-meal-queries";
import { api } from "@/lib/api-client";
import { formatShortDay } from "@/lib/format";

export function ShoppingListPage({ today }: { today: string }) {
  const [from, setFrom] = useState(today);
  const list = useQuery({
    queryKey: [shoppingListKey, from],
    queryFn: () => api<ShoppingList>("GET", `/shopping-list?from=${from}`),
  });
  const email = useMutation({
    mutationFn: () => api("POST", `/shopping-list/email?from=${from}`),
  });
  const move = (days: number) => {
    setFrom(addDays(from, days));
    email.reset();
  };

  return (
    <section className="max-w-xl">
      <h1 className="text-2xl font-semibold">Shopping list</h1>
      <div className="my-4 flex items-center gap-2">
        <Button
          variant="secondary"
          aria-label="Previous week"
          onClick={() => move(-7)}
        >
          ‹
        </Button>
        <p className="min-w-40 text-center font-medium">
          {formatShortDay(from)} to {formatShortDay(addDays(from, 6))}
        </p>
        <Button
          variant="secondary"
          aria-label="Next week"
          onClick={() => move(7)}
        >
          ›
        </Button>
      </div>
      <ErrorMessage error={list.error} />
      {list.data?.items.length === 0 && (
        <p className="text-muted">
          Nothing is planned for these days. Add meals on the calendar and
          their ingredients show up here.
        </p>
      )}
      {!!list.data?.items.length && (
        <>
          <ul className="divide-y divide-line border-y border-line">
            {list.data.items.map((item) => (
              <li key={item.name} className="flex justify-between gap-4 py-2.5">
                <span className="font-medium">{item.name}</span>
                <span className="text-right tabular-nums text-muted">
                  {item.amounts
                    .map(({ quantity, unit }) => formatQuantity(quantity, unit))
                    .join(" + ")}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              disabled={email.isPending}
              onClick={() => email.mutate()}
            >
              Email it to me now
            </Button>
            {email.isSuccess && <p role="status">Sent.</p>}
            <ErrorMessage error={email.error} />
          </div>
        </>
      )}
    </section>
  );
}
