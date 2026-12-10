/* ==========================================================================
   PAPILLON · brand
   The one file to touch when the real identity arrives.
   Name, wordmark, enquiry route, and the palette override all live here.
   ========================================================================== */
window.BRAND = {
  name: 'Papillon',
  legal: 'Papillon',
  group: 'Aphrodite Holding',
  groupUrl: 'https://aphroditeholding.com',

  /* Enquiry route. Set enquiryEmail to Papillon's own address when it exists;
     until then the enquiry panel falls back to the group switchboard. */
  enquiryEmail: '',
  phone: '+44 (0) 207 039 8500',
  phoneLabel: 'Group switchboard',

  /* Optional: a logo image URL. When empty the drawn wing mark is used. */
  logoUrl: '',

  /* Optional palette override, any CSS custom property.
     Example: { '--champagne': '#C9A227', '--oxblood': '#5E1B24' } */
  palette: {}
};
