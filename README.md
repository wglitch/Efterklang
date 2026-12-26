# Efterklang
Statistik från Ekots två öppna RSS-flöden. Öppna index.html lokalt eller använd GitHub Pages med Settings → Pages → Source → GitHub Actions. Kör sedan Actions → Publicera statistik → Run workflow. Nästa publicering sker efter varje Ekot-körning. Inga ljud eller utskrifter i repot.

## Körning
Python 3.12 och ffmpeg behövs. Installera med `python -m pip install faster-whisper==1.2.1 numpy`. Kör `python collect.py` för 30 avslutade dygn eller `python analyze.py` för både insamling och talanalys. KBLab/kb-whisper-small hämtas första gången. Analysen sparar krypterade tidskodade utskrifter och matchande ordgrupper per avsnitts-ID. Sökorden finns i analyze.py. Startdata för 23 december kommer från pilotens Whisper-utskrifter med något andra avkodningsinställningar.

GitHub Actions försöker 02.27 och 14.27 UTC, samt manuellt under Actions → Ekot. Varje gång prioriteras de senaste saknade dygnen. Misslyckade avsnitt försöks igen. Kontrollera röda körningar och täckning i sidan. Kommandot behöver skrivrättighet på main. Tidigare träffar behålls i mentions.js. Byt inte ordlista utan att räkna om tidigare resultat.

## Tolkning
Rapporten mäter publicerade avsnitt och ordträffar. Den mäter inte antal unika nyheter, ämnenas sändningstid eller deltagare. Risken för systematiska fel är särskilt stor vid låg täckning. Kontrollera mot ett urval av originalen innan ni drar slutsatser.

## Dagens rubriker
Välj ett dygn i diagrammet. Direktlänkar använder #ÅÅÅÅ-MM-DD, exempelvis #2026-12-23. Radio och webb visas i samma lista. Pilotdagarna 23 och 24 december 2026 bygger på separat AI-genomgång. Nya radiorubriker och matchningar granskas på begäran i omgångar. Äldre automatiska rubriker kan innehålla fel.

## Underlag för genomgång
Ekot använder OpenSSL CMS och det publika certifikatet archive.pem. Bara krypterade filer laddas upp som Actions-artefakter i 30 dagar. archived.json kopplar avsnitt till artefakt-ID efter lyckad uppladdning. Förvara den privata nyckeln utanför repot. Den som har den kan läsa arkivet. Med autentiserad gh och OpenSSL 3 kan du hämta ett datumintervall till en ny lokal katalog med exempelvis `python batch.py 2026-12-24 2026-12-25 ~/Efterklang-privat.pem ~/granskning`. Radera klartexten efter granskning. Publicera endast rubriker i stories.js.

Varje sändning kan ge flera rubriker. Nästan likalydande rubriker återanvänds inom ett dygn. Samma nyhet kan fortfarande få olika formuleringar och olika händelser kan sammanblandas. Antal rubriker är därför inget mått på antalet unika nyheter. Källänkarna går till hela sändningar. Varken ljud eller fullständiga utskrifter sparas i repot.

## Omvärldsbevakning
Öppna #world. Sidan behöver HTTP för att hämta media.json, exempelvis via GitHub Pages. Arbetsflödet Omvärld kör media.py varannan timme och sparar ett rullande urval av rubriker, tider, källänkar och Ekot-omnämnanden från sex RSS-flöden. Vid fel behålls tidigare data och källan märks. Äldre versioner finns i Git-historiken.

Tidsjämförelsen gäller första sändningsstart och tidigaste RSS-träff inom samma svenska kalenderdygn och filter, på minutnivå. Automatiken jämför normaliserade ordstammar med Dice-likhet på minst 0,5 och minst två gemensamma ord. Sex Omni-par från pilotdagen har separata kopplingar i world.js. Granska länkarna före redaktionella slutsatser. Även vid full rubriktäckning kan flöden vara ofullständiga och matchningar felaktiga.

## Inom SR
Omvärld hämtar artikel-ID, rubrik och publiceringstid (published) från 30 offentliga Atom-flöden via api.sr.se. Redaktion avser flödet där artikeln finns. Program-ID och startdata kommer från SR:s Senaste nytt. Upprepade ID:n slås ihop och redaktioner för samma ID behålls. Vid ändrat sidformat ska insamlingen larma och lämna befintliga data kvar.

I #sr visas möjliga samband mellan webbpubliceringar och sändningar samma dag. För gruppering av SR:s webbrubriker i denna vy används minst 0,59 i ordlikhet. Kontrollera träffarna. Redaktionstillhörighet och tid visar inte vem som initierade nyheten. Insamlingen är ett löpande urval, utan historisk återfyllning av webben. Under Omvärldsbevakning kan Ekots webb, radio eller tidigaste observerade träff användas mot externa medier.

### Kvalitetskontroll av rubriker
Den 23 och 24 december 2026 har fått en separat AI-genomgång. Dessa dygn är inte representativa för den helautomatiska kvaliteten. Modellen får normalt hela sändningen med numrerade stycken och tidigare rubrikförslag. Varje förslag ska peka på ett nytt stycke. Ekospecial behandlas som en fördjupning med en rubrik. Ett nytt försök görs om förslagen är tomma eller för många. Siffror, korta telegram och enstaka nyheter kan falla bort i urvalet. Antalet rubriker ska inte användas som ett exakt mått på antalet nyheter.
