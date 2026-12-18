// export type MarketingPopup = {
//   id: string;
//   popup_type: 'welcome' | 'offer' | 'sale_timer' | 'announcement';
//   target_scope: 'global' | 'product' | 'service';
//   product_id?: string | null;
//   service_id?: string | null;

//   title: string;
//   description?: string;
//   image_url?: string;
//   logo_url?: string;

//   primary_cta_label?: string;
//   primary_cta_link?: string;

//   has_timer: boolean;
//   timer_end_at?: string;

//   show_after_seconds: number;
//   dismiss_cooldown_hours: number;
// };






export type PopupTheme = {
  accent?: string;      // gold accent: eyebrow, italic title text, icons
  text?: string;        // title colour
  muted?: string;       // description / secondary link colour
  buttonBg?: string;    // primary button background
  buttonText?: string;  // primary button text
  background?: string;  // any CSS background for the card
};

export type MarketingPopup = {
  id: string;
  popup_type: 'welcome' | 'offer' | 'sale_timer' | 'announcement';
  target_scope: 'global' | 'product' | 'service';
  product_id?: string | null;
  service_id?: string | null;

  eyebrow?: string | null; // NEW – small label above the title ("BEFORE YOU GO")
  title: string;           // wrap accent words in *asterisks*
  description?: string | null;
  image_url?: string | null;
  logo_url?: string | null; // shown as the round avatar

  primary_cta_label?: string | null;
  primary_cta_link?: string | null;
  secondary_cta_label?: string | null;
  secondary_cta_link?: string | null;

  has_timer: boolean;
  timer_end_at?: string | null;

  show_after_seconds: number;
  dismiss_cooldown_hours: number;

  theme?: PopupTheme | null;
};