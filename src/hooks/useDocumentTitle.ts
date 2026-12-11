import { useEffect } from 'react';

const SUFFIX = 'TeamUp';

/** Sets document.title for the current route. Pass undefined while the title is still loading. */
export function useDocumentTitle(title?: string) {
    useEffect(() => {
        document.title = title ? `${title} | ${SUFFIX}` : SUFFIX;
    }, [title]);
}
