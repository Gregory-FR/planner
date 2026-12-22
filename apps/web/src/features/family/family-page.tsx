"use client";

import type { Household } from "@planner/shared";
import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { Field, inputClass } from "@/components/field";
import {
  useHousehold,
  useInvite,
  useUpdateHousehold,
} from "./household-queries";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const HOURS = Array.from({ length: 24 }, (_, hour) => ({
  hour,
  label: new Date(Date.UTC(2000, 0, 1, hour)).toLocaleTimeString("en", {
    hour: "numeric",
    timeZone: "UTC",
  }),
}));

export function FamilyPage() {
  const { data: household, error } = useHousehold();
  return (
    <div className="max-w-xl space-y-10">
      <section>
        <h1 className="mb-1 text-2xl font-semibold">Family</h1>
        <p className="mb-4 text-muted">
          Everyone here shares the same calendar and saved meals.
        </p>
        <ErrorMessage error={error} />
        <ul className="divide-y divide-line border-y border-line">
          {household?.members.map((member) => (
            <li key={member.id} className="py-3">
              <p className="font-medium">{member.name}</p>
              <p className="text-sm text-muted">{member.email}</p>
            </li>
          ))}
        </ul>
        <InviteForm />
      </section>
      {household && <EmailSettings household={household} />}
    </div>
  );
}

function InviteForm() {
  const [email, setEmail] = useState("");
  const invite = useInvite();
  return (
    <form
      className="mt-4 space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        invite.mutate(email, { onSuccess: () => setEmail("") });
      }}
    >
      <div className="flex flex-wrap items-end gap-3">
        <Field
          label="Invite a family member by email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="min-w-56 flex-1"
        />
        <Button type="submit" disabled={invite.isPending}>
          Invite
        </Button>
      </div>
      <ErrorMessage error={invite.error} />
      {invite.data && (
        <div role="status" className="rounded-lg bg-accent-soft p-3 text-sm">
          <p className="mb-1">
            {invite.data.emailed
              ? `We emailed an invitation to ${invite.data.email}. You can also share this link:`
              : `Send this link to ${invite.data.email}:`}
          </p>
          <code className="select-all break-all">{invite.data.url}</code>
        </div>
      )}
    </form>
  );
}

function EmailSettings({ household }: { household: Household }) {
  const update = useUpdateHousehold();
  return (
    <section>
      <h2 className="mb-1 text-xl font-semibold">Weekly shopping email</h2>
      <p className="mb-4 text-muted">
        Everyone in the family gets the ingredients for the seven days that
        start the day after.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="mb-1 block text-sm font-medium">Day</span>
          <select
            className={inputClass}
            value={household.emailWeekday}
            disabled={update.isPending}
            onChange={(event) =>
              update.mutate({ emailWeekday: Number(event.target.value) })
            }
          >
            {WEEKDAYS.map((day, index) => (
              <option key={day} value={index}>
                {day}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Time</span>
          <select
            className={inputClass}
            value={household.emailHour}
            disabled={update.isPending}
            onChange={(event) =>
              update.mutate({ emailHour: Number(event.target.value) })
            }
          >
            {HOURS.map(({ hour, label }) => (
              <option key={hour} value={hour}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {household.timeZone && (
        <p className="mt-2 text-sm text-muted">
          Time zone: {household.timeZone.replaceAll("_", " ")}
        </p>
      )}
      <ErrorMessage error={update.error} />
    </section>
  );
}
