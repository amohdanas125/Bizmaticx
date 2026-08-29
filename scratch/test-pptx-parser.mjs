import JSZip from 'jszip';

// Test function for PPTX parsing logic
export async function parsePptxBuffer(arrayBuffer, title = '', client = '') {
  const zip = await JSZip.loadAsync(arrayBuffer);
  let thumbnailUrl = null;

  // 1. Look for thumbnail in docProps/thumbnail.jpeg
  const thumbEntry = zip.file(/docProps\/thumbnail\.(jpe?g|png)$/i)[0] || zip.file(/thumbnail\.(jpe?g|png)$/i)[0];
  if (thumbEntry) {
    const base64 = await thumbEntry.async('base64');
    const mime = thumbEntry.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    thumbnailUrl = `data:${mime};base64,${base64}`;
  }

  // 2. Find all slides in ppt/slides/slide*.xml
  const slideEntries = Object.keys(zip.files)
    .filter(name => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)[0], 10);
      const numB = parseInt(b.match(/\d+/)[0], 10);
      return numA - numB;
    });

  const parsedSlides = [];

  for (let i = 0; i < slideEntries.length; i++) {
    const xmlText = await zip.file(slideEntries[i]).async('text');
    // Extract text inside <a:t>...</a:t>
    const matches = xmlText.match(/<a:t[^>]*>([^<]+)<\/a:t>/g) || [];
    const textPieces = matches.map(m => m.replace(/<\/?a:t[^>]*>/g, '').trim()).filter(Boolean);

    let slideTitle = textPieces[0] || (i === 0 ? title : `Slide ${i + 1}`);
    let slideItems = textPieces.slice(1);

    parsedSlides.push({
      slideNumber: i + 1,
      title: slideTitle,
      subtitle: client || `SLIDE ${i + 1}`,
      client: client,
      items: slideItems.map(txt => ({ title: txt, text: '' })),
      rawTexts: textPieces
    });
  }

  return {
    thumbnailUrl,
    slideCount: slideEntries.length,
    slides: parsedSlides
  };
}

console.log("PPTX Parser test module created successfully.");
