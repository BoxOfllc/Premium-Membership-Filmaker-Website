// WHAT: Backend function that bundles all downloadable press kit assets into a ZIP file
// WHY: Press/media contacts need a one-click way to download all key art, stills, and press materials
//      ZIP creation must happen server-side because browsers can't reliably fetch cross-origin files
//      and bundle them — this function downloads each asset, zips them, and uploads the result

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
import JSZip from 'npm:jszip@3.10.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // WHAT: Fetch all MediaAsset records that are marked downloadable or typed as press_kit
    // WHY: The press kit ZIP should include everything the filmmaker has flagged for distribution
    const allMedia = await base44.asServiceRole.entities.MediaAsset.filter({});
    const pressAssets = allMedia.filter(
      (a) => a.is_downloadable || a.type === 'press_kit'
    );

    if (pressAssets.length === 0) {
      return Response.json(
        { error: 'No press kit assets available for download' },
        { status: 404 }
      );
    }

    const zip = new JSZip();

    // WHAT: Track filenames to avoid collisions (e.g., two files named "poster.jpg")
    const usedNames = new Set();

    const getUniqueName = (baseName) => {
      let name = baseName;
      let counter = 1;
      while (usedNames.has(name.toLowerCase())) {
        const dotIndex = baseName.lastIndexOf('.');
        if (dotIndex > 0) {
          name = `${baseName.substring(0, dotIndex)}_${counter}${baseName.substring(dotIndex)}`;
        } else {
          name = `${baseName}_${counter}`;
        }
        counter++;
      }
      usedNames.add(name.toLowerCase());
      return name;
    };

    // WHAT: Download each asset file and add it to the ZIP
    // WHY: Files are hosted on Base44 CDN — we fetch them server-side then bundle into the archive
    const downloadResults = await Promise.allSettled(
      pressAssets.map(async (asset) => {
        const response = await fetch(asset.file_url);
        if (!response.ok) {
          console.log(`Skipping ${asset.title} — fetch returned ${response.status}`);
          return null;
        }

        const contentType = response.headers.get('content-type') || '';
        const buffer = await response.arrayBuffer();

        // WHAT: Derive a clean filename from the asset title and content type
        // WHY: Press contacts expect recognizable filenames, not random CDN hashes
        let ext = '';
        if (contentType.includes('jpeg') || contentType.includes('jpg')) ext = '.jpg';
        else if (contentType.includes('png')) ext = '.png';
        else if (contentType.includes('webp')) ext = '.webp';
        else if (contentType.includes('gif')) ext = '.gif';
        else if (contentType.includes('pdf')) ext = '.pdf';
        else if (contentType.includes('mp4') || contentType.includes('video')) ext = '.mp4';
        else {
          // WHAT: Try to extract extension from the original URL as a fallback
          const urlPath = new URL(asset.file_url).pathname;
          const urlExt = urlPath.substring(urlPath.lastIndexOf('.'));
          if (urlExt && urlExt.length <= 5) ext = urlExt;
          else ext = '.bin';
        }

        // WHAT: Build a human-readable filename from the asset type and title
        const typePrefix = asset.type ? asset.type.replace(/_/g, '-') : 'media';
        const safeTitle = (asset.title || 'untitled')
          .replace(/[^a-zA-Z0-9\s-]/g, '')
          .replace(/\s+/g, '_')
          .substring(0, 60);
        const fileName = getUniqueName(`${typePrefix}_${safeTitle}${ext}`);

        zip.file(fileName, buffer);
        return fileName;
      })
    );

    const successCount = downloadResults.filter(
      (r) => r.status === 'fulfilled' && r.value !== null
    ).length;

    if (successCount === 0) {
      return Response.json(
        { error: 'Could not download any press kit files' },
        { status: 500 }
      );
    }

    // WHAT: Generate the ZIP binary and upload it as a temporary file
    // WHY: We upload to Base44 storage so the frontend gets a direct download URL
    const zipBuffer = await zip.generateAsync({ type: 'uint8array' });
    const zipBlob = new Blob([zipBuffer], { type: 'application/zip' });
    const zipFile = new File([zipBlob], 'press-kit.zip', { type: 'application/zip' });

    const { file_url } = await base44.asServiceRole.integrations.Core.UploadFile({
      file: zipFile,
    });

    return Response.json({
      zip_url: file_url,
      file_count: successCount,
      total_assets: pressAssets.length,
    });
  } catch (error) {
    console.error('Press kit ZIP generation failed:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});