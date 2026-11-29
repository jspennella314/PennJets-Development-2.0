import React from 'react';
import HydrationWindow from './HydrationWindow.jsx';
import { beginHydration, readPageData, shouldHydrate } from './services/pageData';

/**
 * Mount the app: hydrate a prerendered page that carries its data, otherwise
 * render from nothing as the site always has. The two React entry points are
 * passed in so the choice can be tested without a browser bundle. WO-4.60.
 *
 * @returns {'hydrate'|'render'} which one was used
 */
export function mount({ container, doc, pathname, app, createRoot, hydrateRoot }) {
  const pageData = readPageData(doc);
  const tree = <React.StrictMode><HydrationWindow>{app}</HydrationWindow></React.StrictMode>;

  if (shouldHydrate(container, pageData, pathname)) {
    beginHydration(pageData);
    hydrateRoot(container, tree, {
      // A mismatch React recovered from by rendering again. Named, so it is
      // found in a console rather than passing as a minified code.
      onRecoverableError: (error) => {
        console.error('[hydrate] The prerendered page and the first render differed; React rendered again.', error);
      },
    });
    return 'hydrate';
  }

  createRoot(container).render(tree);
  return 'render';
}
