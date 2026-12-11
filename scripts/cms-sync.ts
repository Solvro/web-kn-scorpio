/**
 * Copies Directus schema and content between the CMS instances: local (Docker), beta (dev branch),
 * prod (main branch).
 *
 *   pnpm cms:sync schema --from local --to beta            # dry run: prints the schema diff
 *   pnpm cms:sync schema --from local --to beta --apply    # applies it
 *   pnpm cms:sync data --from beta --to local              # mirrors schema, files, items, public permissions
 *
 * Instances are configured in .env.cms (see .env.cms.example): CMS_<NAME>_URL plus either
 * CMS_<NAME>_TOKEN or CMS_<NAME>_EMAIL + CMS_<NAME>_PASSWORD of an admin account.
 *
 * `data` overwrites everything on the target, so it refuses to write to prod: content on prod is
 * edited in its admin panel, only schema changes are promoted there.
 */

interface Instance {
  name: string;
  url: string;
  token: string;
}

interface SnapshotField {
  collection: string;
  field: string;
  type: string;
}

interface SnapshotRelation {
  collection: string;
  related_collection: string | null;
}

interface Snapshot {
  collections: { collection: string; meta: { singleton?: boolean } | null }[];
  fields: SnapshotField[];
  relations: SnapshotRelation[];
}

interface DiffEntry {
  collection: string;
  field?: string;
  diff: {
    kind: string;
    path?: (string | number)[];
    lhs?: unknown;
    rhs?: unknown;
  }[];
}

interface SchemaDiff {
  hash: string;
  diff: Record<
    "collections" | "fields" | "systemFields" | "relations",
    DiffEntry[]
  >;
}

type Row = Record<string, unknown>;

interface Permission {
  id: number;
  collection: string;
  action: string;
  fields: string[] | null;
  permissions: unknown;
  validation: unknown;
  presets: unknown;
}

const PROTECTED_DATA_TARGETS = new Set(["prod"]);
const PUBLIC_POLICY_NAME = "$t:public_label";
const FILE_META_FIELDS = [
  "title",
  "description",
  "tags",
  "location",
  "focal_point_x",
  "focal_point_y",
  "filename_download",
  "metadata",
  "folder",
];

class UsageError extends Error {}

function fail(message: string): never {
  throw new UsageError(message);
}

function env(key: string): string | undefined {
  const value = process.env[key];
  return value === undefined || value === "" ? undefined : value;
}

async function connect(name: string): Promise<Instance> {
  const prefix = `CMS_${name.toUpperCase()}_`;
  const url = env(`${prefix}URL`)?.replace(/\/+$/, "");
  if (url === undefined) {
    fail(`${prefix}URL is not set (see .env.cms.example)`);
  }
  let token = env(`${prefix}TOKEN`);
  if (token === undefined) {
    const email = env(`${prefix}EMAIL`);
    const password = env(`${prefix}PASSWORD`);
    if (email === undefined || password === undefined) {
      fail(`set ${prefix}TOKEN or ${prefix}EMAIL and ${prefix}PASSWORD`);
    }
    const response = await fetch(`${url}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      fail(
        `${name}: login failed (${String(response.status)}) ${await response.text()}`,
      );
    }
    token = ((await response.json()) as { data: { access_token: string } }).data
      .access_token;
  }
  return { name, url, token };
}

async function api<T = unknown>(
  instance: Instance,
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(`${instance.url}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${instance.token}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `${instance.name}: ${method} ${path} -> ${String(response.status)} ${errorText.slice(0, 500)}`,
    );
  }
  const text = await response.text();
  return (
    text === "" ? null : (JSON.parse(text) as { data: unknown }).data
  ) as T;
}

// ------------------------------------------------------------------ schema

async function diffSchema(
  from: Instance,
  to: Instance,
): Promise<SchemaDiff | null> {
  const snapshot = await api<Snapshot>(from, "GET", "/schema/snapshot");
  const response = await fetch(`${to.url}/schema/diff?force=true`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${to.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(snapshot),
  });
  if (response.status === 204) {
    return null;
  }
  if (!response.ok) {
    throw new Error(
      `${to.name}: schema diff -> ${String(response.status)} ${await response.text()}`,
    );
  }
  return ((await response.json()) as { data: SchemaDiff }).data;
}

function printDiff(diff: SchemaDiff): void {
  const label: Record<string, string> = { N: "+", D: "-", E: "~", A: "~" };
  for (const kind of ["collections", "fields", "relations"] as const) {
    for (const entry of diff.diff[kind]) {
      const target = [entry.collection, entry.field].filter(Boolean).join(".");
      const changes = entry.diff
        .filter((change) => change.path !== undefined)
        .map(
          (change) =>
            `${(change.path ?? []).join(".")}: ${JSON.stringify(change.lhs)} -> ${JSON.stringify(change.rhs)}`,
        );
      console.log(
        `  ${label[entry.diff[0]?.kind ?? "E"] ?? "~"} ${kind.slice(0, -1)} ${target}`,
      );
      for (const change of changes) {
        console.log(`      ${change}`);
      }
    }
  }
}

async function syncSchema(
  from: Instance,
  to: Instance,
  apply: boolean,
): Promise<void> {
  const diff = await diffSchema(from, to);
  if (diff !== null) {
    // Admin-panel display settings of system collections (e.g. directus_files) show up in the diff,
    // but /schema/apply rejects any collection named directus_*.
    diff.diff.collections = diff.diff.collections.filter(
      (entry) => !entry.collection.startsWith("directus_"),
    );
  }
  if (
    diff === null ||
    Object.values(diff.diff).every((entries) => entries.length === 0)
  ) {
    console.log(`schema: ${to.name} already matches ${from.name}`);
    return;
  }
  console.log(`schema: changes needed on ${to.name} to match ${from.name}:`);
  printDiff(diff);
  if (!apply) {
    console.log("\nDry run. Re-run with --apply to apply these changes.");
    return;
  }
  await api(to, "POST", "/schema/apply", diff);
  console.log(`schema: applied to ${to.name}`);
}

// ------------------------------------------------------------------ files

async function syncFolders(from: Instance, to: Instance): Promise<void> {
  const source = await api<Row[]>(from, "GET", "/folders?limit=-1&sort=id");
  const targetFolders = await api<Row[]>(
    to,
    "GET",
    "/folders?limit=-1&fields=id",
  );
  const target = new Set(targetFolders.map((f) => f.id));
  // Parents first: create without parent, then set parents.
  for (const folder of source) {
    if (!target.has(folder.id)) {
      await api(to, "POST", "/folders", { id: folder.id, name: folder.name });
    }
  }
  for (const folder of source) {
    await api(to, "PATCH", `/folders/${String(folder.id)}`, {
      name: folder.name,
      parent: folder.parent,
    });
  }
}

async function syncFiles(from: Instance, to: Instance): Promise<Set<unknown>> {
  await syncFolders(from, to);
  const source = await api<Row[]>(from, "GET", "/files?limit=-1");
  const targetFiles = await api<Row[]>(
    to,
    "GET",
    "/files?limit=-1&fields=id,filesize",
  );
  const target = new Map(targetFiles.map((f) => [f.id, f.filesize]));
  let uploaded = 0;
  for (const file of source) {
    const id = String(file.id);
    if (target.get(id) !== file.filesize) {
      if (target.has(id)) {
        await api(to, "DELETE", `/files/${id}`);
      }
      const download = await fetch(`${from.url}/assets/${id}`, {
        headers: { Authorization: `Bearer ${from.token}` },
      });
      if (!download.ok) {
        throw new Error(
          `${from.name}: download ${id} -> ${String(download.status)}`,
        );
      }
      const form = new FormData();
      form.append("id", id);
      form.append(
        "file",
        new Blob([await download.arrayBuffer()], { type: String(file.type) }),
        String(file.filename_download),
      );
      const upload = await fetch(`${to.url}/files`, {
        method: "POST",
        headers: { Authorization: `Bearer ${to.token}` },
        body: form,
      });
      if (!upload.ok) {
        throw new Error(
          `${to.name}: upload ${id} -> ${String(upload.status)} ${await upload.text()}`,
        );
      }
      uploaded += 1;
    }
    await api(
      to,
      "PATCH",
      `/files/${id}`,
      Object.fromEntries(FILE_META_FIELDS.map((key) => [key, file[key]])),
    );
  }
  console.log(
    `files: ${String(source.length)} in sync (${String(uploaded)} uploaded)`,
  );
  return new Set(source.map((f) => f.id));
}

async function deleteExtraFiles(
  to: Instance,
  keep: Set<unknown>,
): Promise<void> {
  const targetFiles = await api<Row[]>(to, "GET", "/files?limit=-1&fields=id");
  const extra = targetFiles.map((f) => f.id).filter((id) => !keep.has(id));
  if (extra.length > 0) {
    await api(to, "DELETE", "/files", extra);
  }
  console.log(`files: removed ${String(extra.length)} not present on source`);
}

// ------------------------------------------------------------------ items

/** User collections ordered so that a collection comes after the ones it references. */
function orderCollections(
  snapshot: Snapshot,
): { name: string; singleton: boolean }[] {
  const user = snapshot.collections.filter(
    (c) => !c.collection.startsWith("directus_"),
  );
  const names = new Set(user.map((c) => c.collection));
  const deps = new Map(user.map((c) => [c.collection, new Set<string>()]));
  for (const relation of snapshot.relations) {
    const related = relation.related_collection;
    if (
      related !== null &&
      names.has(related) &&
      related !== relation.collection
    ) {
      deps.get(relation.collection)?.add(related);
    }
  }
  const ordered: string[] = [];
  const visit = (name: string, path: Set<string>) => {
    if (ordered.includes(name) || path.has(name)) {
      return;
    }
    path.add(name);
    for (const dep of deps.get(name) ?? []) {
      visit(dep, path);
    }
    ordered.push(name);
  };
  for (const name of names) {
    visit(name, new Set());
  }
  const singleton = new Map(
    user.map((c) => [c.collection, c.meta?.singleton === true]),
  );
  return ordered.map((name) => ({
    name,
    singleton: singleton.get(name) ?? false,
  }));
}

async function syncItems(from: Instance, to: Instance): Promise<void> {
  const snapshot = await api<Snapshot>(from, "GET", "/schema/snapshot");
  const collections = orderCollections(snapshot);
  const aliases = new Set(
    snapshot.fields
      .filter((f) => f.type === "alias")
      .map((f) => `${f.collection}.${f.field}`),
  );
  const strip = (collection: string, row: Row) =>
    Object.fromEntries(
      Object.entries(row).filter(
        ([key]) => !aliases.has(`${collection}.${key}`),
      ),
    );

  for (const { name, singleton } of collections.toReversed()) {
    if (!singleton) {
      const existing = await api<Row[]>(
        to,
        "GET",
        `/items/${name}?limit=-1&fields=id`,
      );
      const ids = existing.map((r) => r.id);
      if (ids.length > 0) {
        await api(to, "DELETE", `/items/${name}`, ids);
      }
    }
  }
  for (const { name, singleton } of collections) {
    if (singleton) {
      const row = await api<Row | null>(from, "GET", `/items/${name}`);
      if (row !== null) {
        await api(to, "PATCH", `/items/${name}`, strip(name, row));
      }
      console.log(`items: ${name} (singleton)`);
      continue;
    }
    const sourceRows = await api<Row[]>(from, "GET", `/items/${name}?limit=-1`);
    const rows = sourceRows.map((row) => strip(name, row));
    for (let index = 0; index < rows.length; index += 100) {
      await api(to, "POST", `/items/${name}`, rows.slice(index, index + 100));
    }
    console.log(`items: ${name} ${String(rows.length)}`);
  }
}

// ------------------------------------------------------------------ permissions

async function publicPolicy(instance: Instance): Promise<string> {
  const policies = await api<Row[]>(
    instance,
    "GET",
    "/policies?limit=-1&fields=id,name",
  );
  const policy = policies.find((p) => p.name === PUBLIC_POLICY_NAME);
  if (policy === undefined) {
    throw new Error(`${instance.name}: public policy not found`);
  }
  return String(policy.id);
}

async function syncPublicPermissions(
  from: Instance,
  to: Instance,
): Promise<void> {
  const fetchPermissions = async (instance: Instance) =>
    api<Permission[]>(
      instance,
      "GET",
      `/permissions?limit=-1&filter[policy][_eq]=${await publicPolicy(instance)}`,
    );
  const targetPolicy = await publicPolicy(to);
  const source = await fetchPermissions(from);
  const targetPermissions = await fetchPermissions(to);
  const target = new Map(
    targetPermissions.map((p) => [`${p.collection}:${p.action}`, p]),
  );
  for (const permission of source) {
    const key = `${permission.collection}:${permission.action}`;
    const body = {
      policy: targetPolicy,
      collection: permission.collection,
      action: permission.action,
      fields: permission.fields,
      permissions: permission.permissions,
      validation: permission.validation,
      presets: permission.presets,
    };
    const existing = target.get(key);
    await (existing === undefined
      ? api(to, "POST", "/permissions", body)
      : api(to, "PATCH", `/permissions/${String(existing.id)}`, body));
    target.delete(key);
  }
  const extra = [...target.values()].map((p) => p.id);
  if (extra.length > 0) {
    await api(to, "DELETE", "/permissions", extra);
  }
  console.log(
    `permissions: ${String(source.length)} public rules in sync, ${String(extra.length)} removed`,
  );
}

// ------------------------------------------------------------------ main

// Exported so the file is a module (top-level await below).
export async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);
  const option = (flag: string) => {
    const index = rest.indexOf(flag);
    return index === -1 ? undefined : rest[index + 1];
  };
  const fromName = option("--from");
  const toName = option("--to");
  if (
    (command !== "schema" && command !== "data") ||
    fromName === undefined ||
    toName === undefined
  ) {
    fail(
      "usage: cms-sync <schema|data> --from <local|beta|prod> --to <local|beta|prod> [--apply]",
    );
  }
  if (fromName === toName) {
    fail("--from and --to must differ");
  }
  if (command === "data" && PROTECTED_DATA_TARGETS.has(toName)) {
    fail(
      `refusing to overwrite content on ${toName}; promote schema with "schema --to ${toName}" instead`,
    );
  }
  const [from, to] = await Promise.all([connect(fromName), connect(toName)]);
  // `data` deletes the target's items before reading the source, so syncing an instance
  // onto itself (e.g. an unedited .env.cms where every URL is localhost) would wipe it.
  if (from.url === to.url) {
    fail(
      `${fromName} and ${toName} point to the same CMS (${from.url}); check CMS_*_URL in .env.cms`,
    );
  }

  if (command === "schema") {
    await syncSchema(from, to, rest.includes("--apply"));
    return;
  }
  console.log(`Mirroring ${from.name} (${from.url}) -> ${to.name} (${to.url})`);
  await syncSchema(from, to, true);
  const files = await syncFiles(from, to);
  await syncItems(from, to);
  await syncPublicPermissions(from, to);
  await deleteExtraFiles(to, files);
  console.log("Done.");
}

try {
  await main();
} catch (error) {
  console.error(
    `cms-sync: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exitCode = 1;
}
