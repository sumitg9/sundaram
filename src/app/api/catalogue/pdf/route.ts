import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFImage } from "pdf-lib";
import {
  getHomepageSections,
  getPublicSiteSettings,
  getPublishedCategories,
  getPublishedProducts,
} from "@/lib/data/public-queries";

const PLUM = rgb(0.263, 0.129, 0.247); // #43213F
const PLUM_DEEP = rgb(0.169, 0.078, 0.157); // #2B1428
const GOLD = rgb(0.784, 0.643, 0.365); // #C8A45D
const IVORY = rgb(0.973, 0.929, 0.875); // #F8EDDF
const IVORY_LIGHT = rgb(0.992, 0.976, 0.953);
const CHARCOAL = rgb(0.188, 0.169, 0.176);
const MUTED = rgb(0.4, 0.357, 0.373);

function wrapText(text: string, maxChars: number): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length <= maxChars) {
      current = (current + " " + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function loadImageForPdf(
  pdfDoc: PDFDocument,
  urlOrPath: string | null | undefined,
  cache: Map<string, PDFImage>
): Promise<PDFImage | null> {
  if (!urlOrPath) return null;
  if (cache.has(urlOrPath)) return cache.get(urlOrPath)!;

  try {
    let bytes: Uint8Array;
    if (urlOrPath.startsWith("http")) {
      const res = await fetch(urlOrPath);
      if (!res.ok) return null;
      bytes = new Uint8Array(await res.arrayBuffer());
    } else {
      const clean = urlOrPath.replace(/^\/+/, "");
      const abs = path.join(process.cwd(), "public", clean);
      bytes = new Uint8Array(await readFile(abs));
    }

    const isPng =
      urlOrPath.toLowerCase().endsWith(".png") ||
      (bytes[0] === 0x89 && bytes[1] === 0x50);
    const img = isPng
      ? await pdfDoc.embedPng(bytes)
      : await pdfDoc.embedJpg(bytes);
    cache.set(urlOrPath, img);
    return img;
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const [categories, { items: products }, settings, sections] =
      await Promise.all([
        getPublishedCategories(),
        getPublishedProducts({ pageSize: 100 }),
        getPublicSiteSettings(),
        getHomepageSections(),
      ]);

    const pdfDoc = await PDFDocument.create();
    pdfDoc.setTitle(`${settings.contact.brand_name} — Product Catalogue`);
    pdfDoc.setAuthor(settings.contact.brand_name);
    pdfDoc.setSubject("Incense Stick Manufacturing & Wholesale Product Catalogue");

    const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const serifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
    const sans = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const imageCache = new Map<string, PDFImage>();

    // =========================================================================
    // PAGE 1: COVER PAGE
    // =========================================================================
    const cover = pdfDoc.addPage([595.28, 841.89]); // A4
    const { width, height } = cover.getSize();

    cover.drawRectangle({
      x: 0,
      y: 0,
      width,
      height,
      color: PLUM_DEEP,
    });

    // Gold decorative border frame
    cover.drawRectangle({
      x: 28,
      y: 28,
      width: width - 56,
      height: height - 56,
      borderColor: GOLD,
      borderWidth: 1.2,
    });

    const logoImg = await loadImageForPdf(
      pdfDoc,
      "/brand/logo.png",
      imageCache
    );
    if (logoImg) {
      const scaled = logoImg.scaleToFit(240, 120);
      cover.drawImage(logoImg, {
        x: (width - scaled.width) / 2,
        y: height - 210,
        width: scaled.width,
        height: scaled.height,
      });
    } else {
      cover.drawText(settings.contact.brand_name.toUpperCase(), {
        x: 60,
        y: height - 160,
        size: 36,
        font: serifBold,
        color: GOLD,
      });
    }

    cover.drawText("MANUFACTURING & WHOLESALE PRODUCT CATALOGUE", {
      x: 72,
      y: height - 280,
      size: 11,
      font: sansBold,
      color: GOLD,
    });

    cover.drawText(sections.hero.title || "Where Fragrance Meets Tradition.", {
      x: 72,
      y: height - 330,
      size: 28,
      font: serifBold,
      color: IVORY_LIGHT,
    });

    const heroSubLines = wrapText(
      sections.hero.subtitle ||
        "Discover thoughtfully crafted incense fragrances inspired by nature, heritage and the art of mindful living.",
      62
    );
    heroSubLines.forEach((line, i) => {
      cover.drawText(line, {
        x: 72,
        y: height - 365 - i * 18,
        size: 12,
        font: sans,
        color: IVORY,
      });
    });

    // Category summary box on cover
    cover.drawRectangle({
      x: 72,
      y: 220,
      width: width - 144,
      height: 165,
      color: PLUM,
      borderColor: GOLD,
      borderWidth: 0.75,
    });

    cover.drawText("FRAGRANCE COLLECTIONS", {
      x: 92,
      y: 358,
      size: 10,
      font: sansBold,
      color: GOLD,
    });

    categories.slice(0, 4).forEach((cat, idx) => {
      const yPos = 330 - idx * 24;
      cover.drawText(`• ${cat.name}`, {
        x: 92,
        y: yPos,
        size: 11,
        font: serifBold,
        color: IVORY_LIGHT,
      });
      if (cat.tagline) {
        cover.drawText(`— ${cat.tagline}`, {
          x: 245,
          y: yPos,
          size: 9.5,
          font: serifItalic,
          color: IVORY,
        });
      }
    });

    // Business Contact Footer on Cover
    cover.drawText(
      `Trade & Wholesale Contact: ${settings.contact.phone}  |  ${settings.contact.email}`,
      {
        x: 72,
        y: 92,
        size: 9,
        font: sans,
        color: GOLD,
      }
    );
    cover.drawText(settings.contact.address, {
      x: 72,
      y: 74,
      size: 8.5,
      font: sans,
      color: IVORY,
    });

    // =========================================================================
    // PRODUCT PAGES (4 products per A4 page, grouped cleanly)
    // =========================================================================
    let page = pdfDoc.addPage([595.28, 841.89]);
    let cursorY = 770;

    const drawPageChrome = (p: typeof page, pageNumber: number) => {
      p.drawRectangle({
        x: 0,
        y: 0,
        width: 595.28,
        height: 841.89,
        color: IVORY_LIGHT,
      });
      p.drawRectangle({
        x: 0,
        y: 798,
        width: 595.28,
        height: 44,
        color: PLUM_DEEP,
      });
      p.drawText(`${settings.contact.brand_name} — Product Catalogue`, {
        x: 36,
        y: 814,
        size: 11,
        font: serifBold,
        color: GOLD,
      });
      p.drawText(`The beauty of devotion`, {
        x: 455,
        y: 814,
        size: 9.5,
        font: serifItalic,
        color: IVORY,
      });
      p.drawLine({
        start: { x: 36, y: 46 },
        end: { x: 559, y: 46 },
        thickness: 0.7,
        color: GOLD,
      });
      p.drawText(
        `${settings.contact.brand_name}  •  ${settings.contact.email}  •  Page ${pageNumber}`,
        {
          x: 36,
          y: 28,
          size: 8,
          font: sans,
          color: MUTED,
        }
      );
    };

    let pageNum = 2;
    drawPageChrome(page, pageNum);

    for (const product of products) {
      if (cursorY < 200) {
        page = pdfDoc.addPage([595.28, 841.89]);
        pageNum += 1;
        drawPageChrome(page, pageNum);
        cursorY = 770;
      }

      const cardHeight = 158;
      const cardBottom = cursorY - cardHeight;

      page.drawRectangle({
        x: 36,
        y: cardBottom,
        width: 523,
        height: cardHeight,
        color: rgb(1, 1, 1),
        borderColor: GOLD,
        borderWidth: 0.6,
      });

      const primaryImg =
        product.images?.find((i) => i.is_primary) ?? product.images?.[0];
      const embeddedImg = await loadImageForPdf(
        pdfDoc,
        primaryImg?.image_url,
        imageCache
      );

      if (embeddedImg) {
        page.drawImage(embeddedImg, {
          x: 48,
          y: cardBottom + 16,
          width: 148,
          height: 126,
        });
      }

      const textX = 212;
      page.drawText(
        `${product.category?.name || product.fragrance_family}  •  SKU: ${product.sku}`,
        {
          x: textX,
          y: cursorY - 22,
          size: 8.5,
          font: sansBold,
          color: PLUM,
        }
      );

      page.drawText(product.name, {
        x: textX,
        y: cursorY - 42,
        size: 16,
        font: serifBold,
        color: PLUM_DEEP,
      });

      const descLines = wrapText(product.short_description, 60).slice(0, 2);
      descLines.forEach((line, i) => {
        page.drawText(line, {
          x: textX,
          y: cursorY - 60 - i * 13,
          size: 9.5,
          font: sans,
          color: CHARCOAL,
        });
      });

      const notes =
        product.fragrance_notes.length > 0
          ? `Notes: ${product.fragrance_notes.join(", ")}`
          : "";
      if (notes) {
        page.drawText(notes.slice(0, 72), {
          x: textX,
          y: cursorY - 94,
          size: 8.5,
          font: serifItalic,
          color: MUTED,
        });
      }

      const packSummary = (product.pack_sizes ?? [])
        .map((ps) => ps.label)
        .join(" / ");
      page.drawText(
        `Burn: ${product.burn_time || "Standard"}  |  Length: ${
          product.stick_length || "Standard"
        }`,
        {
          x: textX,
          y: cursorY - 114,
          size: 8.5,
          font: sans,
          color: CHARCOAL,
        }
      );

      if (packSummary) {
        page.drawText(`Packs: ${packSummary}`.slice(0, 70), {
          x: textX,
          y: cursorY - 129,
          size: 8.5,
          font: sans,
          color: MUTED,
        });
      }

      if (product.show_wholesale_info && product.wholesale_packaging) {
        page.drawText(
          `Wholesale: ${product.wholesale_packaging}`.slice(0, 70),
          {
            x: textX,
            y: cursorY - 144,
            size: 8.5,
            font: sansBold,
            color: PLUM,
          }
        );
      }

      cursorY -= cardHeight + 16;
    }

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="Sundaram-Product-Catalogue.pdf"`,
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch (err) {
    console.error("PDF generation error:", err);
    return NextResponse.json(
      { error: "Unable to generate PDF catalogue." },
      { status: 500 }
    );
  }
}
