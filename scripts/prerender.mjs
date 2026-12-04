import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const prerenderDir = path.join(rootDir, '.prerender');

const SITE_URL = 'https://usepunto.com';

const ROUTES = [
  {
    route: '/',
    outFile: path.join(distDir, 'index.html'),
    title: 'Punto app – Encuentra cofundador o socio para tu startup',
    description:
      'Punto es una app para emprendedores que buscan cofundador, socio o equipo para su startup. Haz match con personas que complementan tus habilidades. Únete a la lista de espera.',
  },
  {
    route: '/privacidad',
    outFile: path.join(distDir, 'privacidad', 'index.html'),
    title: 'Política de privacidad – Punto app',
    description:
      'Política de privacidad de Punto app (MCD Group): cómo recopilamos, utilizamos, protegemos y gestionamos los datos de los usuarios.',
  },
  {
    route: '/terminos',
    outFile: path.join(distDir, 'terminos', 'index.html'),
    title: 'Términos y condiciones – Punto app',
    description:
      'Términos y condiciones de uso de Punto app (MCD Group), la aplicación para emprendedores que buscan cofundador o socio.',
  },
  {
    route: '/aviso-legal',
    outFile: path.join(distDir, 'aviso-legal', 'index.html'),
    title: 'Aviso legal – Punto app',
    description:
      'Aviso legal e información identificativa de Punto app y MCD Group conforme a la LSSI-CE.',
  },
  {
    route: '/seguridad-infantil',
    outFile: path.join(distDir, 'seguridad-infantil', 'index.html'),
    title: 'Estándares de seguridad infantil – Punto app',
    description:
      'Estándares de seguridad infantil de Punto app (MCD Group): directrices sobre conductas prohibidas y protocolos de denuncia CSAE/CSAM.',
  },
  {
    route: '/eliminar-cuenta',
    outFile: path.join(distDir, 'eliminar-cuenta', 'index.html'),
    title: 'Eliminar cuenta – Punto app',
    description:
      'Cómo solicitar la eliminación de tu cuenta y datos personales en Punto app (MCD Group): desde la app o por correo electrónico.',
  },
];

function escapeHtmlAttr(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function normalizeSsrMotionStyles(html) {
  // Motion SSR emits inline initial styles (like opacity:0) that stay invisible if JS is disabled.
  return html.replace(/opacity:\s*0(?=[;"])/g, 'opacity:1');
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing built client template at ${templatePath}`);
  }
  const templateHtml = fs.readFileSync(templatePath, 'utf8');

  const ssrEntry = path.join(prerenderDir, 'prerender.js');
  if (!fs.existsSync(ssrEntry)) {
    throw new Error(`Missing SSR prerender bundle at ${ssrEntry}`);
  }

  const { renderRoute } = await import(pathToFileURL(ssrEntry).href);

  for (const item of ROUTES) {
    const rawMarkup = renderRoute(item.route);
    const visibleMarkup = normalizeSsrMotionStyles(rawMarkup);
    const safeTitle = escapeHtmlText(item.title);
    const safeTitleAttr = escapeHtmlAttr(item.title);
    const safeDesc = escapeHtmlAttr(item.description);
    const canonicalUrl = `${SITE_URL}${item.route}`;

    let pageHtml = templateHtml
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
        `<meta name="description" content="${safeDesc}" />`,
      )
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
        `<link rel="canonical" href="${canonicalUrl}" />`,
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:url" content="${canonicalUrl}" />`,
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:title" content="${safeTitleAttr}" />`,
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:description" content="${safeDesc}" />`,
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
        `<meta name="twitter:title" content="${safeTitleAttr}" />`,
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
        `<meta name="twitter:description" content="${safeDesc}" />`,
      )
      .replace('<div id="root"></div>', `<div id="root">${visibleMarkup}</div>`);

    if (item.route === '/') {
      pageHtml = pageHtml
        .replace('<!--HOME_JSONLD_START-->\n', '')
        .replace('    <!--HOME_JSONLD_END-->\n', '');
    } else {
      pageHtml = pageHtml.replace(
        /\s*<!--HOME_JSONLD_START-->[\s\S]*?<!--HOME_JSONLD_END-->/,
        '',
      );
    }

    fs.mkdirSync(path.dirname(item.outFile), { recursive: true });
    fs.writeFileSync(item.outFile, pageHtml, 'utf8');
  }

  fs.rmSync(prerenderDir, { recursive: true, force: true });
  console.log(
    'Pre-rendered static HTML for:',
    ROUTES.map((r) => r.route).join(', '),
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
