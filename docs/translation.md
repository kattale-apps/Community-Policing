# Languages

The app has English and Luganda. The 🌐 button switches between them. It is at the top of the home screen, next to the Home button on the inner pages, in the police header, and at the foot of every page. The choice is saved on the phone and stays in force on every page until it is switched back.

## Where the text lives

- `src/lib/i18n.tsx` holds every word shown on screen: `en` for English and `lg` for Luganda. Screens read it with `const { t } = useLang()` and show `t.someKey`. Text with a number or name in it uses `fill(t.key, { n: 3 })`.
- `src/lib/categories.tsx` (`LG_NAMES`) holds Luganda names for the built-in incident categories: a short name under the picture and a formal name for police screens.
- `lg` must have every key that `en` has, or the typecheck fails. That keeps a new English line from slipping into the app with no Luganda.

## What stays as written

- **Names typed by people:** reporters' and officers' messages, names, places, station names, and category names an admin added or renamed. These are shown exactly as typed in every language.
- **Official records:** the outcome and handover reasons are saved in English in the occurrence log. The drop-down lists show them in the chosen language, but the record keeps a single wording.
- **Server error messages** (for example "A category with this name already exists.") are still in English.

## Before release

The Luganda was written without a native speaker. A native Luganda speaker should read every line of `lg` and `LG_NAMES` and correct them. The most important lines are on the citizen screens: the home screen, "What happened?", the category names, the track page and the account page.

To add a language (Lusoga, Runyankole/Rukiga, …), copy the `lg` block, translate it, and add it to `LANGUAGES` in `src/lib/i18n.tsx`. The 🌐 button then cycles through all of them.
