const fallbackImageUrl =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80";

function isHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function getRemoteImage(req, res) {
  const sourceUrl = req.query.src;

  if (!sourceUrl || !isHttpUrl(sourceUrl)) {
    return res.redirect(fallbackImageUrl);
  }

  try {
    const response = await fetch(sourceUrl);

    if (!response.ok) {
      throw new Error(`Image fetch failed with ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "image/jpeg";
    const buffer = Buffer.from(await response.arrayBuffer());

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.send(buffer);
  } catch {
    return res.redirect(fallbackImageUrl);
  }
}
