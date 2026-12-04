// Gerado automaticamente por packages/admin/build.mjs — não edite à mão.
export type SasiBrand = 'sasi' | 'distributor' | 'client';
export type SasiTheme = 'light' | 'dark';
export type SasiThemeTokens = {
  readonly "text": {
    readonly "on-color": string;
    readonly "primary": string;
    readonly "secondary": string;
    readonly "tertiary": string;
    readonly "disabled": string;
    readonly "brand": string;
    readonly "error": string;
    readonly "positive": string;
    readonly "warning": string;
    readonly "blue": string;
    readonly "tangerine": string;
  };
  readonly "surface": {
    readonly "primary": string;
    readonly "secondary": string;
    readonly "tertiary": string;
    readonly "alpha-40": string;
    readonly "alpha-10": string;
    readonly "alpha-80": string;
    readonly "brand-alpha": string;
    readonly "error-alpha": string;
    readonly "positive-alpha": string;
    readonly "warning-alpha": string;
    readonly "accent-blue": string;
    readonly "accent-green": string;
    readonly "accent-tangerine": string;
    readonly "accent-yellow": string;
    readonly "code": string;
  };
  readonly "border": {
    readonly "green-subtle": string;
    readonly "blue-subtle": string;
    readonly "gray": string;
    readonly "secondary": string;
    readonly "gray-subtle": string;
    readonly "brand": string;
    readonly "error": string;
    readonly "positive": string;
    readonly "disabled": string;
    readonly "inverse": string;
  };
  readonly "bg": {
    readonly "brand": string;
    readonly "brand-hover": string;
    readonly "brand-active": string;
    readonly "secondary": string;
    readonly "secondary-hover": string;
    readonly "secondary-active": string;
    readonly "error": string;
    readonly "error-hover": string;
    readonly "error-active": string;
    readonly "tertiary-brand-hover": string;
    readonly "tertiary-brand-active": string;
    readonly "tertiary-error-hover": string;
    readonly "tertiary-error-active": string;
    readonly "tertiary-gray-hover": string;
    readonly "tertiary-gray-active": string;
    readonly "disabled": string;
    readonly "positive": string;
    readonly "positive-subtle": string;
    readonly "warning": string;
    readonly "warning-subtle": string;
  };
  readonly "illustration": {
    readonly "base": string;
    readonly "shadow": string;
    readonly "light": string;
  };
  readonly "input": {
    readonly "bg-error": string;
    readonly "bg-positive": string;
  };
  readonly "icon": {
    readonly "on-color": string;
    readonly "primary": string;
    readonly "secondary": string;
    readonly "tertiary": string;
    readonly "disabled": string;
    readonly "brand": string;
    readonly "error": string;
    readonly "positive": string;
    readonly "warning": string;
  };
};
export declare const themes: Record<SasiBrand, Record<SasiTheme, SasiThemeTokens>>;
export declare const theme: SasiThemeTokens;
