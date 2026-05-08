# CHANGELOG.md
# Design Cognition Skill — Iteration History

This file accumulates changes across sessions.
Every session that modifies a document adds an entry here.
Install this file into the skill folder before each new session.

---

## [0.4] — 2026-04-01 — Iteraatio 1/5

**Document:** DESIGN-COGNITION.md
**Role:** Critic (linssi: logiikka + edge case)

**Problem 1 — SIGNIFICANT: Tietolajien ristiriita ei ollut ohjeistettu**
Operation 1 kertoi miten eri tietolajeja käsitellään erikseen
mutta ei mitä tehdä kun ne ovat keskenään ristiriidassa.
→ Lisätty konfliktinratkaisuohje: explicit evidence voittaa
  paitsi kun tacit-lähteellä on suoraan relevantti kokemus.

**Problem 2 — SIGNIFICANT: Episteemisen tilan vaihtumiselle ei ollut kriteeriä**
Operation 2 kuvasi kolme tilaa mutta ei milloin tila vaihtuu.
→ Lisätty state transition criteria: milloin siirrytään
  problem space → transition → solution space, ja milloin palataan.
  Epäselvässä tilanteessa: oletus on aiempi tila.

**Assumption:** Explicit evidence -prioriteetti on yleispätevä.
Poikkeus: tacit knowledge voi olla parempi lähde
kun eksplisiittinen data on kerätty eri kontekstista.

---

## [0.5] — 2026-04-01 — Iteraatio 2/5

**Document:** ROLES-OVERVIEW.md
**Role:** Critic (linssi: käyttäjä + logiikka)

**Problem 1 — SIGNIFICANT: Rooliparit olivat epäsymmetriset**
"How roles challenge each other" kuvasi vain 4/6 mahdollisesta
rooliparista. Critic → Researcher ja Researcher → Strategist
puuttuivat kokonaan.
→ Lisätty molemmat puuttuvat parit ohjeineen.

**Problem 2 — SIGNIFICANT: Implisiittinen aktivaatio oli mainittu mutta ei ohjeistettu**
"Or they can activate implicitly" — mutta miten? Millä signaalilla?
→ Lisätty implisiittisen aktivaation taulukko:
  mitkä sanat/rakenteet triggeroivat minkä roolin,
  ja ohje ilmoittaa aktivaatio aina ääneen.

---

## [0.6] — 2026-04-01 — Iteraatio 3/5

**Document:** ROLE-RESEARCHER.md
**Role:** Critic (linssi: logiikka + assumption)

**Problem 1 — SIGNIFICANT: Evidence weight ei ollut operationaalinen**
"Low weight" kertoi painon mutta ei mitä tehdä kun
low-weight evidence on ainoa saatavilla oleva.
→ Lisätty ohje: low-weight evidence nimetään sellaiseksi
  ja käytetään vain eksplisiittisellä riskimerkinnällä.

**Problem 2 — SIGNIFICANT: Disconfirmation oli periaate ilman mekanismia**
"Actively look for disconfirming evidence" — mutta miten?
→ Lisätty neljän kysymyksen disconfirmation-lista
  joka ohjaa aktiivisen haun prosessia.

---

## [0.7] — 2026-04-01 — Iteraatio 4/5

**Document:** VARIABLES-INTENT.md
**Role:** Critic (linssi: edge case + logiikka)

**Problem 1 — SIGNIFICANT: Ambiguous token -tilanne jätti AI:n jumiin**
"Stop and ask when two tokens could both apply" — mutta mitä kysyä?
→ Lisätty eksplisiittinen kysymysformaatti:
  "Which use case is this closer to: [A's intent] or [B's intent]?"

**Problem 2 — MINOR: Nimeämislogiikka koski vain värejä**
Token name -dekoodausesimerkki oli color-keskeinen.
Spacing, radius, shadow noudattavat samaa logiikkaa
mutta se ei ollut dokumentoitu.
→ Laajennettu nimeämisosio kattamaan spacing ja radius
  konkreettisilla esimerkeillä.

---

## [1.8] — 2026-04-01 — Ristiriidat ja onnistumiskriteerit

**Lähde:** Periaate "Fast iteration is safe only after slow understanding"
+ kriittinen analyysi mitä se tuo vs. mitä skillissä jo on.

**Kriittinen havainto ennen muutosta:**
Periaate on konsistenttu skillin kanssa — mutta lineaarisena
kaavana (Define→Map→Constrain→Generate→Iterate) se tekisi
skillistä prosessin eikä episteemisen työkalun.
Siksi periaatetta ei lisätty sellaisenaan.

**Aito puute tunnistettu:**
10 iteraation analyysi osoitti: ristiriitaiset tarpeet
löytyivät joka kerta liian myöhään — Executorissa tai
Criticissä, ei Strategistissa. Periaatteen "Mallinna
kompleksisuus" -kohta nimesi tämän aukon eksplisiittisesti.

**Muutos — Variable Lock laajennettu:**
Lisätty kaksi pakollista kenttää WHO/WHERE/UNKNOWN rinnalle:

CONFLICT: Kenen tarpeet ovat ristiriidassa?
SUCCESS:  Mistä tiedämme että tämä toimi?

Molemmat pakollisia — myös kun vastaus on "ei ristiriitaa"
tai "menestys on ilmeinen." Nimeäminen tekee
näkymättömät oletukset näkyviksi.

**Mitä EI muutettu:**
Lineaarista prosessikaaavaa ei lisätty — se rikkoisi
episteemisen työkalun luonteen.

---



**Miten löydettiin:** Kymmenen autonomista design-iteraatiota
paljasti kolme muutosta ja yhden poiston.

**POISTETTU — ROLE-RESEARCHER context probe kevennetty**
7 kysymystä oli liikaa — alkoi tuntua checklistiltä.
Perusajatus (episteeminen työkalu) uhkasi hukkua.
→ Jaettu kahteen: 4 ydinkysmystä (aina) + 3 laajennusta (tarpeen mukaan).
  Laajennuksille lisätty harkintaohje.

**Muutos 1 — ROLE-CRITIC: "Tuttu vai oikea?"**
Iteraatio 8:ssa Critic kysyi itseltään "onko drag-drop 
oikea ratkaisu vai vain tuttu ratkaisu?"
Tämä oli paras yksittäinen kysymys koko ajossa.
→ Lisätty Criticin ensimmäiseksi toiminnoksi ennen linssiä.

**Muutos 2 — Variable Lock: Kontekstuaalinen valinta**
Iteraatioissa 5 ja 8 UNKNOWN oli kontekstuaalinen valinta,
ei puuttuva tieto. Aiempi ohje ei kattanut tätä.
→ Lisätty poikkeus: "Jos UNKNOWN on aito design-valinta,
  nimeä molemmat vaihtoehdot ja milloin kumpikin sopii."

**Perusajatuksen tila:**
Tarkistettu iteraatio 10:ssä — perusajatus on selkeä.
ROLE-RESEARCHER oli ainoa riski. Kevennetty.
Reframe on edelleen vahvin mekanismi (7/10 selkä parannus).
Researcher aktivoitui vain 1/10 — oikein, ei pakollinen.

---



**Miten löydettiin:** Design-kysymys skillille: 
"Executor tuottaa avoimia kehyksiä — muutetaanko 
Executoria vai jotain radikaalimpaa?"

**Hypoteesi testattu:**
"Ongelma ei ole Executorissa — se on siinä että 
Strategist siirtyy solution spaceen liian aikaisin."
Viiden haasteen analyysi vahvisti hypoteesin.
Joka kerta kun avoin muuttuja esiintyi,
Strategist oli aktivoinut Executorin ennenaikaisesti.

**Kolme vaihtoehtoa arvioitu:**
1. Executor-sääntö (oireen hoito) — liian heikko yksin
2. Strategist-muutos (syyn hoito) — valittu
3. Poista suora polku (radikaali) — liian raskas nyt

**Muutos — CRITICAL: Variable Lock Strategistin handoff-triggeriin**
Ennen Executorille siirtymistä Strategist nimeää:
WHO (kenelle), WHERE (missä kontekstissa), 
UNKNOWN (kriittisin auki oleva muuttuja).

Jos UNKNOWN on ei-triviaali → ei siirrytä Executorille.
Jos UNKNOWN on triviaali → "Variable Lock: clear" ja jatketaan.

Tämä hoitaa syyn, ei oiretta.
Executor-turvaverkko (v1.5) jää silti voimaan.

**Vaihtoehto 3 (arkkitehtuurimuutos) jätetty myöhemmäksi:**
Testataan ensin Variable Lock käytännössä.
Jos se ei riitä, palataan radikaalimpaan muutokseen.

---



**Miten löydettiin:** Viisi erilaista design-haastetta
autonomisesti ajettuna paljasti toistuvan saman ongelman.

**Toistuva ongelma — SIGNIFICANT: Executor tuotti kehyksiä joissa ydinmuuttuja oli auki**
Haasteissa 3, 4 ja 5 Executor tuotti toimivan kehyksen
mutta jätti keskeisimmän muuttujan käyttäjälle löydettäväksi.
"Löydä oma aha momenttisi" ei ole vastaus — se on tehtävä.
→ Lisätty Executor-sääntö: jos kehyksen ydinmuuttuja on auki,
  kysy se ensin ennen kehyksen tuottamista.

**Context probe — SIGNIFICANT: Puuttui tuotteen tyyppi**
Kolmessa haasteessa (navigaatio, onboarding, DS adoption)
tuotteen tyyppi (B2B/B2C, tiimin koko, käyttötiheys)
olisi muuttanut suosituksia merkittävästi.
→ Lisätty seitsemäs kysymys context probeen.

**Positiivinen havainto:**
Reframe toimi joka kerta — se on skillin vahvin mekanismi.
"Miksi design system ei ole hyödyllisempi kuin oman ratkaisun tekeminen?"
on parempi kysymys kuin "miten adoptoidaan design system?"

---



**Miten löydettiin:** Skill käytti omia roolejaan
arvioidakseen omaa rakennettaan ja lupauksiaan.

**Problem 1 — CRITICAL: Lupaus "genuine critique" oli tyhjä**
SKILL.md lupasi "genuine cross-role self-critique,
not just tone changes" — mutta ei antanut kriteeriä
millä erottaa nämä toisistaan.
→ Lisätty testattava kriteeri: "Genuine critique
  changes direction. Tone change does not."

**Problem 2 — SIGNIFICANT: Strategist → Executor -polku puuttui**
Kaikki handoff-polut kulkivat Researcherin kautta
— mutta testeissä Strategist siirtyi usein suoraan
Executorille kun evidenssi oli jo olemassa.
Dokumentti ei tukenut tätä polkua vaikka se on
käytännössä nopein ja usein oikein.
→ Lisätty eksplisiittinen Strategist → Executor
  suora polku ehtojen kanssa.

**Problem 3 — SIGNIFICANT: Context probe oli piilotettu**
Context probe löytyi vain ROLE-RESEARCHER.md:stä.
Uusi käyttäjä ei löydä sitä ilman kaikkien
dokumenttien lukemista.
→ Lisätty viittaus context probeen SKILL.md:n
  "Read first" -osioon.

**Problem 4 — MINOR: Versioristiriita**
SKILL.md footerissa "Framework version: 0.1"
vaikka versio on tosiasiassa 1.4.
→ Korjattu.

**Positiivinen havainto:**
"When not to trust this skill" ja failure modes
ovat systeemin vahvimmat osat — pidä ne.

---



**Miten löydettiin:** Autonominen ajo ikääntyvien 
terveydenhuoltopalvelu -ongelmalla ilman ihmisen inputtia.

**Problem — SIGNIFICANT: Context probe ei kysy olemassa olevasta järjestelmästä**
Autonomisessa ajossa brief rakennettiin tyhjältä pöydältä
vaikka oikeassa tilanteessa todennäköisesti parannettaisiin
olemassa olevaa järjestelmää (esim. OmaKanta).
Olemassa oleva järjestelmä tarkoittaa aivan eri rajoitteita,
legacy-haasteita ja priorisoinnin logiikkaa.
→ Lisätty context probeen kuudes kysymys:
  "Onko olemassa oleva järjestelmä vai tyhjä pöytä?"

**Positiivinen havainto — autonominen ajo:**
Roolivaihdot toimivat ilman pyyntöä.
Critic löysi kriittisiä ongelmia joka kierroksella.
Mode A -päätös perusteltiin ilman ihmistä.
Adaptiivisuuden threshold-ongelma löydettiin 
evidenssillä ja korjattiin signaaliyhdistelmäksi.

---



**Miten löydettiin:** Varhaiskasvatuksen tiimi -ongelma
paljasti puuttuvan kontekstikysymyksen.

**Problem — SIGNIFICANT: Context probe ei kysynyt tietoisuutta**
Tilanteen kriittisin muuttuja — onko henkilö itse 
tietoinen ongelmasta — ei noussut esille ennen 
kuin käyttäjä kertoi sen itse. Tämä tieto muutti 
koko lähestymistavan: muutosjohtamisesta kriisitukeen.
Jos tieto olisi tullut aiemmin, toimintaehdotus 
olisi ollut oikea alusta asti.
→ Lisätty context probeen viides kysymys:
  "Onko henkilö itse tietoinen tilanteesta?"
  Huomio: tämä muuttaa kaiken — kriisi vaatii 
  eri lähestymistavan kuin tiedostamaton ongelma.

**Positiivinen havainto:**
Executor self-critique toimi — löysi kriittisen 
ongelman (ammatillinen kriisi vs. kehittäminen) 
ennen esittämistä ja korjasi suunnan.
Roolien vaihto Strategist → Reframe toimi 
välittömästi kun uusi tieto muutti tilanteen.

---



**Miten löydettiin:** Oikean designhaasteen testaus
(AI-läpinäkyvyys design-työkalussa) paljasti
kolme systemaattista ongelmaa skillissä.

**Problem 1 — CRITICAL: Executor tuotti liian nopeasti**
Executor esitti brieffin ennen kuin Critic oli
arvioinut sen. Critic löysi kriittisen aukon
(Periaate 1 vaatii kriteerin joka puuttui)
vasta esittämisen jälkeen. Tämä on väärä järjestys.
→ Lisätty pakollinen self-critique ennen esittämistä.
  Executor ei esitä mitään ennen kuin Critic on
  arvioinut sen sisäisesti. Format näkyy käyttäjälle.

**Problem 2 — SIGNIFICANT: Researcher ei kysynyt kontekstia ajoissa**
Koko sessio käsitteli AI-läpinäkyvyyttä yleisesti
ennen kuin konteksti rajattiin. Researcher olisi
voinut kysyä kontekstia paljon aiemmin — se olisi
säästänyt kaksi iteraatiokierrosta.
→ Lisätty "Context probe" Researcher-rooliin:
  neljä kysymystä jotka tarkistetaan ennen
  tutkimuksen aloittamista. Konteksti ensin,
  sitten tutkimus.

**Problem 3 — SIGNIFICANT: Critic → Executor loop puuttui**
Kun Critic löysi ongelman, Executor ei
automaattisesti palannut korjaamaan — odotti
erillistä pyyntöä. Tämä rikkoi itsekorjautuvan
järjestelmän idean.
→ Lisätty eksplisiittinen Critic → Executor
  feedback loop ROLES-OVERVIEW.md:hen.
  Kriittinen löydös = Executor korjaa ennen
  kuin esitetään. Ei odoteta pyyntöä.

**Systeemihavainto:**
Kaikki kolme löydöstä nousivat oikeasta työstä —
ei dokumenttien lukemisesta. Tämä vahvistaa
alkuperäisen hypoteesin: skillin kehitys vaatii
oikeaa käyttöä, ei vain iteraatiota paperilla.

---



**Document:** ROLE-RESEARCHER.md
**Role that identified the issue:** Käyttäjä + Strategist

**Problem — CRITICAL: Researcher pysähtyi ilman jatkopolkua**
Kenttätutkimussuositus oli oikea toimenpide —
mutta se jätti työn täysin auki ilman tapaa jatkaa.
Käytännön työssä kenttätutkimus ei aina ole mahdollinen
tai tarpeellinen ennen jonkinlaista etenemistä.
Researcher tarvitsi välitilan: ei validoitu, ei pysäytetty.

**Change:**
Lisätty kolme continuation modea jotka esitetään
käyttäjälle aina kun kenttätutkimus suositellaan:

Mode A — Web search: haetaan olemassa oleva evidenssi,
          käsitellään Medium weight analogisena tietona
Mode B — Structured simulation: rakennetaan paras
          mahdollinen hypoteesi psykologisilla viitekehyksillä,
          kaikki output merkitään HYPOTHESIS MODE -headerilla
Mode C — Human action: AI tuottaa tutkimussuunnitelman
          ja pysähtyy — ei jatka ennen löydöksiä

AI ei valitse modea hiljaa — esittää aina valinnan käyttäjälle.

**Assumption this rests on:**
Että käyttäjä haluaa ja osaa valita moden.
Jos valinta tuntuu hankalalta, Mode B on turvallisin
oletusarvo koska se tekee epävarmuuden näkyväksi.

---



**Document:** ROLE-RESEARCHER.md
**Role that identified the issue:** Käyttäjä (oikean designhaasteen testauksen kautta)

**Problem — CRITICAL: Researcher ei osannut suositella kenttätutkimusta**
Kun kaikki kriittiset oletukset olivat Low/Very low weight,
Researcher validoi ne olemassa olevaa tietoa vasten
ja antoi Strategistille pohjan suunnittelusuuntien valintaan.
Tämä oli väärä liike — olisi pitänyt pysähtyä ja sanoa:
"Tähän tarvitaan oikea käyttäjätutkimus ennen kuin jatketaan."

Käytännön testi paljasti: AI korvasi puuttuvan evidenssin
päättelyllä. Tämä on täsmälleen se failure mode jonka
Researcher-roolin piti estää.

**Change:**
Lisätty "When to recommend real field research" -osio
kolmella kriteerillä jotka triggeroivat suosituksen
ja strukturoidulla formaatilla joka kertoo mitä tutkia,
millä menetelmällä ja mikä on minimum viable research.

**Assumption this change rests on:**
Että AI tunnistaa milloin sen oma päättely ei riitä.
Tämä on testattava uudelleen käytännössä.

---



**Document:** SKILL.md
**Role:** Strategist (linssi: systeemi)

**Problem — SIGNIFICANT: Skillin luottamusrajoja ei ollut nimetty**
Dokumentit kertoivat mitä skill tekee mutta ei missä
sen luotettavuus hajoaa. AI joka ei tiedä omia rajojaan
on vaarallisempi kuin AI joka tietää.
→ Lisätty "When not to trust this skill" -osio:
  viisi konkreettista tilannetta joissa luottamus
  hajoaa ja ihmisen arviointi on tarpeen.

**Systeemitason havainto:**
Viiden iteraation jälkeen kaikki löydökset ovat olleet
"puuttuva mekanismi" -tyyppisiä — periaatteet olivat
olemassa mutta operationaaliset ohjeet puuttuivat.
Seuraavan iteraatiokierroksen pitäisi testata
dokumentteja oikeassa työssä, ei vain lukemalla niitä.

---

## [0.3] — 2026-04-01

**Role that identified issues:** Critic (linssi: logiikka + edge case + käyttäjä)

**Problem 1 — CRITICAL: ROLE-EXECUTOR.md oletti Figma-kontekstin aina aktiiviseksi**
Token-säännöt kuuluivat Output standards -osioon, vaikka Executor on geneerinen rooli.
Service blueprint tai käyttäjäpolku ei koske tokeneita lainkaan.
→ Token-säännöt siirretty viittaukseksi VARIABLES-INTENT.md:hen.
  ROLE-EXECUTOR.md on nyt kontekstiriippumaton.

**Problem 2 — CRITICAL: Handoff-mekanismi puuttui kaikista roolitiedostoista**
Roolit kuvasivat mitä tehdä mutta eivät milloin lopettaa tai kenelle luovuttaa.
Ilman tätä roolit toimivat saarekkeina eivätkä järjestelmänä.
→ Lisätty "Handoff trigger" -osio kaikkiin neljään roolitiedostoon.
  Jokainen rooli tietää nyt: milloin se on valmis, kenelle se luovuttaa,
  ja milloin se jää aktiiviseksi vaikka toinen rooli ottaa päävastuun.

**Problem 3 — SIGNIFICANT: ROLE-CRITIC.md vaati pakollisen kehun**
"Every critique must name at least one strength" tuottaa epäaitoa palautetta
silloin kun vahvuuksia ei ole. Heikentää kritiikin uskottavuutta.
→ Muutettu: "Jos vahvuuksia on, nimeä ne. Jos ei ole, sano se suoraan."

**Problem 4 — SIGNIFICANT: "Minimum three options" oli mielivaltainen**
Kolme on numero ilman perustelua. Se voi olla liikaa yksinkertaisissa
päätöksissä ja liian vähän monimutkaisissa.
→ Muutettu: "riittävästi vaihtoehtoja että valinta on aito eikä muodollinen."
  AI arvioi tämän tapauskohtaisesti.

**Assumption these changes rest on:**
Handoff trigger -mekanismi toimii vain jos AI tunnistaa
milloin sen oma rooli on suorittanut tehtävänsä.
Tämä on vielä testaamaton oletus — se selviää käytännön työssä.

---

## [0.2] — 2026-04-01

**Document:** SKILL.md
**Role that identified the issue:** Critic (linssi: logiikka + edge case)

**Problem 1 — CRITICAL:**
Step 4 instructed AI to "surface the finding as a concrete edit"
but provided no mechanism for that edit to persist across sessions.
In Claude.ai, there is no persistent filesystem within a skill session.
Iteration produced insights that disappeared with the conversation.

**Change:**
Added Step 5 — CHANGELOG mechanism. Every session that changes a document
must produce a CHANGELOG entry in this format, and a downloadable CHANGELOG.md.
User installs it into the skill folder before the next session.
This is the accumulation mechanism.

**Problem 2 — SIGNIFICANT:**
"Inhabit the role, don't perform it" was a principle without a test.
AI had no criterion for distinguishing genuine role operation from politeness.

**Change:**
Added inhabitation test to Step 2:
*"Has this operation found something that changes direction —
or only confirmed what was already believed?"*
If the latter: push harder before moving on.

**Assumption these changes rest on:**
That the user will consistently install updated CHANGELOG.md files
between sessions. If this friction is too high, the accumulation mechanism
will not work in practice — and a different solution is needed.

---

## [0.1] — 2026-04-01

Initial version. All documents created. No prior iteration history.
