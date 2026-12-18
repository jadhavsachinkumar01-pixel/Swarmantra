# SwarMantra Dashboard

यह मौजूदा SwarMantra प्रोजेक्ट है। इसमें Vite, साधारण HTML/CSS/JavaScript और Supabase Authentication का उपयोग होता है। नया framework नहीं जोड़ा गया है।

## लोकल ऐप चलाना

1. VS Code में यह project folder खोलें।
2. Terminal खोलें।
3. चलाएँ:

   ```powershell
   npm.cmd run dev -- --host 127.0.0.1 --port 3000
   ```

4. ब्राउज़र में `http://127.0.0.1:3000` खोलें और अपने मौजूदा खाते से Login करें।
5. Production build जाँचने के लिए चलाएँ:

   ```powershell
   npm.cmd run build
   ```

## फ़ोल्डर कहाँ मिलेगा?

```text
src/
  app.js                         मुख्य dashboard शुरू करता है
  auth/
    auth.js                      Supabase login, signup और profile-role जाँच
    auth.css                     Login/signup का साझा रूप
    login/page.html              Login fields
    login/page.css
    login/page.js
    signup/page.html             Signup fields
    signup/page.css
    signup/page.js
  admin/                         Admin के अलग-अलग पेज
  artist/                        Artist के अलग-अलग पेज
  producer/                      Producer के अलग-अलग पेज
  release-builder/               Release बनाने के 15 अलग-अलग steps
  shared/
    components/                  Sidebar, header, toast और page helpers
    navigation/menus.js          Menu नाम और URL बदलने की जगह
    router/router.js             URL, refresh, Back/Forward और role guard
    services/                    अस्थायी frontend preview services
    state/release-draft.js       इस tab की memory में release draft
    pages/                       साझा छोटे page-render helpers
    styles/dashboard.css         Dashboard की साझा responsive styling
auth.js                           पुराने script URL का छोटा compatibility loader
index.html                        साझा page shell और navigation mount point
styles.css                        मौजूदा branding और आधारभूत styles
```

हर Dashboard पेज का अपना folder है और उसमें `page.html`, `page.css`, `page.js` हैं। उदाहरण: `src/admin/users/`। HTML में पेज की संरचना, CSS में उसी पेज की शैली और JS में उसका व्यवहार बदलें।

## Dashboard पेज कहाँ हैं?

### Admin

`src/admin/` में Overview, Analytics, User Management, Artist Management, Producer Management, All Music Releases, Release Approval Center, Pending/Approved/Rejected Releases, Distribution, DSP Partners, Royalties, Payments, Support, Notifications, Announcements, Activity Logs, Profile और Settings के अलग folders हैं। `artists/`, `add-artist/` और `add-producer/` अतिरिक्त pages हैं।

### Artist

`src/artist/` में dashboard, profile, producers, add-producer, producer-details, releases, add-release, singles, EPs, albums, draft/submitted/approved/rejected releases, audio/artwork, artist details, credits, lyrics, metadata, ISRC/UPC, date, stores, status, royalties, earnings, payment history, team, notifications, support और settings के अलग folders हैं।

### Producer

`src/producer/` में dashboard, profile, my-music, releases, add-release, singles, EPs, albums, draft/submitted/approved/rejected releases, audio/artwork, song title/language, genre, collaborators, credits, lyrics, ISRC/UPC, date, stores, submission/status, analytics, royalties, earnings, payment history, notifications, support और settings के अलग folders हैं।

## Release Builder के अलग-अलग पेज

हर step का अपना `page.html`, `page.css` और `page.js` है:

1. Release Type — `src/release-builder/release-type/`
2. Basic Information — `src/release-builder/basic-information/`
3. Artist Information — `src/release-builder/artist-information/`
4. Music Direction — `src/release-builder/music-direction/`
5. Song Credits — `src/release-builder/song-credits/`
6. Lyrics — `src/release-builder/lyrics/`
7. Track List — `src/release-builder/track-list/`
8. Track Title — `src/release-builder/track-title/`
9. Track Details — `src/release-builder/track-details/`
10. Audio Upload — `src/release-builder/audio-upload/`
11. Artwork Upload — `src/release-builder/artwork-upload/`
12. ISRC और UPC — `src/release-builder/isrc-upc/`
13. Store Selection — `src/release-builder/store-selection/`
14. Copyright Declaration — `src/release-builder/copyright-declaration/`
15. Final Review — `src/release-builder/final-review/`

अलग steps के बीच text इस browser tab की memory में रहता है। Refresh करने पर यह मिट जाता है। Audio और artwork केवल स्थानीय चयन हैं; कोई upload नहीं होता।

## छोटे बदलाव कैसे करें?

- **Menu का नाम या समूह:** `src/shared/navigation/menus.js` में संबंधित label बदलें।
- **Menu का URL:** उसी file में route slug बदलें; हर menu item के लिए matching folder मौजूद होना चाहिए।
- **किसी पेज का text/form:** उस पेज के `page.html` को बदलें।
- **किसी पेज का रंग/spacing:** उसी folder के `page.css` को बदलें।
- **किसी पेज का button/logic:** उसी folder के `page.js` को बदलें।
- **Sidebar/header/toast:** `src/shared/components/` में संबंधित file बदलें।
- **सभी pages की साझा styling:** `src/shared/styles/dashboard.css` बदलें।
- **Release steps का साझा data:** `src/shared/state/release-draft.js` बदलें। यहाँ `localStorage` का उपयोग नहीं होता।
- **Track List:** `src/release-builder/track-list/page.html`, `page.css`, `page.js`।
- **Track Title:** `src/release-builder/track-title/`।
- **Music Direction:** `src/release-builder/music-direction/`।
- **UPC/ISRC:** `src/release-builder/isrc-upc/`।
- **Store Selection:** `src/release-builder/store-selection/`।
- **Copyright:** `src/release-builder/copyright-declaration/`।
- **Final Review:** `src/release-builder/final-review/`।

सभी dashboard links `menus.js` के URL के अनुसार चलते हैं। Browser refresh, Back और Forward URL router संभालता है। Production hosting में `/admin/...`, `/artist/...`, `/producer/...` और `/release-builder/...` जैसे URLs को `index.html` पर rewrite करना आवश्यक है।

## कौन-सी चीजें असली हैं और कौन-सी preview?

- Login, signup और dashboard role मौजूदा Supabase Auth तथा `profiles.role` से आते हैं। Browser में दिया role भरोसे का स्रोत नहीं है।
- Artist, producer और release management मौजूदा Supabase tables में saved data पढ़ता/लिखता है। Support requests, announcements और team invitations अभी browser-session preview हैं।
- Admin preview releases को approve/reject कर सकता है; यह असली वितरण स्वीकृति नहीं है।
- Royalties, earnings, payments, analytics और DSP delivery जुड़े नहीं हैं। कोई नकली आँकड़ा या delivery confirmation नहीं दिखाया जाता।
- चुनी हुई audio/artwork फ़ाइलें अपलोड या सुरक्षित रूप से store नहीं होतीं।
- Role और table rename लागू करने के लिए `supabase/migrations/` में नई migration को Supabase project पर चलाएँ। केवल frontend बदलने से पुराने `label` role वाले profiles migrate नहीं होंगे।

## पुरानी files और backup

पुरानी `dashboard.js`, `app.js`, `appbackup.js` तथा अन्य root files हटाई नहीं गई हैं। मौजूदा auth URL `auth.js` के माध्यम से नए `src/auth/auth.js` तक जाता है। बदलाव से पहले की files `backups/before-modularization-2026-12-14/` में सुरक्षित हैं। `node_modules/` और generated `dist/` backup में शामिल नहीं हैं।
