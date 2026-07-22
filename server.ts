import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Helper to parse image dimensions from Buffer (PNG, JPEG, WebP, GIF)
function getImageDimensions(buffer: Buffer): { width: number; height: number; format: string } | null {
  try {
    // PNG
    if (buffer.length >= 24 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
      const width = buffer.readUInt32BE(16);
      const height = buffer.readUInt32BE(20);
      return { width, height, format: 'png' };
    }

    // JPEG
    if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xd8) {
      let offset = 2;
      while (offset < buffer.length) {
        if (buffer[offset] !== 0xff) break;
        const marker = buffer[offset + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2 || marker === 0xc3) {
          const height = buffer.readUInt16BE(offset + 5);
          const width = buffer.readUInt16BE(offset + 7);
          return { width, height, format: 'jpeg' };
        }
        const length = buffer.readUInt16BE(offset + 2);
        offset += 2 + length;
      }
      return { width: 0, height: 0, format: 'jpeg' };
    }

    // WebP
    if (buffer.length >= 30 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
      const type = buffer.toString('ascii', 12, 16);
      if (type === 'VP8 ') {
        const width = buffer.readUInt16LE(26) & 0x3fff;
        const height = buffer.readUInt16LE(28) & 0x3fff;
        return { width, height, format: 'webp' };
      } else if (type === 'VP8L') {
        const b0 = buffer[21];
        const b1 = buffer[22];
        const b2 = buffer[23];
        const b3 = buffer[24];
        const width = 1 + (((b1 & 0x3f) << 8) | b0);
        const height = 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
        return { width, height, format: 'webp' };
      } else if (type === 'VP8X') {
        const width = 1 + buffer.readUIntLE(24, 3);
        const height = 1 + buffer.readUIntLE(27, 3);
        return { width, height, format: 'webp' };
      }
      return { width: 0, height: 0, format: 'webp' };
    }
  } catch (err) {
    console.error('Error parsing image dimensions:', err);
  }
  return null;
}

// Clean and transform Google User Content photo URL to get native high-res
function processGooglePhotoUrl(rawUrl: string): {
  baseUrl: string;
  maxQualityUrl: string;
  uhdUrl: string;
  hdUrl: string;
  mediumUrl: string;
  thumbUrl: string;
} {
  let url = rawUrl.trim();
  
  // If URL ends with parameter like =s... or =w...-h... or =w408-h288-k-no
  // Match base URL before the equal sign parameter
  const match = url.match(/^(https?:\/\/[^=]+)(=[^?]*)?(\?.*)?$/);
  
  let baseUrl = url;
  if (match) {
    baseUrl = match[1];
  }

  // Strip any trailing punctuation, exclamation marks or encoded params
  baseUrl = baseUrl.replace(/(!.*|\?.*|#.*)$/, '').replace(/[=/]+$/, '');

  // Ensure protocol
  if (!baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
    baseUrl = 'https://' + baseUrl;
  }

  return {
    baseUrl,
    maxQualityUrl: `${baseUrl}=s0`,           // Maximum original native quality!
    uhdUrl: `${baseUrl}=w3840-h2160`,         // 4K Ultra HD
    hdUrl: `${baseUrl}=w1920-h1080`,          // 1080p Full HD
    mediumUrl: `${baseUrl}=w1200-h800`,       // Medium resolution
    thumbUrl: `${baseUrl}=w600-h400-k-no`,    // Thumbnail for list
  };
}

function safeDecodeURI(str: string): string {
  if (!str) return '';
  try {
    return decodeURIComponent(str);
  } catch (e) {
    try {
      return decodeURIComponent(str.replace(/%(?![0-9a-fA-F]{2})/g, '%25'));
    } catch (e2) {
      return str;
    }
  }
}

function isDirectImageCdnUrl(u: string): boolean {
  try {
    const parsed = new URL(u);
    const host = parsed.hostname.toLowerCase();
    if (host.endsWith('google.com')) {
      return false;
    }
    if (
      host.includes('googleusercontent.com') ||
      host.includes('ggpht.com') ||
      host.includes('streetviewpixels-pa.googleapis.com')
    ) {
      return true;
    }
    if (parsed.pathname.match(/\.(jpg|jpeg|png|webp)$/i)) {
      return true;
    }
  } catch (e) {}
  return false;
}

// Helper to resolve short URLs and extract photos from HTML or direct image link
async function extractPhotosFromUrl(inputUrl: string): Promise<{
  title: string;
  establishmentName?: string;
  photos: Array<{
    id: string;
    originalInputUrl: string;
    baseUrl: string;
    maxQualityUrl: string;
    uhdUrl: string;
    hdUrl: string;
    thumbUrl: string;
    estimatedWidth?: number;
    estimatedHeight?: number;
    sizeBytes?: number;
    format?: string;
  }>;
}> {
  // 1. Clean input: Extract actual HTTP/HTTPS URL from surrounded share text
  const urlRegexMatch = inputUrl.match(/https?:\/\/[^\s"'>]+/i);
  let url = urlRegexMatch ? urlRegexMatch[0] : inputUrl.trim();

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  const foundPhotoKeys = new Set<string>();
  const foundBaseUrls = new Set<string>();

  // Check if AF1Qip photo key or googleusercontent URL exists directly in input
  const directKeyMatches = inputUrl.match(/AF1Qip[A-Za-z0-9_-]{20,}/g);
  if (directKeyMatches) {
    directKeyMatches.forEach((k) => foundPhotoKeys.add(k));
  }

  const decodedInput = safeDecodeURI(inputUrl);
  const directUrlMatches = Array.from(decodedInput.matchAll(/https?:\/\/(lh[3-6]\.googleusercontent\.com\/[^\s"'>\\]+)/gi));
  for (const m of directUrlMatches) {
    const p = processGooglePhotoUrl(m[0]);
    if (p.baseUrl && !p.baseUrl.includes('/a/')) {
      foundBaseUrls.add(p.baseUrl);
    }
  }

  let finalUrl = url;
  let pageTitle = '';
  let establishmentName = '';

  try {
    const headResponse = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cookie': 'SOCS=CAESHAgBEhJnd3NfMjAyMzExMDItMF9SQzEaAmZyIAEaBgiAo_mpBg; CONSENT=YES+1',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      },
      redirect: 'follow',
    });

    finalUrl = headResponse.url;

    // Check if place name is in redirected URL path like /maps/place/Nom+Etablissement/@...
    const placeMatch = finalUrl.match(/\/maps\/place\/([^/@]+)/i);
    if (placeMatch) {
      establishmentName = safeDecodeURI(placeMatch[1]).replace(/\+/g, ' ');
    }

    // Check if final redirected URL has AF1Qip photo key
    const finalUrlKeyMatches = finalUrl.match(/AF1Qip[A-Za-z0-9_-]{20,}/g);
    if (finalUrlKeyMatches) {
      finalUrlKeyMatches.forEach((k) => foundPhotoKeys.add(k));
    }

    // Parse decoded final URL for googleusercontent matches (e.g. in 6shttps%3A%2F%2Flh3...)
    const decodedFinal = safeDecodeURI(finalUrl);
    const finalUrlImageMatches = Array.from(decodedFinal.matchAll(/https?:\/\/(lh[3-6]\.googleusercontent\.com\/[^\s"'>\\]+)/gi));
    for (const m of finalUrlImageMatches) {
      const p = processGooglePhotoUrl(m[0]);
      if (p.baseUrl && !p.baseUrl.includes('/a/')) {
        foundBaseUrls.add(p.baseUrl);
      }
    }

    // Direct Google Photo CDN URL
    if (isDirectImageCdnUrl(finalUrl)) {
      const processed = processGooglePhotoUrl(finalUrl);
      
      let dimensions = null;
      let sizeBytes = 0;
      try {
        const imgResp = await fetch(processed.maxQualityUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          },
        });
        if (imgResp.ok) {
          const arrayBuf = await imgResp.arrayBuffer();
          const buf = Buffer.from(arrayBuf);
          sizeBytes = buf.length;
          dimensions = getImageDimensions(buf);
        }
      } catch (e) {
        console.warn('Could not inspect max quality buffer:', e);
      }

      const displayTitle = establishmentName || 'Photo Google Maps';
      return {
        title: displayTitle,
        establishmentName: displayTitle,
        photos: [
          {
            id: `photo-${Date.now()}-0`,
            originalInputUrl: inputUrl,
            baseUrl: processed.baseUrl,
            maxQualityUrl: processed.maxQualityUrl,
            uhdUrl: processed.uhdUrl,
            hdUrl: processed.hdUrl,
            thumbUrl: processed.thumbUrl,
            estimatedWidth: dimensions?.width || 0,
            estimatedHeight: dimensions?.height || 0,
            sizeBytes: sizeBytes || 0,
            format: dimensions?.format || 'jpeg',
          },
        ],
      };
    }

    // It's an HTML page (Google Maps or place card)
    const htmlText = await headResponse.text();

    // Extract title / establishment name
    const ogTitleMatch = htmlText.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ||
      htmlText.match(/<title>([^<]+)<\/title>/i);
    if (ogTitleMatch) {
      const parsed = ogTitleMatch[1]
        .replace(' - Google Maps', '')
        .replace(' – Google Maps', '')
        .replace(' - Google Search', '')
        .trim();
      if (parsed && parsed !== 'Google Maps' && parsed !== 'Google Search') {
        pageTitle = parsed;
      }
    }

    // 1. Extract photo keys (AF1Qip...) from HTML JSON arrays
    const htmlKeyMatches = htmlText.match(/AF1Qip[A-Za-z0-9_-]{20,}/g);
    if (htmlKeyMatches) {
      htmlKeyMatches.forEach((k) => foundPhotoKeys.add(k));
    }

    // 2. Extract full googleusercontent.com image URLs from raw & unescaped HTML
    const unescapedHtml = htmlText
      .replace(/\\u003d/g, '=')
      .replace(/\\u0026/g, '&')
      .replace(/\\/g, '');

    const imgMatches = Array.from(
      unescapedHtml.matchAll(/https?:\/\/(lh[3-6]\.googleusercontent\.com\/[^\s"'>\\]+)/gi)
    );
    for (const match of imgMatches) {
      const processed = processGooglePhotoUrl(match[0]);
      if (processed.baseUrl && !processed.baseUrl.includes('/a/') && !processed.baseUrl.includes('/avatar/')) {
        foundBaseUrls.add(processed.baseUrl);
      }
    }

    // 3. Check og:image meta tag
    const ogImageMatch = htmlText.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i);
    if (ogImageMatch) {
      const ogUrl = ogImageMatch[1];
      if (ogUrl.includes('googleusercontent.com')) {
        const processed = processGooglePhotoUrl(ogUrl);
        foundBaseUrls.add(processed.baseUrl);
      }
    }

  } catch (err) {
    console.error('Error fetching/extracting photo from URL:', err);
  }

  // Combine photo keys found into full base URLs
  foundPhotoKeys.forEach((key) => {
    foundBaseUrls.add(`https://lh3.googleusercontent.com/p/${key}`);
  });

  const photoList = Array.from(foundBaseUrls);
  const resolvedTitle = establishmentName || pageTitle || 'Photos de l\'établissement';

  if (photoList.length > 0) {
    const photos = await Promise.all(
      photoList.slice(0, 20).map(async (bUrl, index) => {
        const processed = processGooglePhotoUrl(bUrl);
        return {
          id: `photo-${Date.now()}-${index}`,
          originalInputUrl: inputUrl,
          baseUrl: processed.baseUrl,
          maxQualityUrl: processed.maxQualityUrl,
          uhdUrl: processed.uhdUrl,
          hdUrl: processed.hdUrl,
          thumbUrl: processed.thumbUrl,
          format: 'jpeg',
        };
      })
    );

    return {
      title: resolvedTitle,
      establishmentName: resolvedTitle,
      photos,
    };
  }

  // Fallback: If no photos found in page HTML, assume processed URL itself
  const processed = processGooglePhotoUrl(finalUrl || url);
  return {
    title: resolvedTitle,
    establishmentName: resolvedTitle,
    photos: [
      {
        id: `photo-${Date.now()}-fallback`,
        originalInputUrl: inputUrl,
        baseUrl: processed.baseUrl,
        maxQualityUrl: processed.maxQualityUrl,
        uhdUrl: processed.uhdUrl,
        hdUrl: processed.hdUrl,
        thumbUrl: processed.thumbUrl,
        format: 'jpeg',
      },
    ],
  };
}

// --- API ENDPOINTS ---

// Extract photo details from one or multiple URLs
app.post('/api/extract', async (req, res) => {
  try {
    const { url, urls } = req.body;
    const inputUrls: string[] = urls && Array.isArray(urls) ? urls : url ? [url] : [];

    if (inputUrls.length === 0) {
      return res.status(400).json({ error: 'Veuillez fournir au moins une URL Google Maps.' });
    }

    const results = await Promise.all(
      inputUrls.map((u) => extractPhotosFromUrl(u))
    );

    // Flatten all photos found
    const allPhotos = results.flatMap((r) =>
      r.photos.map((p) => ({
        ...p,
        establishmentName: r.establishmentName || r.title,
      }))
    );

    res.json({
      success: true,
      count: allPhotos.length,
      photos: allPhotos,
      title: results[0]?.title || 'Photo Google Maps',
    });
  } catch (err: any) {
    console.error('Error in /api/extract:', err);
    res.status(500).json({ error: err.message || 'Échec du traitement de l\'URL.' });
  }
});

// Proxy route to bypass CORS for client previewing or custom canvas processing
app.get('/api/proxy-image', async (req, res) => {
  try {
    const imageUrl = req.query.url as string;
    if (!imageUrl) {
      return res.status(400).send('Missing url parameter');
    }

    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    });

    if (!response.ok) {
      return res.status(response.status).send('Failed to fetch image from Google CDN');
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=86400');

    const arrayBuf = await response.arrayBuffer();
    res.send(Buffer.from(arrayBuf));
  } catch (err: any) {
    console.error('Error proxying image:', err);
    res.status(500).send('Proxy error');
  }
});

// Download endpoint with Content-Disposition header
app.get('/api/download', async (req, res) => {
  try {
    const imageUrl = req.query.url as string;
    const customName = (req.query.filename as string) || 'google-maps-photo';
    const format = (req.query.format as string) || 'jpg';

    if (!imageUrl) {
      return res.status(400).send('URL requise');
    }

    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    });

    if (!response.ok) {
      return res.status(response.status).send('Impossible de récupérer l\'image depuis Google');
    }

    const cleanName = customName
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_')
      .replace(/_+/g, '_');

    const filename = `${cleanName}.${format === 'jpeg' ? 'jpg' : format}`;
    const contentType = format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg';

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-cache');

    const arrayBuf = await response.arrayBuffer();
    res.send(Buffer.from(arrayBuf));
  } catch (err: any) {
    console.error('Error downloading image:', err);
    res.status(500).send('Erreur lors du téléchargement');
  }
});

// Vite middleware for development or static serve for production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
