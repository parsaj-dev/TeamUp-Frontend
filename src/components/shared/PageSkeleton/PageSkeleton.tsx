import { Skeleton, Stack } from '@mantine/core';

/** Route-level Suspense fallback and generic page loading placeholder. */
export function PageSkeleton() {
    return (
        <Stack gap="lg" py="xl" aria-busy="true" aria-label="Loading page">
            <Skeleton height={36} width="40%" radius="md" />
            <Skeleton height={16} width="70%" radius="md" />
            <Skeleton height={220} radius="md" />
            <Skeleton height={120} radius="md" />
        </Stack>
    );
}
