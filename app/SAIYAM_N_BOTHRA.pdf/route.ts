import { readFile } from 'node:fs/promises';

// Publishes the PDF from the project root, so replacing that one file updates the site.
export const dynamic = 'force-static';

export async function GET() {
  return new Response(await readFile('SAIYAM_N_BOTHRA.pdf'), { headers: { 'Content-Type': 'application/pdf' } });
}
