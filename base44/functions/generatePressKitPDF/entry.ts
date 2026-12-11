// WHAT: Generates a visually formatted press kit PDF with film media assets
// WHY: Filmmakers need a professional, downloadable EPK that includes images,
//      film details, and AI-generated content — all in one polished document

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const { content_sections } = body;

    // WHAT: Load film metadata from SiteSettings
    const settings = await base44.asServiceRole.entities.SiteSettings.filter({});
    const settingsMap = {};
    settings.forEach(s => { settingsMap[s.setting_key] = s.value; });

    const filmTitle = settingsMap.film_title || 'Film';
    const genres = settingsMap.film_genres || 'Independent Film';
    const director = settingsMap.film_director || '';
    const stars = settingsMap.film_stars || '';
    const tagline = settingsMap.film_tagline || '';
    const canonicalUrl = settingsMap.canonical_url || '';
    const imdbUrl = settingsMap.imdb_url || '';

    // WHAT: Create the PDF document
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;
    let y = margin;

    // WHAT: Helper to add a new page if needed
    const checkPageBreak = (needed) => {
      if (y + needed > pageHeight - margin) {
        doc.addPage();
        y = margin;
        return true;
      }
      return false;
    };

    // WHAT: Cover page — dark background with film title
    doc.setFillColor(15, 15, 15);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(36);
    doc.text(filmTitle.toUpperCase(), pageWidth / 2, 100, { align: 'center' });

    // Tagline
    if (tagline) {
      doc.setFontSize(14);
      doc.setTextColor(200, 200, 200);
      doc.text(tagline, pageWidth / 2, 115, { align: 'center' });
    }

    // EPK label
    doc.setFontSize(12);
    doc.setTextColor(220, 50, 50);
    doc.text('ELECTRONIC PRESS KIT', pageWidth / 2, 140, { align: 'center' });

    // Genre + Director
    doc.setFontSize(11);
    doc.setTextColor(180, 180, 180);
    if (genres) doc.text(genres, pageWidth / 2, 155, { align: 'center' });
    if (director) doc.text(`Directed by ${director}`, pageWidth / 2, 165, { align: 'center' });
    if (stars) {
      const castText = `Starring: ${stars}`;
      const castLines = doc.splitTextToSize(castText, contentWidth - 20);
      doc.text(castLines, pageWidth / 2, 178, { align: 'center' });
    }

    // Contact info at bottom
    doc.setFontSize(9);
    doc.setTextColor(130, 130, 130);
    if (canonicalUrl) doc.text(canonicalUrl, pageWidth / 2, 260, { align: 'center' });
    if (imdbUrl) doc.text(imdbUrl, pageWidth / 2, 267, { align: 'center' });
    doc.text('Distributed via BLOXoffice', pageWidth / 2, 277, { align: 'center' });

    // WHAT: Content pages — render each section the filmmaker has edited
    if (content_sections && content_sections.length > 0) {
      doc.addPage();
      y = margin;

      // White background for content pages
      for (let i = 0; i < content_sections.length; i++) {
        const section = content_sections[i];

        checkPageBreak(30);

        // Section header
        doc.setFillColor(220, 50, 50);
        doc.rect(margin, y, contentWidth, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(12);
        doc.text(section.title.toUpperCase(), margin + 4, y + 6);
        y += 14;

        // Section body — strip HTML and wrap text
        const plainText = section.content
          .replace(/<[^>]*>/g, ' ')
          .replace(/&nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/\s+/g, ' ')
          .trim();

        doc.setTextColor(40, 40, 40);
        doc.setFontSize(10);
        const lines = doc.splitTextToSize(plainText, contentWidth);

        for (let j = 0; j < lines.length; j++) {
          checkPageBreak(6);
          doc.text(lines[j], margin, y);
          y += 5;
        }

        y += 10;
      }
    }

    // WHAT: Final page — footer with contact info
    doc.addPage();
    doc.setFillColor(15, 15, 15);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('Contact & Links', pageWidth / 2, 60, { align: 'center' });

    doc.setFontSize(11);
    doc.setTextColor(200, 200, 200);
    let linkY = 80;
    if (canonicalUrl) { doc.text(`Official Website: ${canonicalUrl}`, pageWidth / 2, linkY, { align: 'center' }); linkY += 10; }
    if (imdbUrl) { doc.text(`IMDb: ${imdbUrl}`, pageWidth / 2, linkY, { align: 'center' }); linkY += 10; }
    doc.text('Distribution: BLOXoffice (bloxoffice.net)', pageWidth / 2, linkY, { align: 'center' });

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(`Press Kit generated ${new Date().toLocaleDateString()}`, pageWidth / 2, 250, { align: 'center' });

    // WHAT: Convert to binary and upload via Base44
    const pdfBytes = doc.output('arraybuffer');
    const pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
    const pdfFile = new File([pdfBlob], `${filmTitle.replace(/\s+/g, '_')}_Press_Kit.pdf`, { type: 'application/pdf' });

    const { file_url } = await base44.asServiceRole.integrations.Core.UploadFile({ file: pdfFile });

    return Response.json({ file_url, filename: `${filmTitle.replace(/\s+/g, '_')}_Press_Kit.pdf` });
  } catch (error) {
    console.error('generatePressKitPDF error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});