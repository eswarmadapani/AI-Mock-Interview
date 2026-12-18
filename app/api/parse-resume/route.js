import { NextResponse } from "next/server";
import zlib from "node:zlib";
import { requireAuth } from "../../../lib/auth-server";

export const runtime = "nodejs";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function decodePdfStringLiteral(raw) {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "\\" && i + 1 < raw.length) {
      const next = raw[i + 1];
      if (next === "n") {
        out += "\n";
        i++;
      } else if (next === "r") {
        out += "\r";
        i++;
      } else if (next === "t") {
        out += "\t";
        i++;
      } else if (next === "b" || next === "f") {
        i++;
      } else if (next === "\\" || next === "(" || next === ")") {
        out += next;
        i++;
      } else if (/[0-7]/.test(next)) {
        const octMatch = raw.slice(i + 1, i + 4).match(/^[0-7]{1,3}/);
        if (octMatch) {
          const code = parseInt(octMatch[0], 8);
          if (code >= 32 && code <= 126) {
            out += String.fromCharCode(code);
          } else if (code === 10 || code === 13) {
            out += "\n";
          }
          i += octMatch[0].length;
        }
      } else {
        out += next;
        i++;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function extractTextFromPdfContentStream(content) {
  const chunks = [];
  // Match BT ... ET text blocks when present; otherwise scan full content
  const btBlocks = content.match(/BT[\s\S]*?ET/g);
  const targets = btBlocks && btBlocks.length > 0 ? btBlocks : [content];

  for (const block of targets) {
    // Tokenize parenthesized strings and TJ arrays alongside positioning/line-break operators
    const tokenRegex = /\((?:\\.|[^\\()])*\)|\[(?:\\.|[^\]])*\]\s*TJ|\b(?:T\*|Td|TD|Tj|'|")\b/g;
    let match;
    let lastIndex = 0;

    while ((match = tokenRegex.exec(block)) !== null) {
      const token = match[0];
      if (token.startsWith("(")) {
        // Look ahead slightly to see if followed by Tj, ', or "
        const after = block.slice(match.index + token.length, match.index + token.length + 8);
        if (/^\s*(?:Tj|'|")/.test(after)) {
          chunks.push(decodePdfStringLiteral(token.slice(1, -1)));
          if (/^\s*(?:'|")/.test(after)) chunks.push("\n");
        }
      } else if (token.startsWith("[")) {
        // TJ array: extract (...) segments and treat large negative kerning as space
        const innerRegex = /\((?:\\.|[^\\()])*\)|-?\d+(?:\.\d+)?/g;
        let inner;
        let arrText = "";
        while ((inner = innerRegex.exec(token)) !== null) {
          const part = inner[0];
          if (part.startsWith("(")) {
            arrText += decodePdfStringLiteral(part.slice(1, -1));
          } else {
            const num = Number(part);
            if (!Number.isNaN(num) && num < -120) {
              arrText += " ";
            }
          }
        }
        if (arrText) chunks.push(arrText);
      } else if (token === "T*" || token === "Td" || token === "TD") {
        // Add newline/space between positioned text runs
        if (chunks.length > 0 && !chunks[chunks.length - 1].endsWith("\n")) {
          chunks.push("\n");
        }
      }
      lastIndex = match.index + token.length;
    }
    if (lastIndex > 0) chunks.push("\n");
  }

  return chunks.join("");
}

function extractReadableAsciiFallback(bufferOrString) {
  const str = typeof bufferOrString === "string" ? bufferOrString : bufferOrString.toString("latin1");
  const matches = str.match(/[A-Za-z0-9][A-Za-z0-9\s.,;:'"!?()/@#%&+\-_=]{4,}/g) || [];
  const pdfNoise = /^(?:endobj|endstream|stream|xref|trailer|startxref|obj|FlateDecode|Type|Page|Pages|Catalog|Font|Resources|MediaBox|Contents|Parent|Length|Filter|Subtype|Encoding)$/i;

  return matches
    .map((m) => m.trim())
    .filter((m) => m.length >= 4 && !pdfNoise.test(m) && !/^\/\w+/.test(m))
    .join("\n");
}

function extractTextFromPdfBuffer(buffer) {
  const latin1 = buffer.toString("latin1");
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\n?endstream/g;
  const extractedParts = [];
  const decompressedBuffers = [];

  let match;
  while ((match = streamRegex.exec(latin1)) !== null) {
    const headerSlice = latin1.slice(Math.max(0, match.index - 512), match.index);
    const isFlate = /\/FlateDecode\b|\/Fl\b/.test(headerSlice);
    const rawStreamStart = match.index + match[0].indexOf(match[1]);
    const rawStreamEnd = rawStreamStart + match[1].length;
    const rawSlice = buffer.subarray(rawStreamStart, rawStreamEnd);

    let streamBuf = rawSlice;
    if (isFlate) {
      try {
        streamBuf = zlib.inflateSync(rawSlice);
      } catch {
        try {
          streamBuf = zlib.inflateRawSync(rawSlice);
        } catch {
          continue;
        }
      }
    }

    decompressedBuffers.push(streamBuf);
    const contentText = streamBuf.toString("utf8");
    const operatorText = extractTextFromPdfContentStream(contentText);
    if (operatorText.trim()) {
      extractedParts.push(operatorText);
    }
  }

  let combined = extractedParts.join("\n");

  // Fallback if no BT/ET or Tj/TJ operators were found (e.g., non-standard PDF generators)
  if (combined.replace(/\s+/g, "").length < 30) {
    const fallbackChunks = decompressedBuffers.map((buf) => extractReadableAsciiFallback(buf));
    if (fallbackChunks.join("").trim().length < 30) {
      fallbackChunks.push(extractReadableAsciiFallback(latin1));
    }
    combined = fallbackChunks.join("\n");
  }

  // Clean control characters and normalize whitespace
  const cleaned = combined
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\uFFFF]/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return cleaned;
}

export async function POST(request) {
  try {
    const { errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, error: "Please upload a resume file (.pdf, .txt, or .md)." },
        { status: 400 }
      );
    }

    const fileName = file.name || "resume";
    const lowerName = fileName.toLowerCase();

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Resume file is too large. Maximum size is 10 MB." },
        { status: 400 }
      );
    }

    if (lowerName.endsWith(".txt") || lowerName.endsWith(".md")) {
      const text = (await file.text()).trim();
      if (!text) {
        return NextResponse.json(
          { success: false, error: "The uploaded file is empty." },
          { status: 422 }
        );
      }
      return NextResponse.json({ success: true, text, fileName });
    }

    if (lowerName.endsWith(".pdf")) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (buffer.length < 8 || !buffer.subarray(0, 8).toString("latin1").includes("%PDF-")) {
        return NextResponse.json(
          { success: false, error: "Invalid PDF file. Please upload a valid PDF or .txt/.md file." },
          { status: 400 }
        );
      }

      const text = extractTextFromPdfBuffer(buffer);
      const alphaCount = (text.match(/[a-zA-Z]/g) || []).length;

      if (text.length < 30 || alphaCount < 15) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Could not extract readable text from this PDF. It appears to be scanned or image-only. Please paste your resume text directly or upload a .txt/.md file.",
          },
          { status: 422 }
        );
      }

      return NextResponse.json({ success: true, text, fileName });
    }

    return NextResponse.json(
      { success: false, error: "Unsupported file format. Please upload a .pdf, .txt, or .md file." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error parsing resume:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to parse resume file." },
      { status: 500 }
    );
  }
}
