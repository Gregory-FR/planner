import {
  formatQuantity,
  type ShoppingItem,
  type ShoppingList,
} from '@planner/shared';
import { escapeHtml } from '../mail/escape-html.js';
import type { MailMessage } from '../mail/mailer.js';

export function shoppingListEmail(
  list: ShoppingList,
  recipient: { email: string; name: string },
  appUrl: string,
): MailMessage {
  const week = `${formatDate(list.from)} to ${formatDate(list.to)}`;
  const intro = `Hi ${recipient.name}, here is what you need for ${week}.`;
  const lines = list.items.map(
    (item) => [item.name, formatAmounts(item)] as const,
  );
  const empty = 'Nothing is planned for these days yet.';

  return {
    to: recipient.email,
    subject: `Shopping list for ${week}`,
    text: [
      intro,
      '',
      ...(lines.length
        ? lines.map(([name, amount]) => `- ${name}: ${amount}`)
        : [empty]),
      '',
      `Open the calendar: ${appUrl}`,
    ].join('\n'),
    html: `<div style="font-family:sans-serif;max-width:32rem">
<p>${escapeHtml(intro)}</p>
${
  lines.length
    ? `<table style="border-collapse:collapse;width:100%">${lines
        .map(
          ([name, amount]) =>
            `<tr><td style="padding:6px 0;border-bottom:1px solid #ddd">${escapeHtml(name)}</td><td style="padding:6px 0;border-bottom:1px solid #ddd;text-align:right">${escapeHtml(amount)}</td></tr>`,
        )
        .join('')}</table>`
    : `<p>${empty}</p>`
}
<p><a href="${escapeHtml(appUrl)}">Open the calendar</a></p>
</div>`,
  };
}

function formatAmounts({ amounts }: ShoppingItem): string {
  return amounts
    .map(({ quantity, unit }) => formatQuantity(quantity, unit))
    .join(' + ');
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}
