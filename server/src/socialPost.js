"use strict";

const GRAPH_API_VERSION = "v19.0";
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

class SocialPostError extends Error {}

async function graphRequest(path, params) {
  const url = new URL(`${GRAPH_BASE}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, value);
  }
  const res = await fetch(url, { method: "POST" });
  const data = await res.json();
  if (!res.ok || data.error) {
    const message = data?.error?.message || `Graph API Fehler (HTTP ${res.status})`;
    throw new SocialPostError(message);
  }
  return data;
}

/**
 * Veröffentlicht ein Foto mit Caption auf Instagram über die Meta Graph API.
 * Voraussetzung: Instagram Business/Creator-Konto verknüpft mit einer Facebook-Seite,
 * sowie IG_USER_ID und IG_ACCESS_TOKEN (langlebiger Page-Access-Token) in der .env.
 * imageUrl muss öffentlich erreichbar sein (Instagram lädt das Bild von dort).
 */
async function postToInstagram({ imageUrl, caption }) {
  const igUserId = process.env.IG_USER_ID;
  const accessToken = process.env.IG_ACCESS_TOKEN;
  if (!igUserId || !accessToken) {
    throw new SocialPostError(
      "Instagram ist nicht konfiguriert. Bitte IG_USER_ID und IG_ACCESS_TOKEN in der .env hinterlegen (siehe README)."
    );
  }
  if (!imageUrl) {
    throw new SocialPostError("Es wird eine öffentlich erreichbare Bild-URL benötigt (PUBLIC_BASE_URL setzen).");
  }

  const container = await graphRequest(`/${igUserId}/media`, {
    image_url: imageUrl,
    caption,
    access_token: accessToken,
  });

  const publishResult = await graphRequest(`/${igUserId}/media_publish`, {
    creation_id: container.id,
    access_token: accessToken,
  });

  return { platform: "instagram", ...publishResult };
}

/**
 * Veröffentlicht ein Foto mit Caption auf einer Facebook-Seite über die Meta Graph API.
 * Voraussetzung: FB_PAGE_ID und FB_PAGE_ACCESS_TOKEN in der .env.
 */
async function postToFacebook({ imageUrl, caption }) {
  const pageId = process.env.FB_PAGE_ID;
  const accessToken = process.env.FB_PAGE_ACCESS_TOKEN;
  if (!pageId || !accessToken) {
    throw new SocialPostError(
      "Facebook ist nicht konfiguriert. Bitte FB_PAGE_ID und FB_PAGE_ACCESS_TOKEN in der .env hinterlegen (siehe README)."
    );
  }
  if (!imageUrl) {
    throw new SocialPostError("Es wird eine öffentlich erreichbare Bild-URL benötigt (PUBLIC_BASE_URL setzen).");
  }

  const result = await graphRequest(`/${pageId}/photos`, {
    url: imageUrl,
    caption,
    access_token: accessToken,
  });

  return { platform: "facebook", ...result };
}

module.exports = { postToInstagram, postToFacebook, SocialPostError };
