import { fileURLToPath } from 'node:url';
export function developmentPreview() {
  return {
    name: 'local-design-preview',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (command !== 'dev') return;
        for (const [pattern, entry] of [['/__design/','DesignPreview.astro'],['/__pages/','PagePreview.astro'],['/__case-study/','CasePreview.astro']]) {
          injectRoute({ pattern, entrypoint: fileURLToPath(new URL('./' + entry, import.meta.url)) });
        }
      },
    },
  };
}
