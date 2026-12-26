import { createShikiHighlighter } from 'fumadocs-core/highlight/shiki';
import { rehypeCodeFromHighlighter } from 'fumadocs-core/mdx-plugins/rehype-code.core';
import { defineConfig } from 'fumadocs-mdx/config';
import { createHighlighter } from 'shiki';

// Fumadocs 17's default highlighter leaves shell arguments and flags uncolored, so keep Shiki.
const highlighter = createShikiHighlighter(() => createHighlighter({ themes: [], langs: [] }), {
  themes: { light: 'github-light', dark: 'github-dark' },
  defaultColor: false,
});

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: false,
    rehypePlugins: (v) => [
      () => rehypeCodeFromHighlighter(({ transformers }) => highlighter.override({ transformers })),
      ...v,
    ],
  },
});
