export function createLibrary() {
  const allowed = ["color", "backgroundColor", "borderRadius", "fontSize"];
  const blocked = ["__proto__", "prototype", "constructor"];
  let styles = new Map(), instances = new Map();

  function validId(id) {
    return typeof id === "string" && id.length > 0 && !blocked.includes(id);
  }

  function validate(patch) {
    if (!patch || typeof patch !== "object" || Array.isArray(patch) ||
        Object.getPrototypeOf(patch) !== Object.prototype) throw Error("Invalid patch");
    const out = {};
    for (const k of Object.keys(patch)) {
      if (!allowed.includes(k) || blocked.includes(k)) throw Error("Invalid property");
      const v = patch[k];
      if (k === "color" || k === "backgroundColor") {
        if (typeof v !== "string" || !/^#[0-9a-fA-F]{6}$/.test(v)) throw Error("Invalid color");
        out[k] = v;
      } else {
        const n = typeof v === "number" ? v : typeof v === "string" && /^(\d+(?:\.\d+)?)px$/.test(v) ? Number.parseFloat(v) : NaN;
        if (!Number.isFinite(n) || n < 0 || n > 80) throw Error("Invalid dimension");
        out[k] = `${n}px`;
      }
    }
    return out;
  }

  function define(id, patch) {
    if (!validId(id)) throw Error("Invalid id");
    styles.set(id, {...styles.get(id), ...validate(patch)});
  }

  function override(id, key, patch) {
    if (!validId(id) || !validId(key)) throw Error("Invalid id or key");
    if (!styles.has(id)) throw Error("Unknown component");
    const value = validate(patch);
    if (!instances.has(id)) instances.set(id, new Map());
    instances.get(id).set(key, {...instances.get(id).get(key), ...value});
  }

  function resolve(id, key) {
    if (!validId(id) || !validId(key) || !styles.has(id)) return null;
    return Object.assign({}, styles.get(id), instances.get(id)?.get(key) || {});
  }

  function reset(id, key) {
    if (!validId(id) || !validId(key)) throw Error("Invalid id or key");
    const group = instances.get(id);
    if (!group) return;
    group.delete(key);
    if (!group.size) instances.delete(id);
  }

  function snapshot() {
    const data = { styles: {}, instances: {} };
    for (const [id, patch] of styles) data.styles[id] = { ...patch };
    for (const [id, group] of instances) {
      data.instances[id] = {};
      for (const [key, patch] of group) data.instances[id][key] = { ...patch };
    }
    return JSON.parse(JSON.stringify(data));
  }

  function restore(data) {
    if (!data || typeof data !== "object" || Array.isArray(data) ||
        Object.keys(data).length !== 2 ||
        !data.styles || !data.instances ||
        typeof data.styles !== "object" || typeof data.instances !== "object" ||
        Array.isArray(data.styles) || Array.isArray(data.instances))
      throw Error("Invalid snapshot");

    const nextStyles = new Map(), nextInstances = new Map();
    for (const id of Object.keys(data.styles)) {
      if (!validId(id)) throw Error("Invalid id");
      nextStyles.set(id, validate(data.styles[id]));
    }
    for (const id of Object.keys(data.instances)) {
      if (!validId(id) || !nextStyles.has(id)) throw Error("Invalid instance");
      const group = data.instances[id];
      if (!group || typeof group !== "object" || Array.isArray(group)) throw Error("Invalid group");
      const entries = new Map();
      for (const key of Object.keys(group)) {
        if (!validId(key)) throw Error("Invalid key");
        entries.set(key, validate(group[key]));
      }
      if (entries.size) nextInstances.set(id, entries);
    }
    styles = nextStyles;
    instances = nextInstances;
  }

  return { define, override, resolve, reset, snapshot, restore };
}
