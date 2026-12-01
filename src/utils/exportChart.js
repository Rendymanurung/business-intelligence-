function resolveCssVariables(rawValue, rootStyles) {
  if (!rawValue || !rawValue.includes("var(")) return rawValue;
  return rawValue.replace(/var\((--[a-zA-Z0-9-]+)\)/g, (match, varName) => {
    const resolved = rootStyles.getPropertyValue(varName).trim();
    return resolved || match;
  });
}

export async function exportChartAsPng(containerEl, filename, title) {
  if (!containerEl) return;
  const svg = containerEl.querySelector("svg.recharts-surface") || containerEl.querySelector("svg");
  if (!svg) return;

  const rect = svg.getBoundingClientRect();
  const width = Math.max(400, Math.round(rect.width));
  const height = Math.max(220, Math.round(rect.height));

  const rootStyles = getComputedStyle(document.documentElement);
  const bgColor = rootStyles.getPropertyValue("--bg-surface").trim() || "#2C1A10";
  const textColor = rootStyles.getPropertyValue("--text-primary").trim() || "#F5E6D3";
  const mutedColor = rootStyles.getPropertyValue("--text-muted").trim() || "#BFA98A";

  const cloned = svg.cloneNode(true);
  cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  cloned.setAttribute("width", String(width));
  cloned.setAttribute("height", String(height));

  const allNodes = [cloned, ...cloned.querySelectorAll("*")];
  for (const node of allNodes) {
    for (const attr of ["fill", "stroke"]) {
      const val = node.getAttribute(attr);
      if (val && val.includes("var(")) {
        node.setAttribute(attr, resolveCssVariables(val, rootStyles));
      }
    }
    const styleAttr = node.getAttribute("style");
    if (styleAttr && styleAttr.includes("var(")) {
      node.setAttribute("style", resolveCssVariables(styleAttr, rootStyles));
    }
  }

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(cloned);
  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });

    const scale = 2;
    const headerPad = title ? 48 : 16;
    const padX = 24;
    const footerPad = 24;
    const canvas = document.createElement("canvas");
    canvas.width = (width + padX * 2) * scale;
    canvas.height = (height + headerPad + footerPad) * scale;

    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width + padX * 2, height + headerPad + footerPad);

    if (title) {
      ctx.fillStyle = textColor;
      ctx.font = "600 16px 'IM Fell English', Georgia, serif";
      ctx.fillText(title, padX, 28, width);
    }

    ctx.drawImage(img, padX, headerPad, width, height);

    ctx.fillStyle = mutedColor;
    ctx.font = "400 10px 'IM Fell English', Georgia, serif";
    ctx.fillText("Sumber: dataset.json (1980-2016)", padX, height + headerPad + 14);

    const pngUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(url);
  }
}
