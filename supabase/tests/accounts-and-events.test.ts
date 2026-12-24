import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { createDatabase, runAs, type Row } from "./database";

const ASHA = "00000000-0000-4000-8000-00000000000a";
const BEN = "00000000-0000-4000-8000-00000000000b";
const TABLES = [
  "profiles",
  "categories",
  "events",
  "field_definitions",
  "field_values",
];

let db: PGlite;
const ids: Record<string, string> = {};

async function categoryOf(userId: string, name: string): Promise<string> {
  const [row] = await runAs(db, userId, "select id from categories where name = $1", [name]);
  return row.id as string;
}

function addEvent(userId: string, columns: Row): Promise<Row[]> {
  const row: Row = { title: "Event", date_kind: "single", start_date: "2025-06-03", ...columns };
  const names = Object.keys(row);
  return runAs(
    db,
    userId,
    `insert into events (${names.join(", ")}) values (${names.map((_, i) => `$${i + 1}`).join(", ")}) returning *`,
    Object.values(row),
  );
}

beforeAll(async () => {
  db = await createDatabase();
  await db.query("insert into auth.users (id, email) values ($1, 'a@example.com'), ($2, 'b@example.com')", [ASHA, BEN]);

  ids.ashaTreks = await categoryOf(ASHA, "Treks");
  ids.benTreks = await categoryOf(BEN, "Treks");
  const [event] = await addEvent(ASHA, { category_id: ids.ashaTreks, title: "Asha's trek" });
  ids.ashaEvent = event.id as string;
  const [field] = await runAs(
    db,
    ASHA,
    "insert into field_definitions (category_id, label, data_type, unit) values ($1, 'Distance', 'number', 'km') returning id",
    [ids.ashaTreks],
  );
  ids.ashaField = field.id as string;
  await runAs(
    db,
    ASHA,
    "insert into field_values (event_id, field_id, data_type, value_number) values ($1, $2, 'number', 12.5)",
    [ids.ashaEvent, ids.ashaField],
  );
});

describe("a new account", () => {
  it("starts with a profile, starter categories and no events", async () => {
    expect(await runAs(db, BEN, "select user_id from profiles")).toEqual([{ user_id: BEN }]);
    expect(await runAs(db, BEN, "select id from categories")).toHaveLength(10);
    expect(await runAs(db, BEN, "select id from events")).toEqual([]);
  });
});

describe("privacy", () => {
  it("protects every table in the public schema, including future ones", async () => {
    const { rows } = await db.query<Row>(
      "select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') order by relname",
    );
    expect(rows).toEqual([...TABLES].sort().map((relname) => ({ relname, relrowsecurity: true })));
  });

  it.each(TABLES)("shows nobody else's %s", async (table) => {
    // Asha has rows in every table, so an empty answer cannot pass by accident.
    expect((await runAs(db, ASHA, `select user_id from ${table}`)).length).toBeGreaterThan(0);
    expect(await runAs(db, BEN, `select * from ${table} where user_id = $1`, [ASHA])).toEqual([]);
  });

  it.each(TABLES)("turns signed-out visitors away from %s", async (table) => {
    await expect(runAs(db, null, `select * from ${table}`)).rejects.toThrow(/permission denied/);
  });

  it("changes and deletes nothing that belongs to someone else", async () => {
    expect(await runAs(db, BEN, "update events set title = 'Hacked' where id = $1 returning id", [ids.ashaEvent])).toEqual([]);
    expect(await runAs(db, BEN, "delete from events where id = $1 returning id", [ids.ashaEvent])).toEqual([]);
    expect(await runAs(db, BEN, "update profiles set display_name = 'Hacked' where user_id = $1 returning user_id", [ASHA])).toEqual([]);
    expect(await runAs(db, ASHA, "select title from events")).toEqual([{ title: "Asha's trek" }]);
  });

  it("refuses rows created in, or handed over to, another account", async () => {
    await expect(addEvent(BEN, { category_id: ids.ashaTreks, user_id: ASHA })).rejects.toThrow(/row-level security/);
    await expect(
      runAs(db, ASHA, "update events set user_id = $1 where id = $2", [BEN, ids.ashaEvent]),
    ).rejects.toThrow(/row-level security/);
  });

  it("refuses links to another person's category, event or field", async () => {
    await expect(addEvent(BEN, { category_id: ids.ashaTreks })).rejects.toThrow(/foreign key/);

    const [benEvent] = await addEvent(BEN, { category_id: ids.benTreks });
    const [benField] = await runAs(
      db,
      BEN,
      "insert into field_definitions (category_id, label, data_type) values ($1, 'Distance', 'number') returning id",
      [ids.benTreks],
    );
    const answer = (eventId: unknown, fieldId: unknown) =>
      runAs(db, BEN, "insert into field_values (event_id, field_id, data_type, value_number) values ($1, $2, 'number', 1)", [eventId, fieldId]);
    await expect(answer(ids.ashaEvent, benField.id)).rejects.toThrow(/foreign key/);
    await expect(answer(benEvent.id, ids.ashaField)).rejects.toThrow(/foreign key/);
    await answer(benEvent.id, benField.id);

    await expect(
      runAs(db, BEN, "insert into field_definitions (category_id, label, data_type) values ($1, 'Spy', 'text')", [ids.ashaTreks]),
    ).rejects.toThrow(/foreign key/);
  });

  it("keeps internal functions out of reach", async () => {
    await expect(runAs(db, ASHA, "select private.set_up_new_account()")).rejects.toThrow(/permission denied/);
  });
});

describe("event dates", () => {
  it.each<[string, Row]>([
    ["a single day", {}],
    ["a one-day range", { date_kind: "range", end_date: "2025-06-03", end_precision: "day" }],
    ["an ongoing event", { date_kind: "ongoing" }],
    ["a month", { start_date: "2019-03-01", start_precision: "month" }],
    ["a range ending in a leap February", { date_kind: "range", start_date: "2024-01-01", start_precision: "month", end_date: "2024-02-29", end_precision: "month" }],
    ["a range of whole years", { date_kind: "range", start_date: "2015-01-01", start_precision: "year", end_date: "2019-12-31", end_precision: "year" }],
  ])("accepts %s", async (_, columns) => {
    expect(await addEvent(BEN, { category_id: ids.benTreks, ...columns })).toHaveLength(1);
  });

  it.each<[string, Row]>([
    ["a range without an end", { date_kind: "range" }],
    ["an end before the start", { date_kind: "range", end_date: "2025-06-02", end_precision: "day" }],
    ["a single day with an end", { end_date: "2025-06-04", end_precision: "day" }],
    ["an ongoing event with an end", { date_kind: "ongoing", end_date: "2025-06-04", end_precision: "day" }],
    ["a vague month stored as an exact day", { start_date: "2019-03-15", start_precision: "month" }],
    ["a month that ends before its last day", { date_kind: "range", start_date: "2024-01-01", end_date: "2024-02-28", end_precision: "month" }],
    ["an endless date", { start_date: "infinity" }],
    ["an interest rating of 6", { interest: 6 }],
    ["a blank title", { title: "   " }],
  ])("refuses %s", async (_, columns) => {
    await expect(addEvent(BEN, { category_id: ids.benTreks, ...columns })).rejects.toThrow(/check constraint/);
  });

  it("closes an ongoing event by giving it an end", async () => {
    const [event] = await addEvent(BEN, { category_id: ids.benTreks, date_kind: "ongoing" });
    const rows = await runAs(
      db,
      BEN,
      "update events set date_kind = 'range', end_date = '2025-07-01', end_precision = 'day' where id = $1 returning date_kind",
      [event.id],
    );
    expect(rows).toEqual([{ date_kind: "range" }]);
  });
});

describe("custom fields", () => {
  it("refuses an answer of the wrong type", async () => {
    const [event] = await addEvent(ASHA, { category_id: ids.ashaTreks, title: "Second trek" });
    const insert = (type: string, column: string, value: unknown) =>
      runAs(db, ASHA, `insert into field_values (event_id, field_id, data_type, ${column}) values ($1, $2, $3, $4)`, [event.id, ids.ashaField, type, value]);
    await expect(insert("number", "value_text", "far")).rejects.toThrow(/check constraint/);
    await expect(insert("text", "value_text", "far")).rejects.toThrow(/foreign key/);
  });

  it("requires options for a dropdown and refuses them elsewhere", async () => {
    const insert = (label: string, type: string, options: string[]) =>
      runAs(db, ASHA, "insert into field_definitions (category_id, label, data_type, options) values ($1, $2, $3, $4)", [ids.ashaTreks, label, type, options]);
    await expect(insert("Weather", "choice", [])).rejects.toThrow(/check constraint/);
    await expect(insert("Notes", "text", ["a"])).rejects.toThrow(/check constraint/);
    await insert("Weather", "choice", ["Sun", "Rain"]);
  });
});

describe("deleting", () => {
  it("refuses to delete a category that still has events", async () => {
    await expect(
      runAs(db, ASHA, "delete from categories where id = $1", [ids.ashaTreks]),
    ).rejects.toThrow(/foreign key/);
  });

  it("removes every trace of a deleted account and nothing else", async () => {
    const before = await runAs(db, BEN, "select id from events order by id");
    await db.query("delete from auth.users where id = $1", [ASHA]);
    for (const table of TABLES) {
      const { rows } = await db.query(`select 1 from public.${table} where user_id = $1`, [ASHA]);
      expect(rows, table).toEqual([]);
    }
    expect(await runAs(db, BEN, "select id from events order by id")).toEqual(before);
  });
});
