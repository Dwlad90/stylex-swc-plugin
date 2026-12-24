import './app.css';
// The carrier stylesheet, which gets the StyleX CSS. It is after `app.css`, so the
// cascade layers of StyleX are after the layer `resets`.
import '@stylexswc/turbopack-plugin/stylex.css';
import * as stylex from '@stylexjs/stylex';

import { globalTokens as $ } from '@/app/globalTokens.stylex';

export const metadata = {
  title: 'Next.js + StyleX',
  description: 'The expressive styling system for ambitious interfaces',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html {...stylex.props(styles.html, styles.reset)} lang="en">
      <body {...stylex.props(styles.reset, styles.body)}>{children}</body>
    </html>
  );
}

const styles = stylex.create({
  html: {
    colorScheme: 'light dark',
  },
  reset: {
    minHeight: '100%',
    padding: 0,
    margin: 0,
  },
  body: {
    backgroundColor: $.surfaceBg,
  },
});
