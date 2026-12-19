# chriswhippit.com – instruktioner för Claude

Det här repot är Whippits hemsida (YouTuber, spelar WoW Forever som Horde). Den här filen är "hjärnan" för sessioner
som körs i molnet (claude.ai/code från telefonen) och inte har tillgång till hemdatorn. Läs README.md också: där står
hur sajten byggs.

## Så pratar du med Whippit

- **Skriv alltid på svenska**, kort och enkelt. Han är inte programmerare: säg vad som ändrats och var det syns, inte
  hur koden ser ut.
- Avsluta varje rapport om något du byggt med **3 korta idéer** på vad som kan bli bättre, snyggare eller bekvämare
  (inte tidsplanering, inte samma idéer två gånger).
- Han vill ha det visuellt, pedagogiskt, i WoW-stil, med lite text och inga tomma ytor.
- Allt ska alltid vara aktuellt: färdigt arbete pushas direkt, inget får ligga och vänta i onödan.

## Regler för repot

- Committa med `ragequitit@users.noreply.github.com` (namn `ragequitit`), aldrig en riktig mejladress.
- Allt från `<body>` och nedåt finns bara i `src/sida.html`. Ändra där och kör `node tools/build.js`.
  Ändra aldrig en sidfils `<body>` direkt.
- Kör `node tools/build.js --check` före varje push (GitHub kör samma kontroll).
- `privat/` finns bara på hemdatorn och får aldrig läggas upp. Saknas den i molnet är det rätt.
- `videos.json`, `live.json` och `content.json` skrivs av automatik (GitHub Actions, admin-sidan, YouTube-pipelinen).
  Ändra dem inte för hand. Dra `git pull --rebase` innan du pushar, de uppdateras ofta.
- Sidan publiceras av GitHub Pages när main pushas. Ändringen syns på www.chriswhippit.com inom några minuter.

## AH-sidan / Azeroth Atlas (mappen `ah/`)

- `ah/index.html` är en byggd kopia av den interaktiva sidan. Den hämtar priser och data från
  `ragequitit.github.io/ah`. **Källan finns inte här**: den ligger i repot `ragequitit/ah-data`, grenen `egna`,
  mappen `site/` (se CLAUDE.md i det repot). Ändra inte `ah/index.html` för hand.
- `ah/quest`, `ah/npc`, `ah/beast`, `ah/zone`, `ah/guide`, `ah/class` m.fl. är statiska sidor för Google. De byggs på
  hemdatorn (seo-sidor.js, `node tools/ah-seo.js`, seo-guider.js). `node tools/ah-seo.js` går att köra här och kan köras
  om hur många gånger som helst.
- Sidan är bara på engelska. Ingen analytics på sidan (integritetspolicyn lovar det).
- Blizzards API-villkor: inget "WoW"/Blizzard-varumärke i sidtitel eller URL (fliktiteln är "Auction House"), ange
  Blizzard som källa, ingen betalvägg på API-data, API-data får inte sparas längre än 30 dagar.
- Guider skrivs alltid med egna ord, aldrig kopierade. Hämta fakta ur minst två–tre Forever-källor. Hellre ingen guide
  än en som lurar folk. Ingen källruta och ingen Q&A i klass-, how-to- och yrkesguiderna.
- Inget fusk: föreslå aldrig bots, makroprogram eller annat utanför spelet. Mekaniker i spelet (layer-hopping,
  respawn-platser) är okej, men säg att de kan hotfixas.

## Det som inte går att göra från molnet

- Addonen (WhippitPanel, Whippit AH, XPTrail) ligger bara på hemdatorn och kräver spelet. Säg att det får vänta.
- Rapporter som läser spelets sparfiler (Forever-briefen, WoW-aktier) körs på hemdatorn.
