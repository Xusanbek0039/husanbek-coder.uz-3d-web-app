import { ITC_MEDIA_ORIGIN, ITC_MEDIA_TYPES, isItcMediaPath } from "@/lib/itc-media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Bitta javobda ko'pi bilan shuncha bayt — katta videolar bo'laklab olinadi
// (brauzer "bytes=0-" so'rasa ham qisqaroq 206 javobni to'g'ri qabul qiladi)
const MAX_CHUNK = 4 * 1024 * 1024;

const parseRange = (header: string | null, size: number) => {
  const m = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!m || (!m[1] && !m[2])) return null;
  let start: number;
  let end: number;
  if (!m[1]) {
    // bytes=-500 — oxirgi 500 bayt
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  }
  if (start > end || start >= size) return "invalid" as const;
  return { start, end: Math.min(end, start + MAX_CHUNK - 1) };
};

/** Upstream oqimidan faqat [start, end] baytlarini o'tkazadi (itc-academy.uz Range'ni qo'llamaydi) */
const sliceStream = (body: ReadableStream<Uint8Array>, start: number, end: number) => {
  const reader = body.getReader();
  let pos = 0;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) return controller.close();
        const chunkStart = pos;
        pos += value.length;
        if (pos <= start) continue;
        const from = Math.max(0, start - chunkStart);
        const to = Math.min(value.length, end + 1 - chunkStart);
        if (to > from) controller.enqueue(value.subarray(from, to));
        if (pos > end) {
          controller.close();
          await reader.cancel().catch(() => {});
        }
        return;
      }
    },
    cancel: () => reader.cancel(),
  });
};

export async function GET(request: Request) {
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!isItcMediaPath(path)) return new Response("Not found", { status: 404 });

  const upstream = await fetch(`${ITC_MEDIA_ORIGIN}${encodeURI(path)}`, { cache: "no-store" }).catch(
    () => null
  );
  if (!upstream?.ok || !upstream.body) {
    upstream?.body?.cancel().catch(() => {});
    return new Response("Not found", { status: upstream?.status === 404 ? 404 : 502 });
  }

  const ext = path.split(".").pop()!.toLowerCase();
  const headers = new Headers({
    "Content-Type": ITC_MEDIA_TYPES[ext],
    "Accept-Ranges": "bytes",
    // Faqat brauzer keshlaydi: CDN Range so'rovlarini aralashtirib yubormasligi uchun
    "Cache-Control": "private, max-age=86400",
    "X-Content-Type-Options": "nosniff",
  });

  const size = Number(upstream.headers.get("content-length"));
  const range = Number.isFinite(size) && size > 0 ? parseRange(request.headers.get("range"), size) : null;

  if (range === "invalid") {
    upstream.body.cancel().catch(() => {});
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }

  if (range) {
    headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
    headers.set("Content-Length", String(range.end - range.start + 1));
    return new Response(sliceStream(upstream.body, range.start, range.end), { status: 206, headers });
  }

  if (size > 0) headers.set("Content-Length", String(size));
  return new Response(upstream.body, { status: 200, headers });
}
