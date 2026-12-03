import { getCollection } from 'astro:content';
import type { APIRoute, GetStaticPaths } from 'astro';
import { routes } from '../lib/portfolio.ts';
import { withBase } from '../lib/paths.ts';

export const getStaticPaths: GetStaticPaths = () => {

  const site = import.meta.env.SITE;
  return site ? [{ params: { seo: 'sitemap' }, props: { site } }] : [];
};

export const GET: APIRoute = async ({ props }) => {
  const projects = await getCollection('projects');
  const paths = ['', ...routes.map(route => route.href.slice(1)), ...projects.map(project => 'projects/' + project.data.routeId + '/')];
  const locations = paths.map(path => {
    const url = new URL(withBase(path, import.meta.env.BASE_URL), props.site).href;
    return '<url><loc>' + url.replaceAll('&', '&amp;') + '</loc></url>';
  });
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    locations.join('\n') + '</urlset>\n', { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
