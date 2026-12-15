import { useEffect, useRef, useState } from "react";
import "../styles/audio-preview.css";

const NON_VOCAL_PATTERN =
  /\b(instrumental|on vacation|karaoke|piano\s*(version|cover)|lullaby|lullapop|backing track|tribute|cover|minus one|sped up|slowed|decaf|double shot|mochapella|orchestral|symphonic)\b/i;

function normalizeMatchText(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Bloque de escucha para la ficha del vinilo (`/producto/:id`).
 * - Si el producto incluye `audio_preview_url`, reproduce ese adelanto de 30s.
 * - Si no, intenta obtener un adelanto oficial vocal de 30s desde iTunes Search API
 *   (pública, gratuita y sin clave), filtrando versiones instrumentales o covers.
 * - Si no hay resultado o no hay conexión, mantiene visibles los accesos a Spotify y YouTube.
 */
function stripParentheticals(value) {
  const text = String(value || "");
  let result = "";
  let depth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "(") {
      depth += 1;
    } else if (ch === ")" && depth > 0) {
      depth -= 1;
    } else if (depth === 0) {
      result += ch;
    }
  }

  return result.trim();
}

export function AudioPreviewCard({ product }) {
  const audioRef = useRef(null);
  const [preview, setPreview] = useState(() =>
    product?.audio_preview_url
      ? { url: product.audio_preview_url, trackName: product.nombre }
      : null
  );
  const [loadingPreview, setLoadingPreview] = useState(false);

  const firstTrack = product?.canciones?.[0]?.pistas?.[0] || "";

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    if (!product) {
      setPreview(null);
      return undefined;
    }

    if (product.audio_preview_url) {
      setPreview({ url: product.audio_preview_url, trackName: product.nombre });
      setLoadingPreview(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    async function fetchPreview() {
      setLoadingPreview(true);
      setPreview(null);

      const cleanArtist = stripParentheticals(product.artista);
      const cleanTrack = stripParentheticals(firstTrack);
      const cleanAlbum = stripParentheticals(product.nombre);
      const artistWords = normalizeMatchText(cleanArtist)
        .split(/\s+/)
        .filter((word) => word.length > 2);

      const queries = [
        cleanTrack ? `${cleanArtist} ${cleanTrack}` : "",
        `${cleanArtist} ${cleanAlbum}`
      ].filter(Boolean);

      const matchesArtist = (item) => {
        const artistNorm = normalizeMatchText(item.artistName);
        return artistWords.length > 0 && artistWords.some((word) => artistNorm.includes(word));
      };

      const isVocalOriginal = (item) =>
        Boolean(item.previewUrl) &&
        !NON_VOCAL_PATTERN.test(item.trackName || "") &&
        !NON_VOCAL_PATTERN.test(item.collectionName || "") &&
        !NON_VOCAL_PATTERN.test(item.artistName || "");

      try {
        for (const term of queries) {
          const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=10`;
          const res = await fetch(url, { signal: controller.signal });
          if (!res.ok) continue;

          const data = await res.json();
          const results = data?.results || [];
          const match =
            results.find((item) => matchesArtist(item) && isVocalOriginal(item)) ||
            results.find((item) => isVocalOriginal(item)) ||
            results.find((item) => matchesArtist(item) && item.previewUrl) ||
            results.find((item) => item.previewUrl);

          if (match?.previewUrl) {
            setPreview({
              url: match.previewUrl,
              trackName: match.trackName || firstTrack || product.nombre
            });
            return;
          }
        }
      } catch {
        // Silencioso: si falla la consulta externa, los enlaces a Spotify/YouTube siguen disponibles
      } finally {
        clearTimeout(timer);
        setLoadingPreview(false);
      }
    }

    fetchPreview().catch(() => {
      setLoadingPreview(false);
    });

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [product, firstTrack]);

  if (!product) return null;

  return (
    <div className="detail-listen-card" aria-label="Escuchar adelanto del vinilo">
      <div className="detail-listen-head">
        <div>
          <span className="detail-listen-eyebrow">Escuchá antes de comprar</span>
          <p className="detail-listen-title">
            {preview?.trackName
              ? `Adelanto (30s): ${preview.trackName}`
              : loadingPreview
                ? "Buscando adelanto de audio..."
                : `Escuchá "${product.nombre}" en streaming`}
          </p>
        </div>
        {preview?.url ? <span className="detail-listen-badge">30s preview</span> : null}
      </div>

      {preview?.url ? (
        <audio
          ref={audioRef}
          className="detail-audio-player"
          controls
          preload="none"
          src={preview.url}
          aria-label={`Reproducir adelanto de ${preview.trackName}`}
        >
          Tu navegador no soporta la reproducción de audio HTML5.
        </audio>
      ) : null}

      <div className="detail-streaming-links">
        <a
          href={product.spotify_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm detail-stream-btn detail-stream-spotify"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.59 14.42c-.18.3-.56.39-.86.21-2.36-1.44-5.33-1.77-8.83-.97-.34.08-.68-.13-.76-.47-.08-.34.13-.68.47-.76 3.83-.87 7.11-.5 9.77 1.13.3.18.39.56.21.86zm1.22-2.72c-.23.37-.71.49-1.08.26-2.7-1.66-6.82-2.14-10.01-1.17-.42.13-.86-.11-.99-.53-.13-.42.11-.86.53-.99 3.65-1.11 8.18-.57 11.29 1.34.37.23.49.71.26 1.09zm.11-2.83C14.68 8.95 9.33 8.77 6.24 9.71c-.5.15-1.02-.13-1.17-.63-.15-.5.13-1.02.63-1.17 3.55-1.08 9.46-.87 13.19 1.34.45.27.6.85.33 1.3-.27.44-.85.59-1.3.32z" />
          </svg>
          Escuchar en Spotify
        </a>

        <a
          href={product.youtube_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm detail-stream-btn detail-stream-youtube"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.27 3.6-6.27 3.6z" />
          </svg>
          Escuchar en YouTube
        </a>
      </div>
    </div>
  );
}

