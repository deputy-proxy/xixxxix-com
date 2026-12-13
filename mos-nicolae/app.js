(() => {
  const $ = (id) => document.getElementById(id);
  const canvas = $("letterCanvas");
  const ctx = canvas.getContext("2d");
  const background = new Image();
  background.src = "assets/stationery-a4.webp";
  const signature = new Image();
  signature.src = "assets/a_transparent_background_graphic_of_a_handwritten.png";
  const controls = ["year", "letterText", "fontFamily", "fontSize", "textAlign", "lineSpacing", "showSignature"];
  let renderQueued = false;

  function wrapParagraph(text, maxWidth, font) {
    ctx.font = font;
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [""];
    const lines = [];
    let line = "";
    for (const word of words) {
      const candidate = line ? line + " " + word : word;
      if (line && ctx.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function paint() {
    renderQueued = false;
    const year = $("year").value || "2026";
    const family = $("fontFamily").value;
    const baseSize = Number($("fontSize").value);
    const lineSpacing = Number($("lineSpacing").value);
    const alignment = $("textAlign").value;
    const paragraphs = $("letterText").value.replace(/\r/g, "").split(/\n\s*\n/);
    const maxWidth = 650;
    const left = 95;
    const right = left + maxWidth;
    const top = 255;
    const bottom = 865;
    const textColor = "#493a31";

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (background.complete && background.naturalWidth) {
      ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = "#fbf6ed";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.save();
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#9c7040";
    ctx.font = '600 15px "EB Garamond", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText("6 DECEMBRIE " + year, canvas.width / 2, 220);

    let size = baseSize;
    let layout;
    let lineHeight;
    let totalHeight;
    const makeLayout = () => {
      const font = (family === "Caveat" ? "600 " : "500 ") + size + 'px "' + family + '"';
      lineHeight = size * lineSpacing;
      layout = [];
      let y = top;
      for (const paragraph of paragraphs) {
        if (!paragraph.trim()) continue;
        const lines = wrapParagraph(paragraph, maxWidth, font);
        layout.push({lines, y});
        y += lines.length * lineHeight + lineHeight * .72;
      }
      totalHeight = y - top;
    };
    makeLayout();
    while (totalHeight > bottom - top && size > 17) {
      size -= 1;
      makeLayout();
    }

    ctx.fillStyle = textColor;
    ctx.font = (family === "Caveat" ? "600 " : "500 ") + size + 'px "' + family + '"';
    ctx.textAlign = alignment === "center" ? "center" : "left";
    for (const paragraph of layout) {
      paragraph.lines.forEach((line, index) => {
        const y = paragraph.y + (index + 1) * lineHeight;
        if (alignment === "justify" && index < paragraph.lines.length - 1) {
          drawJustifiedLine(line, left, y, maxWidth);
        } else {
          const x = alignment === "center" ? canvas.width / 2 : left;
          ctx.fillText(line, x, y);
        }
      });
    }

    const last = layout.length ? layout[layout.length - 1] : {y: top};
    const lastLines = layout.length ? layout[layout.length - 1].lines.length : 0;
    const endY = last.y + lastLines * lineHeight;
    if ($("showSignature").checked && signature.complete && signature.naturalWidth) {
      // Leave a little more breathing room between the letter and the handwritten sign-off.
      const signatureY = Math.min(Math.max(endY + 78, top + 145), 930);
      const signatureWidth = 390;
      const signatureHeight = signatureWidth * signature.naturalHeight / signature.naturalWidth;
      const signatureX = alignment === "center" ? (canvas.width - signatureWidth) / 2 : left;
      ctx.drawImage(signature, signatureX, signatureY, signatureWidth, signatureHeight);
    }
    ctx.restore();
    $("fontSizeValue").value = baseSize;
    $("lineSpacingValue").value = lineSpacing.toFixed(2);
    $("saveStatus").textContent = "Previzualizare actualizată";
  }

  function drawJustifiedLine(line, x, y, width) {
    const words = line.split(/\s+/);
    if (words.length < 2) {
      ctx.fillText(line, x, y);
      return;
    }
    const wordsWidth = words.reduce((sum, word) => sum + ctx.measureText(word).width, 0);
    const gap = (width - wordsWidth) / (words.length - 1);
    let cursor = x;
    for (const word of words) {
      ctx.fillText(word, cursor, y);
      cursor += ctx.measureText(word).width + gap;
    }
  }

  function schedulePaint() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(paint);
  }

  controls.forEach((id) => $(id).addEventListener("input", schedulePaint));
  controls.forEach((id) => $(id).addEventListener("change", schedulePaint));
  background.addEventListener("load", schedulePaint);
  signature.addEventListener("load", schedulePaint);
  background.addEventListener("error", () => {
    $("saveStatus").textContent = "Nu s-a putut încărca fundalul";
  });

  $("downloadPdf").addEventListener("click", async () => {
    const button = $("downloadPdf");
    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = "Se pregătește PDF-ul…";
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      if (!background.complete) await new Promise((resolve, reject) => {
        background.addEventListener("load", resolve, {once:true});
        background.addEventListener("error", reject, {once:true});
      });
      paint();
      if (!window.jspdf || !window.jspdf.jsPDF) throw new Error("Biblioteca PDF nu s-a încărcat. Verifică conexiunea la internet.");
      const pdf = new window.jspdf.jsPDF({orientation:"portrait", unit:"mm", format:"a4", compress:true});
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      const year = ($("year").value || "2026").replace(/[^0-9]/g, "");
      pdf.save("scrisoare-mos-nicolae-" + year + ".pdf");
      $("saveStatus").textContent = "PDF generat";
      showToast("Scrisoarea A4 a fost generată.");
    } catch (error) {
      console.error(error);
      showToast(error.message || "PDF-ul nu a putut fi generat.");
    } finally {
      button.disabled = false;
      button.innerHTML = original;
    }
  });

  let toastTimer;
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(schedulePaint);
  }
  paint();
})();