# Phở Real | Vietnamese Cuisine & Venue

A five-page student project for Phở Real in Lemon Grove, California. The original business site is https://phorealsd.com/.

## Open the site

From this repository, run `python3 -m http.server 8000 --directory dist` and visit http://localhost:8000/. The published site uses plain HTML, CSS, and JavaScript. It has no package installation, build step, database, or server-side order endpoint.

| Page | File | Purpose |
| --- | --- | --- |
| Project overview | dist/project.html | Business selection, original problems, and redesign decisions |
| Restaurant | dist/index.html | Restaurant homepage, dishes, address, and opening hours |
| Menu | dist/menu.html | All 13 categories, search, size prices, and demonstration bag |
| Gallery | dist/gallery.html | Eight photos, category filters, and keyboard-accessible photo viewer |
| Visit & About | dist/visit.html | Restaurant background, directions, phone, hours, and FAQ |

## How the main feature works

The menu has 114 entries in 13 categories. Each dish is an HTML article. Names and prices appear in the HTML even before JavaScript runs. A dish with several sizes has a single size selector. To change a dish, edit its article in `dist/menu.html`, including the search text, displayed labels, item name, and prices in cents. Keep its item ID stable. The source prices and restaurant information reflect the review on December 4, 2026.

In `dist/assets/site.js`, `plain()` lowercases strings, decomposes Vietnamese accent marks, and maps đ to d. `applyFilters()` checks whether the active category matches and whether every search word occurs in the dish record. Typing starts a search across all categories. Selecting a category afterwards narrows those results. The page URL retains both choices.

The demo bag stores item IDs, sizes, and quantities in session storage, with an in-memory fallback. Current menu prices determine subtotals in whole cents. Finishing a demo order clears the bag. Nothing is sent to the restaurant and there is no checkout, payment, or collection of contact details.

The gallery opens the selected photo in a native dialog and moves within the current filter. Left and Right move between photos. Escape closes the dialog. The Visit & About FAQ uses native HTML details and summary elements.

## Publish

Import this folder into a GitHub repository. Include `dist`, `netlify.toml`, `photo-sources.json`, `licenses`, and this README. In Netlify, import that repository, leave the build command blank, and use `dist` as the publish directory. For a manual deploy, upload the unzipped `dist` folder to Netlify Drop.

## If the restaurant adopts the site

Share the homepage with the owner for review. The live restaurant still operates its own domain and ordering provider. Before launch, have the owner verify the menu prices, hours, photos, and which ordering URL they want diners to use. Search the four business pages and the project overview for `menu.html?order=1` to find the order buttons. Point them to the owner-approved provider, retire the classroom bag and project link on the production copy, and test a provider-approved ordering path. The academic copy can stay in demo mode.

Publish through a restaurant-owned account and connect the domain only with the owner’s authorization. Keep the previous site available during the switch so the owner can restore it if needed.

## Reproduce the classroom demo

1. Open the restaurant homepage. The gold Order Online button is centered over the food photograph. Select it to start demo ordering. Use the Project overview link in the footer to introduce the class analysis.
2. Search for `banh mi`. Five sandwiches appear. A search for `unfindabledish` shows the empty state. Choose Show all dishes to reset.
3. Choose Phở noodle soups. Set P1 to Large, add it, and open Demo bag. Increase the quantity to two. The displayed subtotal is $37.00. Finish the demo order and check the confirmation.
4. Open Gallery, choose Drinks, open Iced milk tea, then select Next to see Mango drink.
5. At a phone width, open the navigation, choose Menu, and select Bánh mì sandwiches. On Visit & About, expand the question about tofu.

## Sources and contributions

The student selected the approved restaurant, supplied the logo, identified the original usability problems, and proposed separate pages and a category menu. ChatGPT assisted with source research, menu organization, implementation, browser testing, and drafting the proposal and slides. Add any other team members' actual work before submission.

Restaurant information, menu prices, and photographs come from Pho Real's website. Individual photo sources are recorded in `photo-sources.json`. The uploaded logo is used as provided. The restaurant menu gives conflicting English and Vietnamese descriptions for platters R4 and R5, so those two entries use the English labels. DM Sans and Instrument Serif are distributed under the included SIL Open Font Licenses.
