# CML Lab Inventory

A phone-first manufacturing inventory and QR label pilot. A labmate selects a synthetic tool or stock bin, generates a 40 × 12 mm label for a Phomemo D30, and scans it with the normal phone Camera to reopen its record. On a device’s first scan of a label, the editable form opens automatically. The pilot illustrates process and machine traceability, point-of-use identification, and the difference between individual assets and replenishable stock.

[Open the CML Lab Inventory pilot](https://vkhade10.github.io/cml/lab-inventory/)

## Add a new item

Click **Add new item**, enter the item details, then choose **Save item and create label**. Enter the process and machine short codes in uppercase. For an individual asset use quantity 1. For stock enter the amount and unit. Saving once adds the record to the searchable inventory, issues its permanent printed ID, and enables **Download PNG**. Canceling discards the draft. Editing the saved record keeps its printed ID.

Custom labels use a separate record group in the URL. On the original browser a scan opens the saved record. On a different browser a custom label opens a registration form with the codes from the printed ID. Item details remain local until shared workbook integration is deployed. The Excel download includes the items added on the current device.

## Current behavior

- Search six example records by item, process, machine, or tool type. Select a record to see quantity, location, tracking method, and replenishable status.
- Generate or download a monochrome 320 × 96 pixel PNG. Set the physical media and image size to 40 mm long by 12 mm high in Print Master. Use a solid white background and retain the space around the QR.
- The readable ID uses process code, machine code, R/N, and Eastern lab date/time. Additional generations in the same second within one open page receive a numeric suffix. Keep the generated link to reprint that label. A production system must allocate IDs centrally for concurrent users.
- Use **Edit record** on a sample before printing or on a labeled record afterward. Each label has its own saved details. Update item name, tool type, process, machine, tracking, replenishable status, quantity, unit, location, purchase URL and reference URLs. Previously entered field values are offered as suggestions. Printing freezes the readable ID.
- A first scan on a device prompts for registration. After saving, the same browser shows the saved details and an Edit record button. Safari and other browser profiles each have separate storage. Edits are private to the browser and clearing site data removes them. Download inventory (.xlsx) exports the sample rows and this browser’s saved label records to a workbook. Cross-device editing using the lab’s Teams workbook remains a separate deployment step.
- The QR links to a static catalog entry plus the printed ID in the URL fragment. Opening the link on another device loads the same sample and printed ID, with a form for that device. The fragment contains public demonstration data. Each new test label refers to a catalog example; issuing it does not reserve an item in a shared inventory.
- Excel is the editable source of the public sample catalog. Run the Python builder after changing it. Team-wide workbook writes, authentication, configurable field definitions, stock movement history, and audit history belong to the next implementation phase.

## Run locally

1. Extract the archive. Keep the `cml/lab-inventory/` directory structure.
2. From the directory **containing** `cml`, run `python -m http.server 8000 --bind 127.0.0.1`. Open `http://127.0.0.1:8000/cml/lab-inventory/`. The prebuilt site needs only a web browser.
3. To test with a phone on trusted lab Wi-Fi, serve on your computer's LAN interface instead, e.g. `python -m http.server 8000 --bind YOUR_LAN_IP`. Open `http://YOUR_LAN_IP:8000/cml/lab-inventory/` on the phone and generate the label from that address. Both devices need network access to that computer. A QR containing localhost points the phone to itself. Use the online HTTPS deployment for tests across networks.
4. For catalog edits, install Python 3.10+ and run `python -m pip install -r cml/lab-inventory/requirements.txt`. Edit **only synthetic** entries in `demo-inventory.xlsx` and run `python cml/lab-inventory/tools/build.py`. Commit the updated workbook and generated `catalog.js` together. Keep existing record keys and meanings stable so previously printed demo links resolve correctly.

## Publish under the existing GitHub portfolio

1. Open the repository that publishes `vkhade10.github.io`. In **Settings → Pages**, identify the current publishing source. Keep the existing homepage, theme, and deployment settings.
2. Copy this project's `cml/lab-inventory/` directory into the publishing root. With branch/root publishing, the entry file is `cml/lab-inventory/index.html`. With branch/docs publishing, it is `docs/cml/lab-inventory/index.html`. For a custom build, copy the static runtime files into `cml/lab-inventory/` inside the existing build output. For a generated site, keep the source workbook and Python script in the repository even if the build publishes only runtime files.
3. Runtime files are `index.html`, `style.css`, `app.js`, `workbook.js`, `qr.js`, and `catalog.js`. They use relative paths and have no external runtime dependencies. A nested project needs no additional DNS record.
4. Add a project link from the portfolio's existing projects list to `/cml/lab-inventory/`. Suggested entry: **CML Lab Inventory — Python and Excel prototype for tracing manufacturing tools and stock bins with phone-scannable labels.**
5. Commit to a feature branch, inspect the diff, and merge to the existing publishing branch. Verify the Pages deployment, visit the exact target URL on a phone, and generate a **fresh** test label there. Old locally generated labels still point to the host used when they were made.
6. Check one individual tool and one stock bin. Print both at full size using the actual roll, scan with the Camera app on a second phone, compare the displayed item name and printed ID, and verify the downloaded PNG can be reprinted. Record the outcome before making performance claims in a portfolio.

## Move the project to the lab's shared web page

1. **Agree on ownership and the durable URL.** Identify a lab maintainer, the university web contact, and the Teams channel that owns the workbook. Ask whether the lab page accepts static files, offers an HTTPS Python app host, or allows only a link to an approved service. If it is a CMS or Teams/SharePoint page, add a navigation link there and run the app on an approved host. Choose a short permanent address before bulk printing.
2. **Move a copy of the pilot first.** Create a test subdirectory at the destination, copy the six runtime files together, and open the destination URL with its trailing slash. Generate and scan a fresh label there. Relative assets and QR links use that site's address automatically. Validate with a real phone on the target network.
3. **Prepare the private workbook.** Create a separate lab-owned workbook in a Teams channel and assign the lab group access. Add named tables for inventory, field definitions and choices, item details, links, and activity. Preserve the printed ID separately from an immutable lookup key. Use synthetic test records first. Keep the real workbook, exported catalog, purchase details, and credentials out of the public repository and Pages build.
4. **Implement the shared Python service.** Add institutional Microsoft sign-in, delegated Graph access to the configured workbook, scan-to-register and edit forms, reusable categories, stock adjustments, and verification history. Configure the exact HTTPS sign-in callback for staging and production with the Microsoft 365 administrator. Store settings and secrets on the host. Confirm both the app and the workbook enforce lab-group access. The static pilot does not implement these services.
5. **Test collaboration and recovery.** With two authorized lab accounts, check that one registers an item and the other can retrieve it by scan, see newly added category choices, change its location, and update stock. Test sign-in returning to the scanned record, concurrent edits, repeated submissions, unavailable Excel, and an unauthorized visitor. Test workbook backup and restore on a copy.
6. **Preserve existing printed links.** Pilot URLs use `#sample-key/printed-ID`. A URL fragment is read by the browser and is not sent to the server in the HTTP request. Keep the original Pages path and its sample keys available. To move existing pilot scans, the destination must understand this legacy format or maintain an explicit mapping. If moving the demo itself, a small landing page at the original path can forward to the fixed, trusted destination and append `location.search + location.hash`. Test with an old physical sticker. If keeping the portfolio demo, leave its sample links there and issue new production labels pointing to the lab-owned domain. Avoid forwarding a demo label to a real tool without explicit registration and a verified mapping.
7. **Cut over and provide a rollback path.** Have the lab maintainer verify old and new labels, two-user access, and a test restore. Add a link on the lab's shared page. Start with one cabinet before expanding. Keep the old route reachable for existing stickers. If the cutover fails, revert the navigation link or forwarding page and reconcile any workbook updates made during the pilot. Record the domain owner, deployment instructions, workbook owner, and recovery steps for the next maintainer.

## Source map

| File | Role |
| --- | --- |
| `tools/build.py` | Builds the public catalog from Excel, validates keys and field values, and seeds the synthetic workbook if absent |
| `demo-inventory.xlsx` | Editable sample records |
| `catalog.js` | Generated sample data for static hosting |
| `qr.js` | Browser QR encoder, byte mode, QR versions 1–5, error correction L |
| `app.js` | Record editing, browser storage, search, label drawing, and scan routing |
| `workbook.js` | Excel snapshot export |
| `index.html`, `style.css` | Mobile interface and portfolio project notes |

## Evaluation for a manufacturing engineering portfolio

During a lab pilot, record scan success as successful scans / attempts by label size and device, and compare time to locate the same spare using the existing method and the labeled workflow. Report the number of observations and conditions alongside any results. No physical print measurements or operating savings are claimed in this demonstration.

## Developer check

For the optional encoder regression check, install Node.js 18 or newer and the Python package `reportlab`, then run `python cml/lab-inventory/tests/test_codes.py` from the archive root. It compares every supported QR version and an example deployment URL to an independent encoder using the same mask.
