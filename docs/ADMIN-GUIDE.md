# Admin guide

Open **/admin** and log in. Use the **Locale** switch (top right, English / বাংলা) to edit the Bangla text. An empty Bangla field shows the English text.

## 1. Change a price

**Pages → Home → Content → block "Plot prices (calculator)"**. Change the price per katha (in lakh) and click **Publish changes**. The calculator on the Home page, the calculator and the price table on "Plots and prices" use the same numbers. Also change the month in the texts ("July 2026") and the "from" prices on the page "The town".

## 2. Edit a page

**Pages → choose the page → Content**. Every part of the page is a block. Drag to change the order, open one to edit it, **Add Block** for a new one.
- In headings a new line is a new line, and `*word*` gets the second colour.
- **SEO** tab: title and description for Google.
- The slug of Home must stay `home`.

## 3. Photos and films of the site

**Pages → The site today → block "Gallery (photos + films)"**: add a photo (upload it in Media) or a film (address of an mp4 file). The filter All / Photos / Films counts by itself. The Home page has its own short list.

## 4. Write a guide

**Posts → Create New**: title, hero picture, text, SEO, publish. Then switch the Locale to বাংলা and write the Bangla title and text. The list is at `/blog`.

## 5. Menu and footer

**Header**: menu items. An item with **sub items** opens a panel; a sub item can have a short text and a picture. **Footer**: columns, office, links at the bottom. Click **Save**; the website changes at once.

## 6. Messages from visitors (leads)

**Form Submissions**. The three forms are "Site visit request", "Contact message" and "Job request". Under **Forms** you can change labels and add fields.

## 7. Papers to download

**Pages → How to buy** and **Pages → Master plan**, block "Drawings and papers": add a picture of a paper with a title and one line of text. Visitors can open it large and download it.

## 8. Password

`npm run user:password` sets a new password for an admin user.
