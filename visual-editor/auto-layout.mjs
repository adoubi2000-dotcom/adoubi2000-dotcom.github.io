export function layoutStyle(options = {}) {
  const clamp = (v, min, max) =>
    Math.min(max, Math.max(min, Number.isFinite(Number(v)) ? Number(v) : min));

  const direction = ["row", "column"].includes(options.direction)
    ? options.direction : "row";

  const gap = clamp(options.gap, 0, 80);
  const padding = clamp(options.padding, 0, 80);
  const wrap = options.wrap === true;

  const alignMap = {
    start: "flex-start",
    center: "center",
    end: "flex-end",
    stretch: "stretch"
  };

  const align = Object.hasOwn(alignMap, options.align) ? alignMap[options.align] : "stretch";
  const widthMode = ["fill", "hug", "fixed"].includes(options.width)
    ? options.width : "fill";

  const fixed = clamp(options.fixed, 1, 4096);

  let width;
  let flex;

  if (widthMode === "fill") {
    width = "100%";
    flex = "1 1 0%";
  } else if (widthMode === "hug") {
    width = "fit-content";
    flex = "0 1 auto";
  } else {
    width = `min(${fixed}px, 100%)`;
    flex = "0 1 auto";
  }

  return {
    display: "flex",
    flexDirection: direction,
    flexWrap: wrap ? "wrap" : "nowrap",
    boxSizing: "border-box",
    gap: `${gap}px`,
    padding: `${padding}px`,
    width,
    maxWidth: "100%",
    minWidth: "0",
    flex,
    alignItems: align
  };
}
