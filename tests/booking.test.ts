// Booking page: CRM times are IST whatever the visitor's own time zone is. Run: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { dayLabel, fullLabel, slotDate, slotDays, timeLabel } from "../src/lib/bookingSlots.ts";

test("times stay IST and group by day; odd values are skipped", () => {
  assert.equal(slotDate("2026-12-14 10:30").toISOString(), "2026-12-14T05:00:00.000Z");
  assert.match(timeLabel("2026-12-14 10:30", "en"), /^10:30\s?am$/i);
  assert.match(timeLabel("2026-12-14 18:30", "en"), /^6:30\s?pm$/i);
  assert.match(dayLabel("2026-12-14", "en"), /Mon.*14 Dec/);
  for (const l of ["te", "hi"] as const) assert.ok(fullLabel("2026-12-14 10:30", l).length > 10);
  const d = slotDays(["2026-12-14 10:00", "2026-12-14 10:30", "bad", "2026-12-15 11:00"]);
  assert.deepEqual(d.map((x) => [x.day, x.slots.length]), [["2026-12-14", 2], ["2026-12-15", 1]]);
});
