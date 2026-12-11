import { Button, type ButtonProps } from '@mantine/core';

interface RoundedButtonProps extends Omit<ButtonProps, 'variant' | 'color'> {
    /** "filled" is the primary action, "default"/"outline" the secondary one. */
    variant?: 'filled' | 'default' | 'outline';
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    type?: 'button' | 'submit';
}

/** Thin wrapper that keeps the auth pages on the shared button system. */
export function RoundedButton({ variant = 'default', ...props }: RoundedButtonProps) {
    return <Button variant={variant === 'outline' ? 'default' : variant} {...props} />;
}

export default RoundedButton;
