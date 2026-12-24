# Efterklang
Statistik från Ekots två öppna RSS-flöden. Öppna index.html lokalt eller använd GitHub Pages med Settings → Pages → Source → GitHub Actions. Kör sedan Actions → Publicera statistik → Run workflow. Nästa publicering sker efter varje Ekot-körning. Inga ljud eller utskrifter i repot.

## Körning
Python 3.12 och ffmpeg behövs. Installera med `python -m pip install faster-whisper==1.2.1 numpy`. Kör `python collect.py` för 30 avslutade dygn eller `python analyze.py` för både insamling och talanalys. Whisper base hämtas första gången. Analysen sparar bara matchande ordgrupper per avsnitts-ID. Sökorden finns i analyze.py. Startdata för 23 december kommer från pilotens Whisper-utskrifter med något andra avkodningsinställningar.

GitHub Actions försöker 02.27 och 14.27 UTC, samt manuellt under Actions → Ekot. Varje gång prioriteras senaste saknade dygnet och de två äldsta i fönstret. Misslyckade avsnitt försöks igen. Kontrollera röda körningar och täckning i sidan. Kommandot behöver skrivrättighet på main. Tidigare träffar behålls i mentions.js. Byt inte ordlista utan att räkna om tidigare resultat.

## Tolkning
Rapporten mäter publicerade avsnitt och ordträffar. Den mäter inte antal unika nyheter, ämnenas sändningstid eller deltagare. Risken för systematiska fel är särskilt stor vid låg täckning. Kontrollera mot ett urval av originalen innan ni drar slutsatser.
