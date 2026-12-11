import { Group, Text, Title } from '@mantine/core';
import styles from '../CreateProjectPage.module.css';

interface LabelWithAsteriskProps {
    children: React.ReactNode;
}

/**
 * Renders a Title component followed by a styled asterisk.
 * Used for required field labels.
 */
export function LabelWithAsterisk({ children }: LabelWithAsteriskProps) {
    return (
        <Group gap={4} wrap="nowrap" mb={8}>
            <Title order={3}>
                {children}
            </Title>
            {/* Custom styled asterisk */}
            <Text component="span" className={styles.textInputAsterisk} style={{ position: 'relative', top: '-2px', marginLeft: '2px' }}>*</Text>
        </Group>
    );
}