export type Cta = {
  label: string;
  href: string;
  variant?:
    | "primary"
    | "secondary"
    | "ghost"
    | "inverse"
    | "navy"
    | "lima"
    | "link";
};

export type NavItem = {
  label: string;
  href: string;
};
