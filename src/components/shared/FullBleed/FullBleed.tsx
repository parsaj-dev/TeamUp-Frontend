import React from 'react';
import {Box, BoxProps} from '@mantine/core';

interface FullBleedProps extends BoxProps {
    children: React.ReactNode;
    /** Additional padding at the bottom */
    paddingBottom?: string | number;
    /** Inset the content to the page gutter so its edges line up with the nav and footer. */
    gutter?: boolean;
    /**
     * plain: transparent, the page canvas shows through (default).
     * band: a full-width surface strip with hairline rules, for one emphasised section per page.
     */
    tone?: 'plain' | 'band';
}

/**
 * Breaks out of the app shell's gutter to span the viewport. Pages never paint their own
 * background: the canvas and its glow live on <body> (see global.css), so every page matches.
 */
const FullBleed = ({
                       children,
                       paddingBottom = 0,
                       gutter = false,
                       tone = 'plain',
                       ...otherProps
                   }: FullBleedProps) => {
    return (
        <Box
            style={{
                position: 'relative',
                left: '50%',
                right: '50%',
                marginLeft: '-50vw',
                marginRight: '-50vw',
                width: '100vw',
                overflow: 'hidden', // Prevent content overflow issues
                paddingBottom,
            }}
            data-tone={tone}
            className={tone === 'band' ? 'tu-band' : undefined}
            {...otherProps}
        >
            {/* Inner container to constrain content width */}
            <Box style={{ maxWidth: '100vw', margin: '0 auto', paddingInline: gutter ? 'var(--page-gutter)' : undefined }}>
                {children}
            </Box>
        </Box>
    );
};

export default FullBleed;
