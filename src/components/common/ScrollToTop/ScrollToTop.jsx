import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { readListMemory } from '../../pages/Blog/listMemory';

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    // If there's a hash (anchor link), scroll to that element
    if (hash) {
      // Add a small delay to ensure the page has rendered
      setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }, 100);
    } else if (navigationType === 'POP' && readListMemory()) {
      // Back (or Forward) to a Market Notes list that remembered its count
      // and scroll: the list puts the reader back where they were. WO-4.64.
    } else {
      // Otherwise, scroll to top when route changes
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
    }
  }, [pathname, hash, navigationType]);

  return null;
};

export default ScrollToTop;