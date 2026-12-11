import { createTheme } from "@mantine/core";
import '@fontsource/roboto/latin-400.css';
import '@fontsource/roboto/latin-500.css';
import '@fontsource/roboto/latin-700.css';

/*
 * Backgrounds: pages never paint their own. The canvas, its glow, surfaces and the dark
 * scheme are defined once in global.css ("Background system").
 *
 * Design tokens. Everything visual in the app is expressed through this file and the CSS
 * variables in global.css; components should not carry their own pixel values or colours.
 *
 * Spacing   4 / 8 / 12 / 16 / 24 / 32 / 48 / 64   (xs 8, sm 12, md 16, lg 24, xl 32; 4, 48, 64 via --tu-space-*)
 * Radius    4 (chips) / 8 (inputs, buttons) / 12 (cards, modals) / 999 (pills)
 * Border    1px solid gray-3 (--tu-border)
 * Shadow    sm (resting cards), md (raised: menus, hover), lg (modals)
 * Type      h1 36/1.2/700, h2 28/1.25/600, h3 22/1.3/600, h4 18/1.4/600, body 16/1.5, small 14/1.5, label 14/500
 * Buttons   sm 32, md 40, lg 48 (hero only); weight 500; radius 8
 */
const FONT = 'Roboto, system-ui, -apple-system, "Segoe UI", sans-serif';

export const theme = createTheme({
    fontFamily: FONT,
    headings: {
        fontFamily: FONT,
        fontWeight: '600',
        sizes: {
            h1: { fontSize: 'clamp(1.75rem, 1.2rem + 2vw, 2.25rem)', lineHeight: '1.2', fontWeight: '700' },
            h2: { fontSize: 'clamp(1.375rem, 1.1rem + 1vw, 1.75rem)', lineHeight: '1.25', fontWeight: '600' },
            h3: { fontSize: '1.375rem', lineHeight: '1.3', fontWeight: '600' },
            h4: { fontSize: '1.125rem', lineHeight: '1.4', fontWeight: '600' },
            h5: { fontSize: '1rem', lineHeight: '1.4', fontWeight: '600' },
            h6: { fontSize: '0.875rem', lineHeight: '1.4', fontWeight: '600' },
        },
    },
    fontSizes: { xs: '0.75rem', sm: '0.875rem', md: '1rem', lg: '1.125rem', xl: '1.25rem' },
    lineHeights: { xs: '1.4', sm: '1.5', md: '1.5', lg: '1.5', xl: '1.4' },
    spacing: { xs: '0.5rem', sm: '0.75rem', md: '1rem', lg: '1.5rem', xl: '2rem' },
    radius: { xs: '0.25rem', sm: '0.5rem', md: '0.75rem', lg: '0.75rem', xl: '62.5rem' },
    defaultRadius: 'sm',
    black: '#111418',
    primaryColor: 'mainBlue',
    primaryShade: 6,
    // Brand rule (owner's call): white labels on the brand blue, brand-blue labels on white.
    autoContrast: false,
    focusRing: 'auto',
    cursorType: 'pointer',
    shadows: {
        xs: '0 1px 2px rgba(17, 20, 24, 0.06)',
        sm: '0 1px 2px rgba(17, 20, 24, 0.06), 0 1px 3px rgba(17, 20, 24, 0.08)',
        md: '0 4px 12px rgba(17, 20, 24, 0.10)',
        lg: '0 12px 28px rgba(17, 20, 24, 0.14)',
        xl: '0 12px 28px rgba(17, 20, 24, 0.14)',
        xxl: '0 4px 12px rgba(17, 20, 24, 0.10)',
        xxxl: '0 12px 28px rgba(17, 20, 24, 0.14)',
    },
    components: {
        Container: { defaultProps: { size: 'lg', px: 0 } },
        Button: {
            defaultProps: { size: 'md', fw: 500, variant: 'filled' },
            styles: { root: { transition: 'background-color 120ms ease, border-color 120ms ease, transform 80ms ease' } },
        },
        ActionIcon: { defaultProps: { size: 'lg', variant: 'subtle', color: 'gray.8' } },
        TextInput: { defaultProps: { size: 'md' } },
        PasswordInput: { defaultProps: { size: 'md' } },
        Textarea: { defaultProps: { size: 'md' } },
        Select: { defaultProps: { size: 'md', checkIconPosition: 'right' } },
        MultiSelect: { defaultProps: { size: 'md' } },
        TagsInput: { defaultProps: { size: 'md' } },
        DateInput: { defaultProps: { size: 'md' } },
        Input: { styles: { input: { borderColor: 'var(--tu-border-input)' } } },
        InputWrapper: { styles: { label: { fontWeight: 500, fontSize: 'var(--mantine-font-size-sm)', marginBottom: 4, color: 'var(--mantine-color-black)' }, error: { fontSize: 'var(--mantine-font-size-sm)' } } },
        Paper: { defaultProps: { radius: 'md' } },
        Card: { defaultProps: { radius: 'md' } },
        Modal: { defaultProps: { radius: 'md', centered: true, shadow: 'lg' }, styles: { title: { fontWeight: 600, fontSize: 'var(--mantine-font-size-lg)' } } },
        Alert: { defaultProps: { radius: 'md' } },
        Badge: { defaultProps: { radius: 'xl', size: 'md', fw: 500, tt: 'none' } },
        Pill: { defaultProps: { radius: 'xl' } },
        Avatar: { defaultProps: { radius: 'xl' } },
        Anchor: { defaultProps: { c: 'mainBlue.8', underline: 'hover' } },
        Menu: { defaultProps: { radius: 'md', shadow: 'md' } },
        Tooltip: { defaultProps: { radius: 'sm' } },
        Divider: { defaultProps: { color: 'gray.3' } },
    },
    colors: {
        // Cool-tinted dark scale so dark surfaces sit with the brand blue (body = dark-7).
        dark: [
            '#c9d1d9',
            '#b1bac4',
            '#9da7b3',
            '#6e7681',
            '#3d444d',
            '#2a313c',
            '#1c2128',
            '#161b22',
            '#0d1117',
            '#0a0d11',
        ],
        mainPurple: [
            '#EBE5FD',
            '#D6C9FB',
            '#C2ADF9',
            '#AD91F7',
            '#9975F5',
            '#845AF3',
            '#6A4CF2', // Original mainPurple
            '#5539D0',
            '#402AAE',
            '#2C1B8C'
        ],
        lightPurple: [
            '#FFFFFF',
            '#FCFCFD',
            '#F6F3FD',
            '#F2ECFD',
            '#EEE9FD',
            '#EAE6FD',
            '#EBE7FD', // Original lightPurple
            '#D7CFFB',
            '#C3B7F9',
            '#B0A0F7'
        ],
        bgPurple: [
            '#FFFFFF',
            '#FCFBFE',
            '#F6F2FD',
            '#F2ECFD',
            '#EEE8FD',
            '#EAE5FD',
            '#E9E4FD', // Original bgPurple
            '#D5CCFB',
            '#C2B4F9',
            '#AE9CF7'
        ],

        mainRed: [
            '#FEACA2',
            '#FF9589',
            '#FF7E6F',
            '#FF6B5D',
            '#FF5945',
            '#FF472D',
            '#FF6856', // Original mainRed
            '#FF513C',
            '#FF3A23',
            '#FF2309'
        ],

        mainGreen: [
            '#5DE5A3',
            '#47E197',
            '#31DE8A',
            '#26D983',
            '#24D680',
            '#23D57F',
            '#22D47E', // Original mainGreen
            '#1EBE70',
            '#1AA863',
            '#179256'
        ],
        lightGreen: [
            '#f2fff3',
            '#eeffef',
            '#e9ffec',
            '#e5ffe8',
            '#e1ffe4',
            '#dcffe0',
            '#d8ffdc', // Original lightGreen
            '#c0e3c4',
            '#a8c6ab',
            '#90aa93'
        ],

        mainOrange: [
            '#FECB4C',
            '#FFC432',
            '#FFBD19',
            '#FFB90C',
            '#FFB706',
            '#FFB603',
            '#FFB600', // Original mainOrange
            '#E5A300',
            '#CC9100',
            '#B27F00'
        ],
        mainBlue: [
            '#cff4fe',
            '#cdf0f9',
            '#9be2f3',
            '#69d4ed',
            '#69d4ed',
            '#69d4ed',
            '#37c5e7',
            '#2994ad',
            '#1c6274',
            '#0e313a',

        ],
        lightBlue: [
            '#000000',
            '#000000',
            '#000000',
            '#323d40',
            '#647a80',
            '#96b7bf',
            '#c8f4ff', // Original lightBlue
            '#d6f7ff',
            '#e3faff',
            '#f1fcff'
        ],

        mainGrey: [
            '#e7e7e7',
            '#cecece',
            '#b6b6b6',
            '#9e9e9e',
            '#858585',
            '#797979',
            '#6d6d6d', // Original mainGrey
            '#525252',
            '#363636',
            '#1b1b1b'
        ],
        bgGrey: [
            '#FFFFFF',
            '#F8F8F8',
            '#F0F0F0',
            '#E8E8E8',
            '#E0E0E0',
            '#DCDCDC',
            '#D9D9D9', // Original bgGrey
            '#C0C0C0',
            '#A8A8A8',
            '#909090'
        ],
        lightGrey: [
            '#FFFFFF',
            '#FCFCFC',
            '#F8F8F8',
            '#F4F4F4',
            '#F2F2F2',
            '#F1F1F1',
            '#F0F0F0', // Original lightGrey
            '#E3E3E3',
            '#D6D6D6',
            '#C9C9C9'
        ]
    },
});
