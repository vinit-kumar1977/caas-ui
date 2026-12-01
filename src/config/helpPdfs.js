/**
 * PDF help for STATIC pages (stored in the frontend, not the backend).
 *
 * 1. Put the PDF in   public/help/
 * 2. Name it after the page key, e.g. public/help/projects.pdf
 *    (the panel shows the exact file name expected for each page when no PDF exists)
 *
 * Or map a page key to any file name here:
 *   projects: "/help/Project-Guide.pdf",
 */
const HELP_PDFS = {
  // projects: "/help/projects.pdf",
  // "iam.companies": "/help/companies.pdf",
};

export default HELP_PDFS;