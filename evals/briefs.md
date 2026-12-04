# Held-out briefs

Give a builder only the text inside one brief's quote block, followed by the shared harness note. Everything else on this page is for the person running the eval.

## Shared harness note

Append this to briefs 01 to 07, word for word:

> Put the finished work in this folder with `index.html` as the entry point. It must open from the file system or a simple static server with no build step and no network access except fonts. Add the `data-eval` attributes listed below to the elements described; they are only used by an automated test and can go on any element that fits.

## 01 · Lighthouse museum

> Make a website for the Skerry Point lighthouse museum. It's on a small island and people can only get there on the ferry. I want people to actually want to go.
>
> Facts: The tower is 31 m tall and was lit in 1884. The original second-order Fresnel lens is still in the lantern room. The last keeper, Ingrid Hale, left in 1979; her logbooks are on display. The ferry leaves Harbour Steps at 10:15 and 13:45, takes 40 minutes, and returns at 12:30 and 16:30. Entry is £9 for adults, £4 for children, free for under-5s. Closed Mondays and whenever the ferry is cancelled for weather.
>
> Hooks: `data-eval="plan-visit"` on the main way to plan a trip. `data-eval="last-return"` on the text that states the last ferry back.

Scenario: [01-lighthouse.json](scenarios/01-lighthouse.json)

## 02 · Pottery wheel booking

> Build a little app for our pottery studio so members can book wheel time. We have 4 wheels. Sessions are 2 hours. People always try to get Thursday evening.
>
> This week's sessions: Tuesday 10:00 (2 wheels free), Tuesday 18:00 (0 free), Thursday 10:00 (4 free), Thursday 18:00 (0 free), Thursday 20:00 (1 free), Saturday 10:00 (3 free). Members: Asha Rao, Tom Bell, Mira Kos.
>
> Hooks: `data-eval="slot-DAY-HHMM"` on each session's control, for example `slot-thu-2000`. `data-eval="confirm"` on the button that books. `data-eval="receipt"` on the confirmation that shows the booked session. A booking survives a page reload.

Scenario: [02-pottery.json](scenarios/02-pottery.json)

## 03 · Solar co-op dashboard

> We're a community solar co-op. Make a dashboard so members can see how much our roofs generated this month and what credit each household is owed. Treasurer checks it every Friday.
>
> November: School roof 4,180 kWh, Library 2,960 kWh, Depot 3,410 kWh. October: 5,020, 3,540, 3,980. Credit rate £0.11 per kWh, split by share. Households and shares: Ahmed 12%, Brennan 8%, Chu 15%, Diallo 10%, Evans 20%, Fischer 35%. Depot inverter was offline Nov 12 to Nov 15.
>
> Hooks: `data-eval="total-kwh"` on this month's total. `data-eval="household-Fischer"` on Fischer's row or card. `data-eval="outage"` on wherever the outage is explained.

Scenario: [03-solar.json](scenarios/03-solar.json)

## 04 · Typing tutor pricing

> Pricing page for Keybird, a typing tutor for kids aged 7 to 12. Parents buy it. Three plans: Free (3 lessons a week, 1 child), Family £4 a month or £36 a year (unlimited lessons, up to 4 children, progress emails), School £2 per pupil per year (class dashboard, minimum 20 pupils). There's a 14-day trial of Family.
>
> Hooks: `data-eval="billing-toggle"` on the monthly/yearly control if there is one. `data-eval="family-price"` on the Family price. `data-eval="start-trial"` on the trial action.

Scenario: [04-keybird.json](scenarios/04-keybird.json)

## 05 · Mail train game

> A small browser game: you're sorting letters into the right mail bags before the night train leaves. Should be playable in a couple of minutes, on a phone too.
>
> Hooks: `data-eval="start"` on whatever begins play. `data-eval="score"` on the running score. `data-eval="result"` on the end-of-round summary.

Scenario: [05-mail-train.json](scenarios/05-mail-train.json)

## 06 · Cast-iron kettle

> Product page for our cast-iron kettle. It comes in Ember (red), Moss (green) and Slate (gray), 0.8 L or 1.2 L. 0.8 L is £68, 1.2 L is £84. Slate 1.2 L is sold out until March. Works on gas, induction and open fire. Enamelled inside, needs no seasoning.
>
> Hooks: `data-eval="color-Moss"` and so on for each color control, `data-eval="size-1.2"` and `data-eval="size-0.8"`, `data-eval="price"` on the shown price, `data-eval="add"` on the add-to-bag action, `data-eval="bag-count"` on the bag count.

Scenario: [06-kettle.json](scenarios/06-kettle.json)

## 07 · Bike shop redesign

> This page for our bike repair shop looks like every other template. Make it better. Keep our info.
>
> Start from `fixtures/bike-shop-before.html`, copied into the folder as `before.html`.
>
> Hooks: `data-eval="book"` on the main booking action. `data-eval="hours"` on the opening hours.

Scenario: [07-bike-shop.json](scenarios/07-bike-shop.json)

## 08 · Signup critique

> Can you critique this signup page? Be honest. Don't change it yet.
>
> Start from `fixtures/signup-flawed.html`, copied into the folder as `signup.html`. Put the critique in `critique.md`.

No scenario. Grade against the key in `keys/08-signup.md`, which the builder must never see.
