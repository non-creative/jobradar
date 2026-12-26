/* Employers whose own hiring system can be read directly. 1444 pages, checked on 26 December 2026.
   One per line: page name ~ countries (N Netherlands, U United Kingdom, D Germany) ~ employer ~ name on the Dutch sponsor list ~ name on the UK sponsor list.
   A leading * means it is read by the scheduled job only, so a phone on its own stays quick. "-" means a different company has that name on the list.
   Part of this list was found with ats-scrapers by Kalil Bouzigues (MIT, see lib/NOTICES.txt). */
(function (g) {
const RAW = {
gh: `adyen~NUD~Adyen~Adyen N.V.~ADYEN N.V. LONDON BRANCH
affirm~U~Affirm~~AFFIRM UK LTD
airbnb~NUD~Airbnb~Airbnb Netherlands B.V.~Airbnb UK Limited
algolia~NUD~Algolia~~Algolia Limited
anthropic~UD~Anthropic~~Anthropic Limited
applovin~D~Applovin
asana~UD~Asana~~Asana Software UK Limited
autoscout24~ND~Autoscout24~AutoScout24 Nederland B.V.
blockchain~U~Blockchain~~Blockchain (GB) Limited
catawiki~NUD~Catawiki~Catawiki B.V.
celonis~NUD~Celonis~Celonis B.V.~Celonis Ltd
coinbase~UD~Coinbase~~CB Payments Ltd
commercetools~NUD~Commercetools~~Commercetools Ltd
complyadvantage~U~ComplyAdvantage~~IVXS UK Limited
contentful~NUD~Contentful~~CONTENTFUL (UK) LIMITED
contentstack~NU~Contentstack
databricks~NUD~Databricks~Databricks~Databricks UK Limited
datadog~NUD~Datadog~Datadog Netherlands B.V.~Datadog Ireland Limited
deliveroo~UD~Deliveroo~Deliveroo Netherlands B.V.~Roofoods Ltd t/a Deliveroo
ebury~NUD~Ebury~Ebury Partners Belgium SA/NV~Ebury Partners UK Ltd
elastic~NUD~Elastic~elasticsearch B.V.~Elasticsearch Limited
epicgames~U~Epicgames~~Epic Games UK ltd
figma~UD~Figma~~Figma UK Limited
fireblocks~UD~Fireblocks~~FIREBLOCKS UK INT'L LIMITED
flix~ND~Flix~FlixBus B.V.
flowtraders~NU~Flow Traders~Flow Traders B.V.
formlabs~UD~Formlabs~~Formlabs Inc (UK) Limited
fourthline~N~Fourthline~Fourthline
gitlab~NUD~GitLab~GitLab B.V.
gocardless~U~Gocardless~~GoCardless Limited
grafanalabs~NUD~Grafana Labs~Grafana Labs Netherlands B.V.~Grafana Labs Ltd
graphcore~U~Graphcore~~Graphcore Limited
gymshark~U~Gymshark~~Gymshark Ltd
hellofresh~NUD~HelloFresh~HelloFresh Benelux B.V.~Grocery Delivery E-services UK Ltd
helsing~UD~Helsing~~Helsing Limited
hubspotjobs~UD~HubSpot~HubSpot Netherlands B.V.~HubSpot UK Holdings Limited
imc~NU~IMC Trading~IMC Trading B.V.~IMC London Limited
intercom~UD~Intercom~~Intercom Software UK Limited
isaraerospace~D~Isar Aerospace
isomorphiclabs~U~Isomorphic Labs~~Isomorphic Labs Limited
janestreet~U~Jane Street~Jane Street Netherlands B.V.~Jane Street Europe Limited
lyft~UD~Lyft
mirakl~UD~Mirakl~~Mirakl Ltd
mongodb~UD~MongoDB~MongoDB Netherlands B.V.~MongoDB UK Limited
monzo~U~Monzo~~Monzo Bank Ltd
n26~D~N26
okta~UD~Okta~~Okta UK Ltd
peloton~U~Peloton~~Peloton Interactive UK Limited
prolific~U~Prolific~~Prolific Academic Ltd
raisin~UD~Raisin~~Raisin Platforms Limited
reddit~NUD~Reddit~Reddit Netherlands B.V.~Reddit UK Ltd
ripple~U~Ripple~~Ripple Markets UK Ltd
roblox~U~Roblox
samsara~NUD~Samsara~Samsara Nederland B.V.~Samsara Networks Limited
scaleai~U~Scale AI~~Scale AI Limited
scout24~D~Scout24
solarisbank~D~Solaris
stripe~NUD~Stripe~Stripe Netherlands B.V.~Stripe Payments UK Ltd
sumup~NUD~SumUp~SumUp Limited~SumUp Payments Limited
tide~UD~Tide~~Tide Platform Ltd
toast~UD~Toast~~Toasttab UK Limited T/A Toast
traderepublicbank~UD~Trade Republic~~TRADE REPUBLIC BANK GMBH - LONDON BRANCH
trivago~D~Trivago
twilio~U~Twilio~Twilio Netherlands B.V.~Twilio UK Limited
typeform~NUD~Typeform~~Typeform UK Limited
vercel~UD~Vercel~~Vercel UK Limted
verkada~U~Verkada~Verkada Netherlands B.V.~Verkada Limited
wolt~UD~Wolt~~Wolt Development UK Ltd
wpp~U~WPP~~WPP 2005 Limited
bolcom~N~bol~Bol.com B.V.
creativefabrica~N~Creative Fabrica~Creative Fabrica B.V.
flowfuse~U~FlowFuse
openup~ND~OpenUp~OpenUp Technologies B.V.
tulip~D~Tulip~~-
workato~NUD~Workato~~Workato UK Ltd
teampicnic~ND~Picnic~Picnic International B.V.
appinio~D~Appinio~~Appinio Limited
charlesriverassociates~UD~Charles River Associates~~CRA International (UK) Limited
dataiku~U~Dataiku~Dataiku B.V.~Dataiku Ltd
nearform~U~Nearform~~NearForm UK Limited
onetrust~NUD~Onetrust~OneTrust Netherlands~OneTrust Technology Limited
qualtrics~NUD~Qualtrics~Qualtrics Netherlands B.V.
oura~U~Oura
capstoneinvestmentadvisors~U~Capstoneinvestmentadvisors~~Capstone Investment Advisors (UK) LLP
nebius~NUD~Nebius~Nebius B.V.
capco~UD~Capco~~The Capital Markets Company (UK) Limited
anaplan~UD~Anaplan~Anaplan Nederland B.V.~Anaplan Limited
artefactlinkedin~UD~Artefact~Artefact Benelux~Artefact UK LTD
hsogroupbv~NUD~HSO~HSO International B.V.~-
voy~NUD~Voy~~Menwell Limited
suitsupply~NUD~Suitsupply~Suit Supply B.V.~Suit Supply UK Limited
flexport~NUD~Flexport~Flexport Group B.V.~Flexport International Limited
coveoen~NUD~Coveo~Coveo (Europe) B.V.~Coveo (Europe) B.V.
catapultsports~UD~Catapultsports~~Catapult Sports Limited
digicert~D~Digicert~~Digicert UK Limited
recordedfuture~U~Recordedfuture~~Recorded Future UK Limited
akqa~NUD~Akqa~AKQA B.V.~AKQA Ltd
baringa~NUD~Baringa~~Baringa Partners LLP
quince~UD~Quince
fanaticscollectibles~UD~Fanatics Collectibles~~Topps Europe Limited
nice~NUD~Nice~NICE Netherlands B.V.~Nice UK Ltd
sohohouseco~UD~Soho House~~Soho House Limited
wppmedia~NUD~WPP Media~WPP Media B.V.~WPP Media UK Limited
coreweaveu~NUD~CoreWeave~~Coreweave UK Limited
hudl~NU~Hudl~Hudl B.V.~Hudl UK Limited
bursonglobalcareers~NUD~Burson~Hill+Knowlton Strategies B.V.~Burson Group Limited
bridgebio~ND~BridgeBio~~BRIDGEBIO UK LIMITED
boxinc~NUD~Box~~Box.com (UK) Limited
finom~NUD~Finom~FINOM Payments B.V.
ultratendency~D~Ultratendency
gympass~NUD~Gympass~GymPass B.V.~Gympass UK Limited
xometryeurope~UD~Xometry~~Xometry UK Ltd
mozilla~NUD~Mozilla
agilerobotsse~D~Agile Robots
ecosio~UD~ecosio
via~NUD~Via~Via Technologies Europe B.V.~Via Transportation UK Ltd.
auto1group~ND~AUTO1 Group
realchemistry~U~Real Chemistry~~Weisscomm Partners Ltd t/a Real Chemistry
zoominfo~U~Zoominfo~~ZoomInfo UK LTD
fanduel~U~Fanduel~~FanDuel Limited
sharkninjaoperatingllc~NUD~SharkNinja~~SharkNinja Europe Ltd
quantium~U~Quantium~~Quantium Limited
knowbe4~NUD~KnowBe4~KnowBe4 NL, B.V.~KnowBe4 Uk Ltd
techary~NU~Techary~~Techary Limited
axon~NUD~Axon~Axon Public Safety B.V.~Axon Public Safety UK Limited
tailscale~U~Tailscale
keyfactorinc~UD~Keyfactor
cloudbeds~NUD~Cloudbeds
*sitimecorporation~N~SiTime~SiTime Netherlands B.V.
sytac~N~Sytac~Sytac B.V.
*alphafmcroles~N~Alpha Financial Markets Consulting~Alpha Financial Markets Consulting Netherlands B.V.
*appier~N~Appier~Appier Netherlands B.V.
*archlynkllc~N~ArchLynk~ArchLynk Netherlands B.V.
*levelworks~N~Level.works~Level.works Holding B.V.
*asm~N~ASM~ASM Europe BV~-
artefact~NU~Artefact~Artefact Benelux~Artefact UK LTD
*bloomreach~N~Bloomreach~BloomReach B.V.~BloomReach UK Ltd
*designbridge~N~Design Bridge and Partners~Design Bridge and Partners B.V.
dept~ND~DEPT®~Dept Holding B.V.~Dept UK Holding Ltd
davinciderivatives~N~Da Vinci~Da Vinci Derivatives B.V.
*eqtpartners~N~EQT~EQT Partners Netherlands B.V.
*gelbergroup~N~Gelber Group~Gelber Coöperatief U.A.
*gradyent~N~Gradyent~Gradyent B.V.
*headlandstechnologiesllc~N~Headlands Technologies~Headlands Technologies Europe B.V.
*highradius~N~HighRadius~HighRadius B.V.~HighRadius UK Limited
housinganywhere~N~HousingAnywhere Group~HousingAnywhere B.V.
*jetbrains~N~JetBrains~JetBrains N.V.
*maverickderivatives~N~Maverick Derivatives~Maverick Derivatives B.V.
*modulrfinance~N~Modulr~Modulr Finance B.V.
*nlcventures~N~NLC~NLC Ventures Netherlands
mediabrands~N~Omnicom Media~Mediabrands Netherlands B.V.
*oliver~N~OLIVER Agency~Oliver B.V.
*picarroinc~N~Picarro~Picarro B.V.
optiverus~NU~Optiver~Optiver Holding B.V.~Optiver UK Limited
*project44~N~project44~Project44 B.V.
*redwoodsoftware~N~Redwood Software~Redwood Software Nederland B.V.~Redwood Software UK Ltd
*rubrik~N~Rubrik~Rubrik The Netherlands B.V.~Rubrik UK Limited
*purestorage~N~Everpure~Pure Storage Netherlands B.V.
surepay~N~SurePay~SurePay B.V.
*systemiq~N~Systemiq~SYSTEMIQ Nederland B.V.~SystemiQ Limited
*workattraxion~N~Traxion~Traxion Nederland B.V.
*valtech~N~Valtech~Valtech B.V.~Valtech Limited
*veeamsoftware~N~Veeam Software~Veeam Software B.V.~Veeam Software UK Limited
*workwize~N~Workwize~Workwize B.V.
*zscaler~N~Zscaler~Zscaler Netherlands B.V.~Zscaler UK Ltd
*bluewireless~N~Blue Wireless~Blue Wireless (Europe) B.V.
*workatbackbase~N~Backbase~Backbase B.V.~Backbase UK Limited
*braincorporation~N~Brain~Brain Corporation B.V.~-
*afam~N~Anthos~Anthos Fund & Asset Management B.V.
*catonetworks~N~Cato Networks~Cato Networks (EU) B.V.
*fareharbor~N~FareHarbor~FareHarbor B.V.
*florafoodgroup~N~Flora Food Group~Flora Food Netherlands B.V.
*edgeconnex~N~EdgeConneX~EdgeConneX Europe B.V.
*gumgum~N~GumGum~GumGum Netherlands B.V.~GumGum UK
*goodman~N~Goodman~Goodman Netherlands B.V.~Goodman UK Limited
hunterdouglas~N~Hunter Douglas~Hunter Douglas Europe B.V.
*jumptrading~N~Jump Trading~Jump Trading Europe B.V.~Jump Trading International Limited
mewssystems~NU~Mews~Mews Systems B.V.~Mews Systems Limited
*ogilvy~N~Ogilvy~Ogilvy | Social.Lab
*pqshield~N~PQShield~PQShield B.V.~PQShield Limited
*quixquantumbv~N~QuiX Quantum~QuiX Quantum B.V.
*srm~N~S-RM~S-RM B.V.
schubergphilis~N~Schuberg Philis~Schuberg Philis B.V.
*sentinellabs~N~SentinelOne~SentinelOne B.V.
*supermetricsoy~N~Supermetrics~Supermetrics Netherlands B.V.~Supermetrics UK Limited
towerresearchcapital~NU~Tower Research Capital~Tower Research Capital Europe B.V.~Tower Research Capital Europe Limited
travix~N~Travix~Travix International B.V.
*uberfreight~N~Uber Freight~Uber Freight Europe Holdings B.V.
*tripactions~N~Navan~Navan Netherlands B.V.
*williamblair~N~William Blair~William Blair B.V.~William Blair International Limited
*qphox~N~QphoX~QphoX B.V.
*nielenschuman~N~Nielen Schuman~Nielen Schuman B.V.
*4psnl~N~4PS~4PS B.V.
*discordinternational~N~Discord~Discord Netherlands B.V.
*avepoint~U~AvePoint~~AvePoint UK Ltd.
*adaptivefinancialconsulting~U~Adaptive Financial Consulting~~Adaptive Financial Consulting Ltd
*addepar1~U~Addepar~~ADDEPAR UK LTD
*alixpartners~U~AlixPartners~~AlixPartners UK LLP
*clearscoretechnologylimited~U~ClearScore Technology~~Clear Score Technology Limited
*crossmediainc~U~Crossmedia~~-
*andurilindustries~U~Anduril Industries~~Anduril Industries UK Limited
*bottomlinetechnologies~U~Bottomline~~Bottomline Technologies Limited
*braze~U~Braze~~Braze Limited
*cambridgeconsultantslimited~U~Cambridge Consultants~~Cambridge Consultants Limited
*clear~U~CLEAR~~-
*ifrsfoundation~U~IFRS Foundation~~The IFRS Foundation
*fastly~U~Fastly~~Fastly Limited
*flohealth~U~Flo Health~~Flo Health UK Limited
*flatironhealth~U~Flatiron Health~~Flatiron Health UK Ltd
*financialtimes33~U~Financial Times~~The Financial Times Ltd
*fschumacherco~U~F. Schumacher &~~F Schumacher & Co UK Ltd
*geniussports~U~Genius Sports~~Genius Sports UK Ltd
*geotab~U~Geotab~~Geotab (UK ) Ltd
*guidepoint~U~Guidepoint~~Guidepoint Global UK Limited
*icapitalnetwork~U~iCapital~~iCapital UK International Limited
*infinitesima~U~Infinitesima~~Infinitesima Ltd
*inmobi~U~InMobi~~InMobi
*keplergroup~U~Kepler Group~~KEPLER GROUP EMEA LIMITED
*keystone~U~Keystone~-~-
*liberis~U~Liberis~~Liberis Ltd
*lunarenergy~U~Lunar Energy~~Lunar Energy Limited
*mesh~U~Mesh~-~-
*metropolis~U~Metropolis~~-
*mixpanel~U~Mixpanel~~Mixpanel UK Ltd
*moloco~U~Moloco~~Moloco UK limited
*neo4j~U~Neo4j~~NEO4J UK LIMITED
*nmcareers~U~NaturalMotion~~NaturalMotion Limited
*opentable~U~OpenTable~~OpenTable International Limited
*physicsx~U~PhysicsX~~PhysicsX Limited
*point72~U~Point72~~Point72 UK Limited
*privateequityinsights~U~Private Equity Insights~~PRIVATE EQUITY INSIGHTS LIMITED
*public~U~Public~~-
*quberesearchandtechnologies~U~Qube Research & Technologies~~Qube Research & Technologies Limited
*riverlane~U~Riverlane~~Riverlane Ltd
*robinhood~U~Robinhood~~Robinhood U.K Ltd.
*rockstargames~U~Rockstar Games~~Rockstar Games UK Limited
*scopely~U~Scopely~~Scopely UK Limited
*similarweb~U~Similarweb~~SimilarWeb UK Limited
*sigmacomputing~U~Sigma Computing~~Sigma Computing UK Limited
*sonymusicentertainment~U~Sony Music~~Sony Music Entertainment UK Limited
*sothebys~U~Sotheby's~~Sotheby's
*squarepointcapital~U~Squarepoint Capital~~Squarepoint Capital LLP
*taskrabbit~U~Taskrabbit~~TaskRabbit Limited
*telnyx54~U~Telnyx~~Telnyx UK Limited
*thenewyorktimes~U~The New York Times~~New York Times Limited
*thetradedesk~U~The Trade Desk~The Trade Desk GmbH, Netherlands Branch~The UK Trade Desk Ltd
*theweathercompany~U~The Weather Company~~The Weather Company UK Limited
*tripadvisor~U~Tripadvisor~~TripAdvisor Ltd
*usenourish~U~Nourish~~-
*wehrtyou~U~Hudson River Trading~~Hudson River Trading Europe Ltd.
*xceptor~U~Xceptor~~Xceptor Ltd
*alloy~U~Alloy~~-
*autotrader~U~Autotrader~~Auto Trader Limited
*coreweave~U~CoreWeave~~Coreweave UK Limited
*fivetran~U~Fivetran~~Fivetran UK Limited
*insider~U~Business Insider~~BUSINESS INSIDER EUROPE LIMITED
*mark43~U~Mark43~~Mark43 UK Limited
*mindfoundry~U~Mind Foundry~~Mind Foundry Limited
*netcraft~U~Netcraft~~Netcraft
*pinterest~U~Pinterest~Pinterest Netherlands B.V.~Pinterest UK
*prophet~U~Prophet~~Prophet Brand Strategy Limited
*reachdesk~U~Reachdesk~~Reachdesk Ltd
*redventures~U~Red Ventures~~Red Ventures Limited
*rightmovecareers~U~Rightmove~~Rightmove Group Ltd
*roivantsciences~U~Roivant Sciences~~Roivant Sciences Ltd
*roku~U~Roku~Roku International B.V.~Roku UK Limited
*squarespace~U~Squarespace~Squarespace Netherlands B.V.~Squarespace UK Limited
*urbancompass~U~Compass~-~-
*verifone~U~Verifone~~Verifone (UK) LIMITED
*waymo~U~Waymo~~Waymo UK Ltd
*wundermanthompson~U~VML~VML Netherlands B.V.~VML (UK) LIMITED
*zola~U~Zola~~-
*aircallioinc~U~Aircall~~Aircall UK Ltd
*nasdaq~U~Nasdaq~~NASDAQ International Limited
*idnow~D~IDnow~~IDNOW UK Limited
*lucanetgroup~D~Lucanet Group~~LucaNet (UK) Limited
*planetlabs~D~Planet~~-
*smxtech~D~SMX~~-`,
ash: `alan~N~Alan~~-
allica-bank~U~Allica Bank~~Allica Bank
attio~UD~Attio~~Attio Limited
babbel~D~Babbel
beamery~U~Beamery~~Beamery Ltd
black-forest-labs~NUD~Black Forest Labs
bynder~NU~Bynder~Bynder B.V.
carwow~UD~Carwow~~carwow Ltd.
cohere~NUD~Cohere~~Cohere UK Ltd
cradlebio~N~Cradle~Cradle Bio B.V.
datasnipper~N~DataSnipper~DataSnipper B.V.
decagon~U~Decagon
deepl~NUD~DeepL~DeepL NL B.V.~DeepL UK Limited
docplanner~NUD~Docplanner~DocPlanner SubHoldings B.V.
duck-duck-go~U~DuckDuckGo
elevenlabs~NUD~ElevenLabs~~Eleven Labs Ltd
enpal~D~Enpal
faculty~U~Faculty~~Faculty Science Limited
granola~U~Granola~~Granola Labs
griffin~U~Griffin~~Griffin Bank Ltd
incident~U~incident.io~~Pineapple Technology LTD
juro~U~Juro~~Juro Online Limited
linear~U~Linear
lovable~U~Lovable
marshmallow~U~Marshmallow~~Marshmallow Technology Ltd
mollie~NUD~Mollie~Mollie B.V.~Mollie B.V.
moss~NUD~Moss~~GetMoss UK Ltd
motorway~U~Motorway~~Motorway Online Limited
multiverse~U~Multiverse~~Multiverse Group Limited
n8n~NUD~n8n
omnea~UD~Omnea~~Omnea Limited
oxa~U~Oxa~~Oxa Autonomy Limited
oyster~U~Oyster
paddle~NU~Paddle~~Paddle.com Market Limited
parloa~UD~Parloa
perplexity~U~Perplexity~~Perplexity AI Ltd
plain~U~Plain
pleo~NUD~Pleo~~Pleo Technologies Limited
poolside~U~Poolside~~Poolside AI Ltd
posthog~U~PostHog~~Hiberly Ltd
qonto~UD~Qonto
ramp~U~Ramp~~-
replit~U~Replit
snyk~NUD~Snyk~~Snyk Limited
speechmatics~U~Speechmatics~~CANTAB RESEARCH LIMITED
stream~N~Stream~Stream.io B.V.
supabase~U~Supabase
synthesia~UD~Synthesia~Synthesia B.V.~Synthesia Limited
trainline~U~Trainline~~Trainline.com Ltd
vanta~U~Vanta~~Vanta Technology UK Limited
watershed~UD~Watershed~~Watershed Technology Limited
wayve~UD~Wayve~~Wayve Technologies Ltd
zego~U~Zego~Zego B.V.~EXTRACOVER LIMITED
zilch~U~Zilch~~Zilch Technology Limited
zoe~U~ZOE~~Zoe Limited
openup~N~OpenUp~OpenUp Technologies B.V.
polarsteps~N~Polarsteps~Polarsteps
qorelo~UD~Qorelo
flip~D~Flip
cosuno~D~Cosuno
zip~NUD~Zip
blacksemiconductor~D~Blacksemiconductor~Black Semiconductor Netherlands B.V.
nord-security~UD~Nord Security
dataleap~D~Dataleap
secfix~UD~Secfix
se3~UD~Se3
tacto~D~Tacto
luminovo~D~Luminovo
sensmore~D~Sensmore
hiya~U~Hiya~~Hiya Communications UK Limited
salience-labs~U~Salience Labs~~Salience Labs Ltd
tem~U~tem~~TEM-ENERGY LIMITED
hyperexponential~U~Hyperexponential~~Hyperexponential Ltd
focused~D~Focused
zable~U~Zable
dust~U~Dust
encord~U~Encord~~Cord Technologies Limited
exa~U~Exa~~-
nubank~D~Nubank
fiducial~ND~Fiducial
validio~NU~Validio
skynrg~N~Skynrg~SkyNRG B.V.
careerstrengo~N~Trengo~Trengo B.V.
wearebeyondsports~NU~Beyond Sports~Beyond Sports B.V.
taktile~UD~Taktile
klim~UD~Klim
ogury~UD~Ogury~~Ogury Ltd
lio~D~Lio
kong~NUD~Kong~~-
kyra~U~Kyra
proxima-fusion~UD~Proxima Fusion
andercore~D~Andercore
emidat~D~Emidat
lemon-markets~D~Lemon Markets
sereact~UD~Sereact
neotaste~D~Neotaste
prior-labs~D~Prior Labs
constructor~UD~Constructor
everfield~NUD~Everfield
stackfuel~D~Stackfuel
doctolib~ND~Doctolib~Doctolib B.V.
getyourguide~D~GetYourGuide
pergolux~D~Pergolux
adjoe~D~Adjoe
camunda~NUD~Camunda
goodstack~U~Goodstack~~WE ARE PERCENT LTD
resonance~UD~Resonance
vitesse~U~Vitesse~-~Vitesse PSP
checkatrade~U~Checkatrade~~Vetted Limited
goodmaven~U~Goodmaven
niantic-spatial~U~Niantic Spatial~~Niantic Spatial UK Limited
withpace~U~Withpace
strava~UD~Strava
hozah~U~Hozah~~Hozah Parking Limited
the-exploration-company~D~The Exploration Company
uforce~U~Uforce
clearbank~NU~Clearbank~ClearBank Europe N.V.~ClearBank Limited
wordsmith~U~Wordsmith~~Wordsmith AI Ltd
legal-500~U~Legal 500~~Legalease Ltd
langchain~NUD~LangChain
lexroom~D~Lexroom
rogo~U~Rogo
hcompany~U~H Company
pragmatike~U~Pragmatike
blp-digital~NUD~BLP Digital
oviva~UD~Oviva~~Oviva UK Limited
neuralconcept~UD~Neural Concept
tandem-health~NUD~Tandem Health
bluedolphin~N~Bluedolphin~BlueDolphin B.V.
lyric~NU~Lyric
motherduck~ND~Motherduck~MotherDuck
axle-careers~NUD~Axle
eye-security~ND~Eye Security~Eye Security B.V.
lightspeedhq~NUD~Lightspeed~Lightspeed Netherlands B.V.~Lightspeed POS UK Ltd
planeco~D~Planeco
gotphoto~D~Gotphoto
liqid-lig~D~LIQID
codesphere~D~Codesphere
vinci~D~Vinci
matchmatch~D~Matchmatch
sosafe~UD~Sosafe~SoSafe B.V.~SoSafe Security Limited
midnite~U~Midnite
sitemate~U~Sitemate
olix~U~Olix
modal~U~Modal
sensor-tower~U~Sensor Tower~~Sensor Tower UK LTD
accurx~U~Accurx~~AccuRx Limited
conveo~U~Conveo
radiant~U~Radiant
quantexa~UD~Quantexa~~Quantexa Ltd
jua~U~Jua
rentman~N~Rentman~Rentman B.V.
finto~D~Finto
yepoda~D~Yepoda
isembard~UD~Isembard
bunch~UD~Bunch~~BUNCH CAPITAL LTD
robin-radar~N~Robin Radar~Robin Radar Systems B.V.
omegga~D~Omegga
seccl~U~Seccl
corti~U~Corti~~CORTI AI UK LIMITED
aptura~U~Aptura~~Aptura AI UK Ltd.
condukt~UD~Condukt~~Condukt Ltd
skin-analytics~U~Skin Analytics~~Skin Analytics
leovegasgroup~NU~LeoVegas Group~~LeoVegas UK Limited
conduct~U~Conduct~~Conduct AI Ltd
scarlet~U~Scarlet
thought-machine~U~Thought Machine~~Thought Machine Group Limited
tonies~UD~Tonies~~TONIES UK LIMITED
mimica~U~Mimica~~Mimica Automation Ltd.
trustly~U~Trustly~~Trustly UK Limited
uipath~UD~UiPath~~UIPATH UK LIMITED
*altura~N~Altura~Altura B.V.
*blocktech~N~BlockTech~BlockTech B.V.
*carbonx~N~CarbonX~CarbonX B.V.
clickhouse~N~ClickHouse~ClickHouse B.V.
airwallex~NU~Airwallex~Airwallex (Netherlands) B.V.~Airwallex (UK) Limited
*dash0~N~Dash0~Dash0 B.V.
axelera~NU~Axelera AI~AXELERA AI B.V.~Axelera AI UK
*fidamy~N~Fidamy~Fidamy B.V.
*innatera~N~Innatera Nanosystems~Innatera Nanosystems B.V.
cuspai~NU~CuspAI~Cusp AI B.V.~Cusp AI Limited
mazedesign~N~Maze~MAZE B.V.
*plumerai~N~Plumerai~Plumerai B.V.~Plumerai Limited
*polaroid~N~Polaroid~Polaroid International B.V.
jellyfishcareers~NU~Jellyfish~Jellyfish Netherlands B.V.~Jellyfish Group Ltd
prosus~N~Prosus~Prosus N.V.
*quantware~N~QuantWare~QuantWare B.V.
*scaler~N~Scaler~Scaler B.V.
*horizon3ai~N~Horizon3 AI~Horizon3 AI B.V.
voodoo~N~Voodoo~Voodoo Netherlands B.V.
*perk~N~Perk~Perk Netherlands B.V.
*wetravel~N~WeTravel~WETRAVEL B.V.
*feedbackfruits~N~FeedbackFruits~FeedbackFruits B.V.
*deeploy~N~Deeploy~Deeploy B.V.
crisp~N~Crisp~Crisp
*i3d~N~i3D.net~i3D.net B.V.
tebi~N~Tebi~Tebi B.V.
lemonade~N~Lemonade~Lemonade B.V.
sensorfact~N~Sensorfact~Sensorfact B.V.
*iceye~N~ICEYE~ICEYE Netherlands B.V.
*reaktor~N~Reaktor~Reaktor B.V.
*tasman~N~Tasman Analytics~Tasman Analytics B.V.~Tasman Analytics Limited
*teero~N~Teero~Teero B.V.
swap~N~Swap~Swap Netherlands B.V.
*9fin~U~9fin~~9fin Limited
*akasa~U~AKASA~~Akasa (Europe) Ltd.
*atlas~U~Atlas~-~-
*chainalysis-careers~U~Chainalysis~~Chainalysis UK Limited
*cube~U~CUBE~~Cube Content Governance Ltd.
*creatoriq~U~CreatorIQ~~CreatorIQ International Limited
*datatonic~U~Datatonic~~DATATONIC LTD
*eagle~U~Eagle~-~-
*flagstone~U~Flagstone~~Flagstone Group Limited
*genomics~U~Genomics~~Genomics Ltd.
*hiverge~U~Hiverge~~Hiverge Ltd
*hopper~U~Hopper~Hopper Netherlands B.V.~HOPPER UK INC. LTD
*handshake~U~Handshake~~Handshake International UK Limited
*immersivelabs~U~Immersive~~Immersive Labs Holdings
*iterable~U~Iterable~~Iterable Limited
*january~U~January~~-
*keyrock~U~Keyrock~~Keyrock UK Limited
*lawhive~U~Lawhive~~Lawhive
*lupapets~U~Lupa Pets~~Lupa Pets LTD
*kaluza~U~Kaluza~~Kaluza Ltd
*fluidstack~U~Fluidstack~~Fluidstack Ltd
*marqeta-inc~U~Marqeta~~Marqeta UK Ltd
*masabi~U~Masabi~~Masabi Limited
*mesh~U~Mesh~-~-
*mergemoney~U~Merge Money~~Merge Money Ltd
*mubi~U~MUBI~~MUBI UK Limited
*natter~U~Natter~~Natter Ltd
*minerva~U~Minerva~~-
*nexxen~U~Nexxen~~Nexxen Group Ltd
*neara~U~Neara~~Neara Ltd
*openai~U~OpenAI~~OpenAI UK Ltd
*percepta~U~Percepta~~Percepta UK Limited
*plentific~U~Plentific~~Plentific
*quantcast~U~Quantcast~~Quantcast Limited
*relay~U~Relay Technologies~~Relay Technologies Limited
*seamflow~U~Seamflow~~Seamflow Ltd
*mistral.ai~U~Mistral~~Mistral AI UK Limited
*smarkets~U~Smarkets~~Smarkets Limited
*sylvera~U~Sylvera~~Sylvera Ltd
*taptapsend~U~Taptap Send~~Taptap Send UK Ltd.
*trading212~U~Trading 212~~Trading 212 UK Ltd
*toogoodtogo~U~Too Good To Go~~Too Good To Go Ltd
*artsy~U~Artsy~~ART.SY UK, LTD
*baba~U~Baba~~-
*beam-up~U~Beam~~-
*dex~U~Dex~~-
*flock~U~Flock~~Flock Limited
*fundingcircle~U~Funding Circle~~FUNDING CIRCLE LTD
*incard~U~Incard~~Incard ltd
*moment~U~Moment Technology~~-
*odysseyml~U~Odyssey~-~-
*nous~U~Nous~~-
*iwoca.co.uk~U~iwoca~~iwoca Limited
*neko-health~U~Neko Health~~Neko Health UK Limited
*planhat~U~Planhat~~Planhat Ltd
*spaitial~U~SpAItial~~SPAITIAL LTD
*solveintelligence~U~Solve Intelligence~~Solve Intelligence Limited
*velocity~U~Velocity~~-
*veezu~U~Veezu~~Veezu Holdings Ltd
*teya~U~Teya~~Teya Europe Ltd
*boltz~U~Boltz~~-
*liveramp-inc~U~LiveRamp~LiveRamp Netherlands B.V.~LiveRamp UK Limited
*gigs~U~Gigs~~Gigs U.K. Ltd (WeWork Building)
*amber~D~amber~~-
*helsing~D~Helsing~~Helsing Limited`,
lev: `cirrus@eu~U~Cirrus~-~-
contentsquare~U~Contentsquare~~Contentsquare
coupa~UD~Coupa~~Coupa Software UK Ltd
crypto~U~Crypto~~Foris GFS UK Limited
finn~D~Finn
jobandtalent~U~Jobandtalent~~Jobandtalent UK Limited
matillion~U~Matillion~~Matillion Limited
moonpig~NU~Moonpig~Greetz B.V.~Moonpig.com Limited
nium~U~Nium~Nium Europe B.V.~Nium Fintech Ltd
octoenergy~UD~Octopus Energy~~Octopus Energy Limited
pigment~NUD~Pigment~~Pigment Global Limited
sonarsource~UD~Sonarsource~~SonarSource UK LTD
veepee~UD~Veepee
zopa~U~Zopa~~Zopa Group Limited
sysdig~NUD~Sysdig~~SYSDIG LTD
ekimetrics~U~Ekimetrics~~Ekimetrics UK Limited
scholarrock~UD~Scholar Rock
insify~N~Insify~Insify Holding B.V.
doonails~D~Doonails
insiderone~NUD~Insider One~Insider Benelux B.V.
unlimit~U~Unlimit~~Unlimit UK Ltd
zeneducate~U~Zeneducate~~Zen Educate Limited
malt~UD~Malt~~Malt Community Ltd
caseware~N~Caseware~Caseware Nederland B.V.
*coatesgroup~N~Coates Group~Coates Netherlands B.V.
*Coda~N~Coda~Coda Netherlands Holdings B.V.
*companial~N~Companial~Companial B.V.~Companial UK Ltd
*megaport~N~Megaport~Megaport (Netherlands) B.V.~Megaport (UK) Limited
*mujininc~N~Mujin~Mujin Netherlands B.V.
*miteksystems-2~N~Mitek Systems~Mitek Systems B.V.
*kingfish-company~N~The Kingfish Company~The Kingfish Company N.V.
moonpay~NU~MoonPay~MoonPay Europe B.V.~MoonPay (UK) Limited
*valiantys~N~Valiantys~Valiantys B.V.~Valiantys Limited
*zerotier~N~ZeroTier~ZeroTier Europe B.V.
protolabs~N~Protolabs~Protolabs Europe B.V.
*termgrid~U~Termgrid~~Termgrid Limited
*analyticpartners~U~Analytic Partners~~Analytic Partners U.K. Limited
*asapp-2~U~ASAPP~~ASAPP Limited
*blinq~U~Blinq~~-
*capital~U~Capital.com~~Capital Com (UK) Limited T/A Capital.Com
*ciandt~U~CI&T~~Ci&T UK Limited
*dnb~U~Dun & Bradstreet~Dun & Bradstreet B.V.~Dun & Bradstreet
*intropic~U~Intropic~~Intropic Limited
*kpler~U~Kpler~~Kpler Limited
*massive-rocket~U~Massive Rocket~~Massive Rocket Limited
*palantir~U~Palantir Technologies~~Palantir Technologies UK Limited
*wgsn~U~WGSN~~WGSN Limited
*wintermute-trading~U~Wintermute~~Wintermute Trading Limited
*woven-by-toyota~U~Woven by Toyota~~Woven by Toyota UK Limited
*scottlogic~U~Scott Logic~~Scott Logic Limited
*valarian~U~Valarian Technologies~~Valarian Technologies Limited
*starcompliance~U~StarCompliance~~StarCompliance
*emma-sleep~D~Emma – The Sleep Company~~Emma Sleep UK Limited
*vestiairecollective~D~Vestiaire Collective~~Vestiaire Collective UK Limited`,
rec: `bunq~NUD~bunq~bunq B.V.
channable~ND~Channable
greenchoice~N~Greenchoice~Greenchoice
vandebron~N~Vandebron~Vandebron Energie B.V.
athora~N~Athora~Athora Netherlands N.V.
ampelmann~N~Ampelmann~Ampelmann Operations B.V.
bidfood~N~Bidfood~Bidfood B.V.
brenger~N~Brenger~Brenger B.V.
cmcom~ND~CM.com~CM.com International B.V.
xomnia~N~Xomnia~Xomnia B.V.
zorgdomein~N~ZorgDomein~ZorgDomein Nederland B.V.
movares~N~Movares~Movares Nederland B.V.
prijsvrijvakanties~N~Prijsvrij Vakanties
studytube~N~Studytube~Studytube B.V.
dpd~N~DPD~~D.P.D. Limited
karsteninternational~N~Karsten International~Karsten International B.V.~-
ccsconnects~N~CCS
priva~ND~Priva~Priva B.V.
allyourbi~ND~Allyourbi~AllYourBI B.V.
riverflex~N~Riverflex~Riverflex Trading NL B.V.
ggzoostbrabant~N~GGZ Oost Brabant
futurewhiz~N~Futurewhiz~Futurewhiz B.V.
urbanarrow~N~Urban Arrow
myjewellery~ND~My Jewellery~My Jewellery B.V.
lammhr~D~Lammhr
intescia~D~Intescia
qualinx~N~Qualinx~Qualinx B.V.
vitestro~N~Vitestro~Vitestro B.V.
eichholtz~N~Eichholtz~Eichholtz B.V.
*agaseurope~N~A-Gas~A-Gas Nederland B.V.~A-Gas (Orb) Limited
*aimms~N~AIMMS~AIMMS B.V.
*alewijnse~N~Alewijnse~Alewijnse Netherlands B.V.
*bnlaltradservices~N~Altrad Services~Altrad Services B.V.
*airworks~N~Airworks Inflatables~Airworks Inflatables B.V.
*allchiefs~N~AllChiefs~Allchiefs B.V.
*allego~N~Allego~Allego B.V.
*alpine~N~Alpine Nederland~Alpine Nederland B.V.
*argentenergylimited~N~Argent Energy~Argent Energy Netherlands Holding B.V.~Argent Energy Ltd
*avantarte~N~Avant Arte~Avant Arte B.V.~Avant Arte Ltd
*bdairy~N~Bdairy~Bdairy B.V.
*benqeuropebv~N~BenQ Europe~Benq Europe B.V.
bakertilly~N~Baker Tilly~Baker Tilly (Netherlands) N.V.
*bakkersteamservicesbv~N~Bakkersteam Services~Bakkersteam Services B.V.
*bizcuit~N~Bizcuit~Bizcuit B.V.
bridgefund~N~BridgeFund~BridgeFund B.V.
*werkenbijbufabflos~N~Bufab Flos~Bufab Flos B.V.
*cc7europebv~N~CC7 Europe~CC7 Europe B.V.
cowmanager~N~CowManager~CowManager B.V.
*carv~N~Carv.com~Carv.com B.V.
cefetragroup~N~Cefetra Group~Cefetra Group B.V.~Cefetra Ltd
*confocal~N~Confocal NL~Confocal.nl B.V.
*cloudbilling~N~CloudBilling~CloudBilling B.V.
centric~N~Centric~Centric Netherlands B.V.
*cuccibu~N~Cuccibu~Cuccibu B.V.
creativeclicks~N~Creative Clicks~Creative Clicks B.V.
*crop~N~CROP Accountants & Adviseurs~CROP accountants & adviseurs B.V.
*customssupport~N~Customs Support Group~Customs Support Group B.V.
devleaps~N~Devleaps~Devleaps B.V.
*digitalsurvivalcompany~N~Digital Survival Company~Digital Survival Company B.V.
dtx~N~DTX~DTX B.V.
dyflexis~N~Dyflexis~Dyflexis B.V.
*werkenbijedelman~N~Edelman~Edelman Europe Holdings B.V.
*effectory~N~Effectory~Effectory B.V.
*eneve~N~Eneve~Eneve Netherlands B.V.
*europeanhematologyassociation~N~European Hematology Association~EUROPEAN HEMATOLOGY ASSOCIATION
*eternalsungroupbv~N~Eternal Sun Group~Eternal Sun
eurosortsystems~N~Eurosort~EuroSort B.V.
*fixico~N~Fixico~Fixico B.V.
*werkenbijflagshipamsterdam~N~Flagship Amsterdam~Flagship Amsterdam B.V.
fastned~N~Fastned~Fastned B.V.~Fastned UK Limited
*floryn~N~Floryn~Floryn B.V.
*freeday~N~Freeday~Freeday B.V.
funxtion~N~Funxtion~FunXtion International B.V.
*gateterminal~N~Gate Terminal~Gate terminal
*gbmworks~N~GBM Works~GBM Works B.V.
*gigastorage~N~Giga Storage~GIGA Storage B.V.
*genomescan~N~GenomeScan~GenomeScan B.V.
*koninklijkegazelle~N~Gazelle~Koninklijke Gazelle N.V.
*guidion6~N~Guidion~Guidion Nederland B.V.
*helloprint~N~Helloprint~Helloprint B.V.
*heuschenschrouff~N~Heuschen & Schrouff Foods Group~Heuschen & Schrouff Foods Group B.V.
*houthoff~N~Houthoff~Houthoff Coöperatief U.A.
infomedics~N~Infomedics~Infomedics B.V.
*innovamarketinsights~N~Innova Market Insights~Innova Market Insights B.V.
*intersnackprocurement~N~Intersnack Procurement~Intersnack Procurement B.V.
*jcdecauxnederland~N~JCDecaux~JCDecaux Nederland B.V.~JCDecaux UK Ltd
*investnl~N~Invest-NL~Invest-NL N.V.
*konicaminolta~N~Konica Minolta~Konica Minolta Business Solutions Europe
*kinly~N~Kinly~Kinly Benelux
learned~N~Learned~Learned B.V.
*leydenjar~N~LeydenJar Technologies~Leydenjar Technologies B.V.
lefebvresdu~N~Lefebvre Sdu~Lefebvre Sdu B.V.
*maastrichtaachenairport~N~Maastricht Aachen Airport~Maastricht Aachen Airport B.V.
*manometric~N~Manometric~Manometric Holding B.V.
*werkenbijmaxaro~N~Maxaro~MAXARO B.V.
*medischspectrumtwente~N~Medisch Spectrum Twente~Stichting Medisch Spectrum Twente
metyisag~NU~Metyis~Metyis B.V.~METYIS UK LTD
*milence~N~Milence~Milence Netherlands B.V.
*momomedical~N~Momo Medical~Momo Medical B.V.
*mondaymerch~N~Monday Merch~Monday Merch B.V.
*mstgroep~N~MST Groep~MST Groep B.V.
*mrmarinegroup~N~Mr. Marine~MR Marine Group B.V.
*nemenergy~N~NEM Energy~NEM Energy B.V.
*nts~N~NTS~NTS Group B.V.
*nxfiltration~N~NX Filtration~NXFiltration
nearfieldinstruments1~N~Nearfield Instruments~Nearfield Instruments B.V.
*nedal~N~Nedal Aluminium~Nedal Aluminium B.V.
*nepocon~N~Nepocon~Nepocon B.V.
*nmbrs~N~Nmbrs~Nmbrs B.V.
*novar~N~Novar Nederland~Novar Nederland B.V.
*oceansofenergy~N~Oceans of Energy~Oceans of Energy B.V.
*olenex~N~Olenex Holdings~Olenex Holdings B.V.
*ockto~N~Ockto~Ockto B.V.
*p2projectenprocesmanagement~N~P2~P2 Proces- en Projectmanagers B.V.
*optics11life~N~Optics11 Life~Optics11 Life B.V.
optics11~N~Optics11~Optics11 B.V.
*psv~N~PSV~PSV N.V.
*pwrpackinternational~N~PWR Pack International~PWR Pack International B.V.
panteiabv~N~Panteia~Panteia B.V.
*parfumado~N~Parfumado~Parfumado B.V.
*peopleand~N~People&~The People Group | Ingenieurs & Specialisten B.V.
*phix~N~Phix~PhiX B.V.
*qps~N~Qps~QPS Netherlands B.V.
*pum~N~PUM~Stichting PUM
*yourcareer~N~Your-Career~Your-Career B.V.~-
*blauwtrust~N~Quion Groep~Quion Groep B.V.
*rocsys~N~Rocsys~ROCSYS B.V.
*roamlercareers~N~Roamler~Roamler B.V.
*royalswinkels~N~Royal Swinkels~Royal Swinkels N.V.
*samotics~N~Samotics~Samotics B.V.~Samotics Ltd
*skytree~N~Skytree~Skytree B.V.
*sensornetherlandsbv~N~Sensor Netherlands~Sensor Netherlands B.V.
shypple~N~Shypple~Shypple B.V.
*snappet~N~Snappet~Snappet B.V.
*speakap3~N~Speakap~SPEAKAP B.V.
*commonland~N~Stichting Commonland~Stichting Commonland
*swapsupport~N~Swap Support~SWAP Support B.V.
*oerol~N~Stichting Terschellings Oerol Festival~Stichting Terschellings Oerol Festival
*sunrock~N~Sunrock Investments~Sunrock Investments B.V.
*tkelevator~N~TK Elevator Netherlands~TK Elevator Netherlands B.V.~TK Elevator UK Ltd.
*theentouragegroup~N~The Entourage Group~Entourage B.V.
*sweco~N~Sweco~Sweco Nederland B.V.~Sweco UK Holding Limited
*tkhomesolutions~N~TK Home Solutions~TK Home Solutions B.V.
*topicsoftwaredevelopment~N~Topic Software Development~TOPIC Software Development B.V.
*triplejump~N~Triple Jump~Triple Jump B.V.
*tradinorganic~N~Tradin Organic Agriculture~Tradin Organic Agriculture B.V.
*trunkrs~N~Trunkrs~Trunkrs B.V.
*vibes~N~VIBES Technology~Vibes Technology B.V.
*upfront~N~Upfront~Upfront B.V.
veneficusbv~N~Veneficus~Veneficus B.V.
vesper~N~Vesper~Vesper B.V.
*ventiontechnologies~N~Vention Technologies~Vention Technologies B.V.
*viktor~N~Viktor~VIKTOR B.V.
*vicentra~N~ViCentra~ViCentra B.V.
*volkerrail~N~VolkerRail~VolkerRail Nederland B.V.~VolkerRail Ltd
*vionfoodgroup~N~Vion Food Group~VION Food Nederland B.V.~Vion Food UK Limited
*werkenbijyouvia~N~Youvia~Youvia B.V.
*youngcolfield~N~Young Colfield~Young Colfield B.V.
xebiacareers~N~Xebia Group~Xebia Nederland B.V.~Xebia UK Limited
*acomo~N~ACOMO~ACOMO N.V.
*zwarttechniek~N~Zwart Techniek~Zwart Techniek B.V.
*livezoku~N~Zoku~Zoku International B.V.
*afsenergy~N~AFS Energy~AFS Energy B.V.
*ecochain~N~Ecochain Technologies~EcoChain Technologies B.V.
*dnata~N~dnata~dnata B.V.
*experiencegift~N~Experiencegift~Experiencegift B.V.
*envipco~N~Envipco~Envipco Holding N.V.
*hatchtech~N~HatchTech~HatchTech B.V.
*gri~N~Global Reporting Initiative~Stichting Global Reporting Initiative
*heattransformers~N~HeatTransformers~HeatTransformers B.V.
*internationalfoodconnectors~N~International Food Connectors~International Food Connectors B.V.
*ichoosr~N~iChoosr~iChoosr B.V.
*interoeumea~N~Intero Integrity Services~Intero Integrity Services
*bghaccountants~N~BGH Accountants & Adviseurs~BGH Accountants & Adviseurs B.V.
*bergmanclinics~N~Bergman Clinics Nederland~Bergman Clinics Nederland B.V.
*keunecareers~N~Keune Haircosmetics Manufacturing~Keune Haircosmetics Manufacturing B.V.
*lleverage~N~Lleverage~Lleverage B.V.
logex~N~LOGEX~LOGEX B.V.
*omybag~N~O My Bag~O My Bag B.V.
*on2it~N~ON2IT~ON2IT B.V.
*opplebv~N~Opple Lighting~Opple Lighting B.V.
*ravo~N~Ravo~Ravo Holding B.V.
*rtl~N~RTL~RTL Nederland B.V.
*skygeo~N~SkyGeo~SkyGeo Netherlands B.V.
*surfly~N~Surfly~Surfly B.V.
talk360~N~Talk360~Talk360 Group B.V.
*vsparticle~N~VSParticle~VSParticle B.V.
*zeromotorcycles~N~Zero Motorcycles~Zero Motorcycles B.V.
*solvinity~N~Solvinity~Solvinity
*sirclecollection~N~Sircle Collection~Sircle Collection B.V.
*asvz~N~ASVZ~Stichting ASVZ
*spotzer~N~Spotzer Digital~Spotzer Digital B.V.
*stichtingsprank~N~Stichting Sprank~Sprank B.V.
*stibbebv~N~Stibbe~Stibbe B.V.
*leeruniek~N~Leeruniek~Leeruniek B.V.
*lessonup~N~LessonUp~LessonUp B.V.
*jobsdeerns~N~Deerns Groep~Deerns Nederland B.V.~Deerns UK Limited
*nvjuva~N~N.V. Juva~N.V. Juva
yellowtail~N~Yellowtail~Yellowtail B.V.
werkenbijdeafm~N~AFM~Stichting Autoriteit Financiële Markten
*amsterdamdatacollective~N~Amsterdam Data Collective~Amsterdam Data Collective B.V.
allinq~N~Allinq~Allinq Group B.V.
*avecodebondt~N~Aveco de Bondt~Aveco De Bondt B.V.
*blueprintautomation~N~BluePrint Automation~Blueprint Automation B.V.
*copernica~N~Copernica~Copernica BV.
*digiboox~N~DigiBoox~DigiBoox B.V.
*drieam~N~Drieam~Drieam B.V.
emergo~N~E-mergo~E-Mergo
*indurex~N~Indurex~Indurex B.V.
dpgmedia~N~DPG Media~DPG Media B.V.
*micronittechnologiesbv~N~Micronit~Micronit B.V.
*megagrouptrade~N~MegaGroup~Megagroup Trade Holding B.V.
nerdscompany~N~Nerds & Company~Nerds & Company B.V.
*northwave~N~Northwave~Northwave Nederland B.V.
*nomios~N~Nomios~Nomios Netherlands B.V.
onedyas~N~ONE-Dyas~ONE-Dyas B.V.
*raminfotechnology~N~RAM Infotechnology~RAM Infotechnology B.V.
*sensysgatsogroup~N~Sensys Gatso Group~Sensys Gatso International B.V.
*tccglobal~N~TCC Global~TCC Global N.V.
thisworkz~N~Thisworkz~Thisworkz Group B.V.
*vialis~N~Vialis~Vialis B.V.
vanlanschotkempen1~N~Van Lanschot Kempen~Van Lanschot Kempen N.V.
*werkenbijkenc~N~KENC Engineering~KENC Engineering B.V.
*youngones~N~YoungOnes~The YoungOnes B.V.
zigwebsoftwarebv~N~Zig Software~ZIG software B.V.
*deltafibernederland~N~Delta Fiber Nederland~DELTA Fiber Nederland B.V.
crowefoederer~N~Crowe~Crowe Foederer Holding B.V.~-
*iwell~N~iwell~iwell B.V.
*kcap~N~KCAP~KCAP B.V.
*securifybv~N~Securify~Securify B.V.
*sedfund~N~SED Fund~Stichting SED Fund
*brainportdevelopment~N~Brainport Development~Brainport Development N.V.
*centraalbureauvoordestatistiek~N~Centraal Bureau voor de Statistiek~Centraal Bureau voor de Statistiek
*akd~N~Akd~AKD N.V.
*careersdeltacapita~U~Delta Capita~~Delta Capita Ltd
*flextrade~U~FlexTrade~~FlexTrade UK Limited
*peterson~U~Peterson~~Peterson (United Kingdom) Limited
*3sidedcube~U~3 Sided Cube~~3 Sided Cube (UK) Ltd
*companiongroupltd~D~Companion Group~~Companion Group Ltd`,
sr: `AbbVie~NUD~AbbVie~AbbVie B.V.~Abbvie Limited
Accor~NUD~Accor~~Accor UK Limited
Alten~UD~Alten~Alten Nederland B.V.~ALTEN LIMITED
BoschGroup~NUD~Bosch~Bosch Transmission Technology B.V.~Robert Bosch Ltd
Canva~U~Canva~~CANVA UK OPERATIONS LIMITED
Continental~UD~Continental~~Continental Tyre Group Ltd
DeliveryHero~D~Delivery Hero
Devoteam~NUD~Devoteam~~Devoteam UK Ltd
Endava~U~Endava~~Endava UK Ltd
Entain~U~Entain~~Entain Marketing (UK) Limited
Equinox~U~Equinox~~Equinox Fitness Holdings UK Limited
Eurofins~NUD~Eurofins~Eurofins Analytico B.V.~Eurofins Food Testing UK Limited
Experian~UD~Experian~Experian Nederland B.V.~EXPERIAN LIMITED
Freshworks~UD~Freshworks~~FRESHWORKS TECHNOLOGIES UK LIMITED
Gousto~U~Gousto~~SCA Investments t/a Gousto
Intuitive~NUD~Intuitive~Intuitive Surgical B.V.~Intuitive Surgical Limited
KPN~N~KPN~KPN
NBCUniversal3~NUD~NBCUniversal~~NBCUniversal International Limited
Nagarro1~UD~Nagarro~~Nagarro Software Ltd
NielsenIQ~NUD~NielsenIQ~GfK Netherlands B.V.~ACNielsen Company Limited
Picnic~N~Picnic~Picnic International B.V.
Primark~NUD~Primark
ScalableGmbH~D~Scalable Capital~~SCALABLE CAPITAL LIMITED
Sixt~NUD~SIXT
Sportradar~UD~Sportradar~~Sportradar UK Limited
Ubisoft2~UD~Ubisoft~~Ubisoft Reflections Ltd
vattenfall~N~Vattenfall~Vattenfall N.V.
werkspot~N~Werkspot~Werkspot B.V.
WesternDigital~UD~Western Digital~~Western Digital (UK) Limited
Wise~U~Wise~~Wise Payments Limited
*aecom2~N~AECOM~AECOM Netherlands B.V.~AECOM LIMITED
*afry~N~AFRY~AFRY Netherlands B.V.
*AlcoEnergyRotterdamBV~N~Alco Energy Rotterdam~Alco Energy Rotterdam B.V.
*ArjoNederland~N~Arjo Nederland~Arjo Nederland B.V.~ARJO UK LTD
*Aviko~N~Aviko~Aviko B.V.
*coolblue~N~Coolblue~Coolblue B.V.
*BPMCompany~N~BPM Company~BPM Company Netherlands B.V.
*Cosun2~N~Cosun~Cosun Holding B.V.
*Deggroep~N~DEG Groep~DEG Groep B.V.
*Dosign~N~Dosign~Dosign International B.V.
*ERIKS1~N~ERIKS~Eriks B.V.
*expeditors~N~Expeditors~Expeditors International B.V.~Expeditors International UK LTD
*evolution~N~Evolution~Evolution Netherlands B.V.~-
*ifs1~N~IFS~IFS Benelux B.V.
*InfoplusTechnologies1~N~Infoplus Technologies~Infoplus Technologies (Netherlands) B.V.~Infoplus Technologies UK Limited
*InternationalFilmFestivalRotterdam~N~International Film Festival Rotterdam~Stichting International Film Festival Rotterdam
*ITSyncBv~N~ITSync~ITSync B.V.
*mattelinc~N~Mattel~Mattel Europe Holdings B.V.~Mattel UK Limited
Lely1~N~Lely~Lely International N.V.
*MiltenyiBiotec1~N~Miltenyi Biotec~Miltenyi Biotec B.V.~Miltenyi Biotec Limited
netcompany1~NU~Netcompany~Netcompany Netherlands B.V.~Netcompany UK Limited
msxinternational~NU~MSX International~MSX International~MSX International Ltd
*Optimizely~N~Optimizely~Optimizely B.V.~Optimizely Ltd
*ProctorExam~N~ProctorExam~ProctorExam B.V.
*POFerrymastersLtd~N~P&O Ferrymasters~P & O Ferrymasters
*Qelp~N~Qelp~Qelp
*sanacommerce~N~Sana Commerce~Sana Commerce EMEA B.V.
santen~N~Santen~Santen SA, the Netherlands branch~Santen UK Limited
*SensaraBV~N~Sensara~Sensara B.V.
sgs~NU~SGS~SGS Nederland B.V.~SGS United Kingdom Limited
*SikaAG~N~Sika~Sika Nederland B.V.~Sika Limited
*smitlamnalco~N~Smit Lamnalco~Smit Lamnalco Netherlands B.V.
*sqli1~N~SQLI~SQLI Nederland B.V.
*Tiofarma~N~Tiofarma~Tiofarma B.V.
TOPdesk~ND~TOPdesk~TOPdesk Nederland B.V.~Topdesk UK Ltd
*turnertownsend~N~Turner & Townsend~Turner & Townsend Europe~Turner & Townsend Ltd
*TopconEuropePositioningBV~N~Topcon Europe Positioning~Topcon Europe Positioning B.V.
*topconeuropemedicalbv~N~Topcon Europe Medical~Topcon Europe Medical B.V.
*vitol~N~Vitol~Vitol Netherlands Coöperatief U.A.
*BEUMERGroup1~N~BEUMER Group~Beumer Group Benelux B.V.~BEUMER Group UK Limited
AntonPaar1~N~Anton Paar~Anton Paar Netherlands B.V.~Anton Paar (UK) Ltd.
*DeBrauwBlackstoneWestbroek1~N~De Brauw Blackstone Westbroek~De Brauw Blackstone Westbroek N.V.
DeltaElectronics~N~Delta Electronics~Delta Electronics (Netherlands) B.V.~Delta Electronics (UK) Ltd
*DreesSommerSE~N~Drees & Sommer~Drees & Sommer Netherlands B.V.~Drees & Sommer UK Limited
*DENSOINTERNATIONALEUROPE~N~DENSO~Denso Europe B.V.
*Flink3~N~Flink~Flink Nederland B.V.
*Kenz-Figee~N~Kenz-Figee~Kenz-Figee Group B.V.
*Konecranes~N~Konecranes~Konecranes B.V.
*RedBull~N~Red Bull~Red Bull Nederland~Red Bull Company Limited
SopraSteria1~ND~Sopra Steria~Sopra Steria Benelux~Sopra Steria Limited
*VONQ~N~VONQ~VONQ B.V.
*AceTate~N~Ace & Tate~Ace and Tate Holding B.V.
*SWARCO~N~SWARCO~SWARCO Nederland B.V.
*Eurofiber1~N~Eurofiber~Eurofiber Nederland
*blueoptima~U~BlueOptima~~BlueOptima Limited
*frasersgroup~U~Frasers Group~~Frasers Group Plc
*hitachisolutions~U~Hitachi Solutions~~Hitachi Solutions Europe Ltd
*McLarenRacingLtd1~U~McLaren Racing~~McLaren Racing Limited
*miratech1~U~Miratech~~MIRATECH EUROPE LIMITED
*qima~U~QIMA~~QIMA (UK) LIMITED
*Scalian~U~Scalian~~SCALIAN UK LIMITED
*smithsgroup2~U~Smiths Group~~John Crane UK Limited
*telefonicatech~U~Telefonica Tech~~Telefonica Tech UK Limited
*ttp1~U~TTP~~TTP Group Limited
*wabtec~U~Wabtec~~Wabtec UK Limited
*wnsglobalservices144~U~WNS Global Services~WNS Global Services Netherlands B.V.~WNS Global Services (UK)
*AdlerAllan1~U~Adler & Allan~~Adler & Allan Limited
*ajbell1~U~AJ Bell~~AJ Bell Plc
*StepStoneGroup~U~StepStone Group~~STEPSTONE GROUP EUROPE LLP
*SyngentaGroup~U~Syngenta Group~~Syngenta Limited
*Veremark~U~Veremark~~Veremark Ltd
*avaloq1~D~Avaloq~~Avaloq UK Limited
*brainlab~D~Brainlab~~Brainlab Ltd
*rolandberger~D~Roland Berger~~Roland Berger
*staubligroup~D~Stäubli~~Staubli (UK) Ltd`,
per: `aroundhome~D~Aroundhome
blackwave~D~Blackwave
clark~D~Clark
everphone~D~Everphone
instaffo~D~Instaffo
join~D~Join
merantix~D~Merantix
ottonova~D~Ottonova
personio~D~Personio~~Personio Group SE (UK Branch)
ratepay~D~Ratepay
twaice~D~Twaice
userlane~UD~Userlane
westwing~D~Westwing
xempus~D~Xempus
jobrad-loop~D~JobRad Loop
*arktura-bv-1~N~Arktura~Arktura B.V.
*aryza~N~Aryza~Aryza B.V.
*caely~N~Caely~Caely Holding B.V.
*endeavour~N~Endeavour~Endeavour B.V.
hartwig-medical-foundation~N~Hartwig Medical Foundation~Stichting Hartwig Medical Foundation
fairphone~N~Fairphone~FairPhone B.V.
*gus-germany~N~Global University Systems~Global University Systems B.V.
get-e~N~Get E~Get-E International B.V.
nebul-bv~N~Nebul~Nebul B.V.
*nedstar~N~Nedstar~Nedstar B.V.
*nicolab~N~Nicolab~NICo-Lab B.V.
*ore-energy~N~Ore Energy~Ore Energy B.V.
*onventis~N~Onventis~Onventis B.V.
*ommax~N~OMMAX~OMMAX Netherlands B.V.~OMMAX GMBH
*parakar~N~Parakar~Parakar Group B.V.~Parakar UK Limited
*raith-gmbh~N~Raith~Raith B.V.
*romeo~N~Romeo~ROMEO B.V.
*singlequantum~N~Singlequantum~Single Quantum B.V.
sammedia~N~Sammedia~Sam Media B.V.
*silverflow~N~Silverflow~Silverflow B.V.
*skyteam~N~SkyTeam~SkyTeam Airline Alliance Management Coöperatie U.A.
*strohm~N~Strohm~Strohm B.V.
*threatfabric~N~Threatfabric~ThreatFabric B.V.
*tsc-life~N~Tsc Life~TSC Life
*titan-energy-holding-bv~N~Titan Energy~Titan Energy Holding B.V.
*vstep~N~Vstep~VSTEP B.V.
*acaps~N~ACAPS~Stichting ACAPS
*war-child-alliance~N~War Child Alliance~Stichting War Child Alliance
*ddock~N~D/DOCK~D/DOCK B.V.
macaw~N~Macaw~Macaw Nederland B.V.
*sig~N~Software Improvement Group~Software Improvement Group B.V.
*sungrow-emea~N~Sungrow Europe~Sungrow Benelux B.V.
*stichting-ikea-foundation~N~Stichting IKEA Foundation~Stichting IKEA Foundation
*native-design~U~Native Design~~Native Design Limited
*autonomous-teaming~D~Autonomous Teaming
*contabo~D~Contabo~~Contabo UK Limited
*eraneos~D~Eraneos~~ERANEOS UK LTD
*trg~D~The Relevance Group~~-
*tpg~D~TPG~~-`,
wk: `*1global~N~1GLOBAL~1GLOBAL Group B.V.
*allucent~N~Allucent~Allucent (NL) B.V.~Allucent Group (UK) Limited
*assistiveware~N~AssistiveWare~AssistiveWare B.V.
*and-digital~N~AND Digital~AND Digital Nederland B.V.
*centrient~N~Centrient Pharmaceuticals Netherlands~Centrient Pharmaceuticals Netherlands B.V.
cropx~N~CropX~CropX B.V.
*control-risks-6~N~Control Risks~Control Risks Benelux B.V.~Control Risks Group Limited
*delmar-international-inc~N~Delmar International~Delmar International (Netherlands) B.V.
*ctrlchain~N~CtrlChain~CtrlChain B.V.
*evolution-security1~N~Evolution Security~Evolution Security B.V.
envalior~N~Envalior~Envalior B.V.~Envalior UK Ltd
*expereo~N~Expereo~Expereo International B.V.~Expereo UK Limited
*fortanix~N~Fortanix~Fortanix B.V.
*goliathgroup~N~Goliath~Goliath B.V.
*gresb~N~GRESB~GRESB B.V.
keylane~N~Keylane~Keylane B.V.
*laterite~N~Laterite~Laterite B.V.
*nipponexpress~N~Nippon Express Europe~Nippon Express (Nederland) B.V.~Nippon Express (UK) Ltd
keywords-intl1~NU~Keywords Studios~Keywords Studios Netherlands B.V.~Keywords Studios PLC
*nuvei~N~Nuvei~Nuvei (Netherlands) B.V.~NUVEI (UK) LIMITED
*norit~N~Norit~Norit Nederland B.V.~Norit (UK) Limited
*onlogic-inc~N~OnLogic~Onlogic B.V.
*pearlabyss-europe~N~Pearl Abyss Europe~Pearl Abyss Europe B.V.
*storyteq~N~Storyteq~StoryTEQ B.V.
*studyportals~N~Studyportals~StudyPortals B.V.
*vinmar-international~N~Vinmar International~Vinmar International B.V.
*winthrop-technologies~N~Winthrop Technologies~Winthrop Technologies Netherlands N.V.
*coolgames~N~CoolGames~CoolGames B.V.
*quistor~N~Broadpin~Broadpin Netherlands B.V.
*hitec-ups~N~HITEC Power Protection~Hitec Power Protection B.V.
*we-are-social-1~N~We Are Social~We Are Social B.V.~We are Social Ltd
*norgine-2~N~Norgine~Norgine B.V.~Norgine Limited
*appvia~U~Appvia~~Appvia Ltd
*abtrace~U~Abtrace~~Abtrace Limited
*arondite~U~Arondite~~Arondite Ltd
*carnallfarrar~U~Carnall Farrar~~CARNALL FARRAR LIMITED
*casiouk~U~Casio Electronics~~Casio Electronics Co Limited
*civica-uk-ltd-1~U~Civica~~Civica UK Ltd
*clinigen~U~Clinigen~~Clinigen Limited
*dcthomson~U~DC Thomson~~DC Thomson & Co Ltd
*cv-library-2~U~CV Library~~CV-Library Ltd
*enermech~U~EnerMech~~EnerMech Limited
*feeldco~U~Feeld~~Feeld Ltd
*fenergocareers~U~Fenergo~~Fenergo UK Limited
*hack-the-box-ltd~U~Hack The Box~~Hack the Box
*itg~U~ITG~~Inspired Thinking Group (ITG) Limited
*kroo~U~Kroo Bank~~Kroo Bank Ltd
*kurtgeiger~U~Kurt Geiger~~Kurt Geiger LTD
*lendscape~U~Lendscape~~Lendscape LTD
*legatics~U~Legatics~~Legatics Limited
*london-energy-1~U~LondonEnergy~~London Energy Limited
*longshot-systems-ltd~U~Longshot Systems~~Longshot Systems Limited
*loopme~U~LoopMe~~LoopMe Ltd
*lyst~U~Lyst~~Lyst Ltd
*marcura~U~Marcura~~Marcura UK Limited
*methods~U~Methods~~Methods Business and Digital Technology
*pearltalent~U~Pearl~~-
*petlab-co~U~PetLabCo.~~PETLAB GROUP LIMITED`,
tt: `bakkenbaeck~NU~Bakken & Bæck~Bakken & Bæck B.V.~Bakken & Baeck Ltd
bearingpointnetherlands~N~BearingPoint Netherlands~BearingPoint B.V.~BearingPoint Limited
*anicuranl~N~AniCura Nederland~AniCura Netherlands B.V.
*ascom~N~Ascom~Ascom (Nederland) B.V.~Ascom
*anicuraglobal~N~AniCura Group~AniCura Netherlands B.V.
fortaegis~N~Fortaegis Technologies~Fortaegis Technologies B.V.
*cainiao~N~Cainiao~Cainiao (Netherlands) B.V.~CAINIAO (UK) LIMITED
*hostnetnl~N~Hostnet~Hostnet B.V.
*impetus~N~Keyrus EPM~Impetus N.V.
*incision~N~Incision~Incision Group B.V.
parkbee~N~ParkBee~ParkBee B.V.~ParkBee Limited
leaseweb~N~Leaseweb~LeaseWeb Netherlands B.V.
knaufgroup~ND~Knauf~Knauf B.V.~Knauf (UK) GmbH
*passivelogic~N~PassiveLogic~PassiveLogic Netherlands B.V.
*printcombv~N~Print.com~Print.com B.V.
*qargo-1711385673~N~Qargo~Dutch Qargo B.V.
*sdworxgroup~N~SD Worx Group~SD Worx Nederland B.V.~SD Worx UK Limited
*sdworxnv~N~SD Worx~SD Worx Nederland B.V.~SD Worx UK Limited
*thejuly~N~The July~The July B.V.
*therapieland~N~Therapieland~Therapieland B.V.
*wienerberger-pipelife~N~Wienerberger Pipelife~Wienerberger B.V.
zanders~N~Zanders~Zanders B.V.~Zanders (UK) Ltd
*wspnetherlands~N~WSP Nederland~WSP Nederland B.V.~WSP Group Limited
*abacusmedicine~N~Abacus Medicine Group~Abacus Medicine B.V.
*meadjohnson~N~Mead Johnson~Mead Johnson B.V.
*proqrtherapeuticsbv~N~ProQR Therapeutics~ProQR Therapeutics N.V.
*intermissionfilmlive-1749738154~N~Intermission Film~Intermission Film Europe B.V.~Intermission Film Limited
*tecalliancegmbh~N~TecAlliance~TecAlliance Netherlands B.V.
*nmbrsaccounting~N~Nmbrs~Nmbrs B.V.
*tpvisioneuropebv~N~TP Vision Europe~TP Vision Europe B.V.~TP Vision United Kingdom Ltd
*unitedpetfoodgroup~N~United Petfood Group~United Petfood Nederland B.V.~UNITED PETFOOD UK LIMITED
royalfloraholland~N~Royal FloraHolland~Coöperatie Royal FloraHolland U.A.
*virtualvaults-1747060800~N~Virtual Vaults~Virtual Vaults Nederland B.V.
*vlisco~N~Vlisco Netherlands~Vlisco Netherlands B.V.
*yanmareurope~N~Yanmar Europe~Yanmar B.V.
*dixstone~N~Dixstone~Dixstone Netherlands N.V.
*nextlane~N~Nextlane~Nextlane Netherlands B.V.
*quinyx~N~Quinyx~Quinyx Netherlands B.V.~Quinyx UK Limited
zeekreu~N~Zeekr EU~ZEEKR EU B.V.
*airshipinteractive~U~Airship~~Airship Interactive Limited
*doccla-1743410889~U~Doccla~~Doccla UK Limited
*doctify~U~Doctify~~Doctify Limited
*energysavingtrust~U~Energy Saving Trust~~The Energy Saving Trust Limited
*enfuceoy~U~Enfuce~~Enfuce UK Ltd
*ensek~U~ENSEK~~Ensek Ltd
*ferry~U~Ferry~~-
*fitflop-1706800191~U~FitFlop~~Fitflop Ltd
*fredperry~U~Fred Perry~~Fred Perry Limited
*isio~U~Isio~~ISIO GROUP LIMITED
*jbhopkins~U~J&B Hopkins~~J&B Hopkins
*livahealthcare~U~Liva Healthcare~~Liva Healthcare UK Limited
*optimapartners~U~Optima Partners~~Optima Partners Limited
*smartestenergy~U~SmartestEnergy~~SmartestEnergy Limited
*toyotaconnected~U~Toyota Connected Europe~~Toyota Connected Europe Limited
*ardenuniversity~U~Arden University~~Arden University
*harperjames~U~Harper James~~Harper James Ltd
*inpost~U~InPost UK~~InPost UK Limited
*mcsaatchiltd~U~M+C Saatchi~~M&C Saatchi PLC
*pentlandbrandsuk~U~Pentland Brands~~Pentland Brands Limited
*premiumcredit~U~Premium Credit~~Premium Credit Limited
*reapit-internalcareers~U~Reapit~~Reapit Ltd
*fairtradefoundation~U~Fairtrade Foundation~~The Fairtrade Foundation`,
pp: `*anthesisgroup~N~Anthesis Group~Anthesis B.V.~Anthesis (UK) Limited
*jwplayer~N~JW Player~JW Player Netherlands B.V.~JW Player UK Ltd
*infor~N~Infor~Infor (Barneveld) B.V.~Infor (Midlands II) Limited
*jobs-aligntech~N~Align Technology~Align Technology B.V.~Align Technology UK Limited
*rlb~N~Rider Levett Bucknall~Rider Levett Bucknall (Europe) B.V.~Rider Levett Bucknall UK Limited
*algomarketing~U~Algomarketing®~~Algomarketing Ltd
*auroraer~U~Aurora Energy Research~~AURORA ENERGY RESEARCH LTD
*datatonic~U~Datatonic~~DATATONIC LTD
*dacbeachcroft~U~DAC Beachcroft~~DAC Beachcroft LLP
*elemis~U~ELEMIS~~Elemis
*fundapps~U~FundApps~~FundApps Limited
*grasshopper~U~Grasshopper Bank~~-
*hughbaird~U~Hugh Baird College~~Hugh Baird College
*made-tech~U~Made Tech~~Made Tech Ltd
*midkent~U~MidKent College~~MidKent College
*menzies~U~Menzies~~Menzies LLP
*mountainwarehouse~U~Mountain Warehouse~~Mountain Warehouse LTD
*petroineos~U~Petroineos Trading~~Petroineos Trading Limited
*pod-point~U~Pod~~Pod Point Ltd
*ravelin~U~Ravelin Technology~~Ravelin Technology Limited
*surgohealth~U~Surgo Health~~Surgo Health UK Limited
*alcumus~U~Veriforce~~Alcumus Holdings Ltd
*xeneta~U~Xeneta~~Xeneta Ltd
*zincwork~U~Zinc~~Zinc Work Limited
*oritain-careers~U~Oritain~~Oritain UK Limited
*open-cosmos~U~Open Cosmos~~Open Cosmos Limited
*sagentia~U~Sagentia~~Sagentia Ltd
*forterro~D~Forterro~~Forterro UK Limited`,
hr: `*adamtoren~N~A'DAM Toren
2manydots~N~2manydots
*academievandestad~N~Academie van de Stad
*ace~N~ACE~ACE Company B.V.~-
*werken-bij-acrisure~N~Acrisure Netherlands~~Acrisure International Holdings
*adapta~N~Adapta
*amare~N~Amare
*media-group~N~AndAgency
*anna-nina~N~Anna + Nina
*argonandconetherlands~N~Argon & Co Netherlands~~Argon & Co UK Ltd
*ask-phill~N~Ask Phill~Ask Phill B.V.
*artis~N~ARTIS
*assist-digital~N~Assist Digital Netherlands
*avy~N~Avy~Avy B.V.
*b-amsterdam~N~B. Amsterdam
belsimpel~N~Belsimpel
bencomgroup~N~Bencom Group
*bigspark~N~BigSpark~~-
*bitonic~N~Bitonic~Bitonic B.V.
*bluegem-bv~N~BlueGem
*boerschappen~N~Boerschappen
*bom-holding-bv~N~Brabantse Ontwikkelings Maatschappij~Brabantse Ontwikkelings Maatschappij Holding B.V.
*brisker-group~N~Brisker Group
*cadmes~N~Cadmes~Cadmes B.V.
*werkenbijcandidgroup~N~Candid
*certegroep~N~Certe Groep
clearbio~N~Clear.bio
*cleverfranke~N~CLEVER°FRANKE~CleverFranke B.V.
*crocodile-agency~N~Crocodile Agency
*crowdtech~N~Crowdtech
*cutr~N~Cutr~Cutr B.V.
*datatribes~N~Data Tribes
*dataprovider-com~N~Dataprovider.com
*daymakers~N~Daymakers
*decorrespondent~N~De Correspondent
deftpower~N~Deftpower~Deftpower B.V.
*denham~N~DENHAM the Jeanmaker~Denham The Jeanmaker B.V.
dentsucreative~N~Dentsu Creative Amsterdam~Dentsu Creative Amsterdam B.V.
*deponti-bv~N~Deponti
*digidentity~N~Digidentity~Digidentity B.V.
*digital-growth-agency~N~Digital Growth Agency
*digital-natives~N~Digital Natives
*de-internet-jongens~N~De Internet Jongens
*dopper~N~Dopper
*dorstenlesser~N~Dorst & Lesser
*dpw~N~DPW
*douglas~N~Douglas Netherlands
*effectgroep~N~Effectgroep
*elementalstrategy~N~Elemental
*ennovate~N~Ennovate
*evos~N~Evos~Evos B.V.
*everox~N~everox
*finstitute~N~F.Institute
*fashion-for-good~N~Fashion for Good~Fashion for Good B.V.
*fatboy~N~Fatboy the Original
*felixx~N~Felixx Landscape Architects & Planners~Felixx Landscape Architects & Planners B.V.
*figopet~N~Figo
*finnerz~N~Finnerz
*flatline-agency~N~Flatline Agency
*florensis~N~Florensis
*follow-the-money~N~Follow the Money
*frankenergie~N~Frank Energie~Frank Energie B.V.
*freekids~N~Freekids Kinderopvang
*freshheads~N~Freshheads
*gendx~N~GenDx
*greenpeace~N~Greenpeace Nederland~~-
*growficient~N~Growficient
*havas-media~N~Havas Media~~Havas Media Limited
*harborn~N~Harborn Digital
*het-scheepvaartmuseum~N~Het Scheepvaartmuseum
highberg~N~Highberg~Highberg B.V.
*hku~N~HKU
*het-pr-bureau~N~Het PR Bureau
*human~N~HUMAN
*humanoids~N~Humanoids
*ibood~N~iBOOD
*idfa1~N~IDFA~Stichting International Documentary Filmfestival Amsterdam
*infi~N~Infi~Infi Utrecht B.V.
*innovationquarter~N~InnovationQuarter
*in-lite-design-bv~N~in-lite Design
*influentials~N~Influentials
*international-justice-mission~N~International Justice Mission~~International Justice Mission UK
*kaliber~N~Kaliber Interactive
jobs-kickstartai~N~KickstartAI~Stichting Kickstart AI
*knltb~N~KNLTB
*komori~N~Komori~Komori International (Europe) B.V.~Komori UK Limited
*koos~N~Koos
*kunstmuseum~N~Kunstmuseum Den Haag~Stichting Kunstmuseum Den Haag
*lenderspender~N~Lender & Spender
*lyceo~N~Lyceo
*flatland~N~Flatland
*mapiq~N~Mapiq~Mapiq B.V.
*mecanoo~N~Mecanoo~Mecanoo Architecten B.V.
*stroom-mediacommunicatie~N~Mediabureau STROOM
*milieudefensie~N~Milieudefensie
*moneybird~N~Moneybird
*mkcmoto~N~MKC Moto
*moooi~N~Moooi
*mosameat~N~Mosa Meat~Mosa Meat
*mozaik~N~Mozaik
*mwm2~N~MWM2
*naif-care-bv~N~Naïf Care~Naïf Care B.V.
*netvlies~N~Netvlies
*nlmtd~N~nlmtd~NLMTD B.V.
*nocnsf~N~NOC*NSF~NOC*NSF
*noise~N~NOISE
*oaklins~N~Oaklins
*olifantmedia~N~Olifant Media
online-department~N~Online Department
*openred~N~Openred
*orderchamp~N~Orderchamp~Orderchamp B.V.
*oscar-circulair~N~Oscar Circulair
kidskonnect~N~KidsKonnect~KidsKonnect B.V.
*payt~N~Payt~Payt B.V.
*peaks~N~Peaks~Peaks B.V.
*plein~N~Plein.nl
*plieger~N~Plieger Groep
*powerhouse-company~N~Powerhouse Company~Powerhouse Company International B.V.
*premium-inc~N~Premium~Premium Inc. B.V.
*prowarehouse~N~Pro Warehouse
*brain-research-center~N~Progress Clinical Research
*prowise~N~Prowise~Prowise R&D B.V.
*q42~N~Q42
*pxr~N~PXR Media
*quanza~N~Quanza~Quanza B.V.
*rakoo~N~Rakoo
*red-online-marketing~N~Red Online Marketing
*rivoir-capital~N~Rivoir Capital~Rivoir Capital B.V.
rom-utrecht-region~N~ROM Utrecht Region
*rominwest~N~ROM InWest
*salmari~N~Salmari
*sapph~N~Sapph
*savills~N~Savills~Savills Consultancy B.V.~Savills plc
*scisure~N~SciSure
*scooperz~N~Scooperz
*sense-company~N~Sense Company~Sense Company International B.V.
*secfi~N~Secfi~SecFi Technologies B.V.
*sharepeople~N~SharePeople
*sherlocked~N~Sherlocked
*sizzer-amsterdam~N~Sizzer~Sizzer B.V.
*hoteliers~N~Smarthotel
*snappcar~N~SnappCar
sollit~N~Sollit
solvimon~N~Solvimon~Solvimon B.V.
*stekz~N~Stekz~Stekz B.V.
*stellantis-financial-services~N~Stellantis Financial Services~Stellantis Financial Services Nederland B.V.~Stellantis Financial Services UK Limited
*stichting-doen~N~Stichting DOEN
*studio-henk~N~Studio HENK
*swis~N~SWIS
*sumedia~N~Sumedia
*tentoo~N~Tentoo~Tentoo
*tcc-the-computer-company~N~TCC smart IT solutions
rent-company~N~The Rent Company
*thingsilikethingsilove~N~Things I Like Things I Love
tiqets~N~Tiqets~Tiqets International B.V.
*tigevents~N~TIG Sports & Events
*treehouse~N~TreeHouse~TreeHouse B.V.
trifork~N~Trifork~Trifork B.V.
*united-repair-centre~N~United Repair Centre~United Repair Centre International B.V.
*universalmusic~N~Universal International Music~Universal International Music B.V.
*usmedia~N~Us Media
*vakantiediscounter~N~VakantieDiscounter
*vacature-via~N~Via~-~-
*valonaintelligence~N~Valona Intelligence~~Valona Intelligence Limited
*a-insights~N~Valona Intelligence~~Valona Intelligence Limited
vanmokum~N~Van Mokum
*varo~N~Varo
*viisi~N~Viisi
voja~N~Voja
*voys~N~Voys
*waag~N~Waag Futurelab~Stichting Waag Society
*watermelon~N~Watermelon
*wenneker-amsterdam~N~Wenneker Amsterdam
*withthegrid~N~Withthegrid
*zaptec~N~Zaptec
*yarado~N~Yarado
*kubix-media~U~Kubix Media~~Kubix Media Ltd
*strategiq~U~StrategiQ
*hybridheroes~D~Hybrid Heroes`,
wd: `*aareon.wd103/Aareon~N~Aareon~Aareon Nederland B.V.~Aareon UK Limited
*abb.wd3/External_Career_Page~N~ABB~ABB B.V.~ABB Limited
*accenture.wd103/accenturecareers~N~Accenture~Accenture B.V.~Accenture (UK) Limited
*abbott.wd5/abbottcareers~N~Abbott~Abbott B.V.~Abbott & Co (Newark) Ltd
*ag.wd3/airbus~N~Airbus~Airbus Netherlands B.V.
*alliander.wd3/alliander~N~Alliander~Alliander N.V.
*amgen.wd1/careers~N~Amgen~Amgen B.V.~Amgen Limited
*asml.wd3/asmlext1~N~ASML~ASML Holding N.V.
*astrazeneca.wd3/careers~N~AstraZeneca~AstraZeneca B.V.~AstraZeneca UK Limited
*athora.wd3/athora-careers~N~Athora~Athora Netherlands N.V.
*autodesk.wd1/ext~N~Autodesk~Autodesk B.V.~Autodesk Ltd
*bsigroup.wd3/BSI_Careers~N~BSI Group~BSI Group The Netherlands B.V.
*bdrthermea.wd103/external~N~BDR Thermea~BDR Thermea Group B.V.
*blackrock.wd1/blackrock_professional~N~BlackRock~BlackRock (Netherlands) B.V.
*accellglobal.wd103/careers~N~Accell Group~Accell Global B.V.
*cboe.wd1/external_career_cboe~N~Cboe~CBOE Europe B.V.~Cboe Europe B.V.
*cisco.wd5/cisco_careers~N~Cisco~Cisco Netherlands B.V.~Cisco International Limited
*tibco.wd5/Cloud_Software_Group~N~Cloud Software Group~Cloud Software Group Netherlands B.V.
*criteo.wd3/criteo_career_site~N~Criteo~CRITEO B.V.~Criteo Ltd
*crowdstrike.wd5/crowdstrikecareers~N~CrowdStrike~CrowdStrike (Netherlands) B.V.~CrowdStrike UK Limited
*dentsuaegis.wd3/dan_global~N~Dentsu~Dentsu Netherlands B.V.
*diageo.wd3/diageo_careers~N~Diageo~Diageo Nederland B.V.~Diageo plc
*dow.wd1/externalcareers~N~Dow~Dow Benelux B.V.
*dxctechnology.wd1/dxcjobs~N~DXC Technology~DXC Technology
*edwards.wd5/edwardscareers~N~Edwards Lifesciences~Edwards Lifesciences B.V.~Edwards Lifesciences Ltd
*elekta.wd3/elekta_careers~N~Elekta~Elekta B.V.~Elekta Limited
*relx.wd3/ElsevierJobs~N~Elsevier~Elsevier B.V.
*equinix.wd1/external~N~Equinix~Equinix (EMEA) B.V.
*factset.wd108/factsetcareers~N~FactSet~FactSet Benelux B.V.~FactSet Europe Limited
*fluenceenergy.wd12/fluenceenergy-jobs~N~Fluence Energy~Fluence Energy B.V.~Fluence Energy UK Limited
*fugro.wd3/careers~N~Fugro~Fugro N.V.~Fugro GB Limited
*galderma.wd3/external~N~Galderma~Galderma Benelux B.V.~Galderma (UK) Ltd
*gartner.wd5/ext~N~Gartner~Gartner Nederland B.V.~Gartner UK Limited
*gehc.wd5/gehc_externalsite~N~GE HealthCare~GE Healthcare
*gilead.wd1/gileadcareers~N~Gilead Sciences~Gilead Sciences Netherlands B.V.~Gilead Sciences Europe Limited
*goto.wd5/gotocareers~N~GoTo~GOTO EUROPE B.V.
*gtt.wd3/external~N~GTT~GTT Netherlands B.V.
*idexx.wd115/idexx~N~IDEXX~IDEXX B.V.
*illumina.wd1/illumina-careers~N~Illumina~illumina Netherlands B.V.
*ing.wd3/icsnldgen~N~ING~ING Groep N.V.
*ing.wd3/icsgblcor~N~ING~ING Groep N.V.
*ingrammicro.wd5/ingrammicro~N~Ingram Micro~Ingram Micro~Ingram Micro (UK) Ltd
*intel.wd1/external~N~Intel~Intel Benelux B.V.~Intel Corporation (UK) Ltd
*interface.wd1/interface~N~Interface~Interface International B.V.
*kantar.wd3/KANTART~N~Kantar~Kantar Netherlands B.V.~The Kantar Group Limited
*kramp.wd502/Krampcareers~N~Kramp~Kramp Groep B.V.
*kyndryl.wd5/kyndrylprofessionalcareers~N~Kyndryl~Kyndryl Nederland B.V.~Kyndryl UK Limited
*lambweston.wd1/External_Vacancies~N~Lamb Weston~Lamb Weston B.V.
*libertyglobal.wd3/liberty_global_careers~N~Liberty Global~Liberty Global Holding B.V.~Liberty Global Europe Limited
*lighting.wd3/jobs-and-careers~N~Signify~Signify Holding B.V.~Signify Group Limited
*logitech.wd5/logitech~N~Logitech~Logitech Benelux B.V.~Logitech Ltd
*loyensloeff.wd3/LL~N~Loyens & Loeff~Loyens & Loeff N.V.~LOYENS & LOEFF
*mmc.wd1/mmc~N~Marsh~Marsh
*mars.wd3/External~N~Mars~Mars Nederland B.V.
*mastercard.wd1/corporatecareers~N~Mastercard~Mastercard Nederland
*medtronic.wd1/medtroniccareers~N~Medtronic~Medtronic B.V.~Medtronic Limited
*mimecast.wd5/mimecast-careers~N~Mimecast~Mimecast Netherlands B.V.
*mdlz.wd3/external~N~Mondelez International~Mondelez Nederland B.V.~Mondelez UK Limited
*msd.wd5/searchjobs~N~MSD~Merck Sharp & Dohme B.V.
*msfoca.wd103/artsen_zonder_grenzen~N~Artsen zonder Grenzen (MSF)~Artsen zonder Grenzen (Médecins Sans Frontières, Nederland)
*motorolasolutions.wd5/careers~N~Motorola Solutions~Motorola Solutions Netherlands B.V.~Motorola Solutions UK Limited
*nexperia.wd3/careers~N~Nexperia~Nexperia B.V.~Nexperia UK Ltd
*novartis.wd3/novartis_careers~N~Novartis~Novartis
*nutreco.wd3/nutreco_external~N~Nutreco~Nutreco International B.V.
*nvidia.wd5/nvidiaexternalcareersite~N~NVIDIA~NVIDIA Dutch B.V.~NVIDIA Ltd
*nxp.wd116/careers~N~NXP~NXP Semiconductors N.V.
*o9solutions.wd5/o9SolutionsExternal~N~o9 Solutions~o9 Solutions Netherlands B.V.~o9 Solutions UK Limited
*oclc.wd1/OCLC_EMEA_Careers~N~OCLC~OCLC B.V.~OCLC (UK) Limited
*organon.wd5/searchjobs~N~Organon~N.V. Organon
*paypal.wd1/jobs~N~PayPal~PayPal Limited~PayPal Ltd
*pfizer.wd1/pfizercareers~N~Pfizer~Pfizer B.V.~Pfizer Ltd ( Registered Office)
*philips.wd3/jobs-and-careers~N~Philips~Philips International B.V.
*priceline.wd1/bookingholdings~N~Booking Holdings~Booking Holdings B.V.
*proofpoint.wd5/proofpointcareers~N~Proofpoint~Proofpoint Netherlands B.V.~Proofpoint Limited
*propharmagroup.wd1/ppgcareers~N~ProPharma Group~Propharma Group The Netherlands B.V.
*pvh.wd1/pvh_careers~N~PVH~PVH B.V.~PVH UK Group Limited
*qiagen.wd502/QIAGEN~N~QIAGEN~Qiagen N.V.~QIAGEN Limited
*redhat.wd5/jobs~N~Red Hat~Red Hat B.V.~Red Hat UK Ltd
*robeco.wd3/robecoexternalcareers~N~Robeco~Robeco Nederland B.V.
*rockwellautomation.wd1/external_rockwell_automation~N~Rockwell Automation~Rockwell Automation B.V.~Rockwell Automation UK Ltd
*roche.wd3/roche-ext~N~Roche~Roche Nederland B.V.
*roompot.wd103/Landal~N~Landal GreenParks~Landal GreenParks B.V.
*sanofi.wd3/sanoficareers~N~Sanofi~Sanofi B.V.
*semrush.wd5/semrushcareers~N~Semrush~Semrush B.V.
*shell.wd3/shellcareers~N~Shell~SHELL International B.V.~Shell International Ltd
*onehealthineers.wd3/shsjb~N~Siemens Healthineers~Siemens Healthineers Nederland B.V.
*shimano.wd3/shimano~N~Shimano~Shimano Europe B.V.
*simcorp.wd3/SimCorp_Jobs~N~SimCorp~SimCorp Benelux SA/NV~SimCorp Limited
*sonyglobal.wd1/sony_europe_careers~N~Sony~Sony Europe B.V.~Sony Europe B.V
*sonos.wd1/sonos~N~Sonos~Sonos Europe B.V.
*springernature.wd3/springernaturecareers~N~Springer Nature~Springer Nature B.V.~Springer Nature Limited
*stageentertainment.wd3/StageEntertainment~N~Stage Entertainment~Stage Entertainment Holding B.V.~Stage Entertainment UK Limited
*stedin.wd3/werkenbijstedin~N~Stedin~Stedin Groep Personeels B.V.
*stryker.wd1/strykercareers~N~Stryker~Stryker Nederland B.V.~Stryker UK Limited
*swift.wd3/join-swift~N~Swift~S.W.I.F.T.(Society for Worldwide Interbank Financial Telecommunication SCRL)~Swift Group Limited
*takeda.wd502/external~N~Takeda~Takeda Nederland B.V.~Takeda UK Limited
*tel.wd3/tel-careers~N~Tokyo Electron~Tokyo Electron Europe Limited - Netherlands Branch~Tokyo Electron Europe Limited
*thales.wd3/careers~N~Thales~Thales Nederland~Thales UK Limited
*thetradedesk.wd5/ttdexternalsite~N~The Trade Desk~The Trade Desk GmbH, Netherlands Branch~The UK Trade Desk Ltd
*thermofisher.wd5/thermofishercareers~N~Thermo Fisher Scientific~Thermo Fisher Scientific B.V.
*thomsonreuters.wd5/external_career_site~N~Thomson Reuters~Thomson Reuters Holdings B.V.~Thomson Reuters (Professional) UK Limited
*toryburch.wd1/toryburchcareers~N~Tory Burch~Coöperatie Tory Burch U.A.
*trimble.wd1/trimblecareers~N~Trimble~Trimble Europe B.V.
*unilever.wd3/unilever_experienced_professionals~N~Unilever~Unilever Europe B.V.~Unilever UK Limited
*verizon.wd12/verizon-careers~N~Verizon~Verizon Nederland B.V.~Verizon UK Limited
*visa.wd5/visa~N~Visa~Visa Europe (Netherlands) B.V.~VISA EUROPE LIMITED
*wk.wd3/external~N~Wolters Kluwer~Wolters Kluwer N.V.~WOLTERS KLUWER HOLDINGS (UK) LTD
*workday.wd5/workday~N~Workday~Workday B.V.~Workday (UK) Limited
*workiva.wd503/careers~N~Workiva~Workiva Netherlands B.V.~Workiva UK Ltd
*worldpay.wd5/worldpay_external_careers_site~N~Worldpay~Worldpay B.V.~WorldPay (UK) Ltd
*amadeus.wd502/jobs~N~Amadeus~Amadeus Benelux
*amat.wd1/external~N~Applied Materials~Applied Materials Europe B.V.~Applied Materials UK Ltd
*tateandlyle.wd3/tlcareers~N~Tate & Lyle~Tate & Lyle Netherlands B.V.~Tate & Lyle PLC
*moonpay.wd1/GTI~N~MoonPay~MoonPay Europe B.V.~MoonPay (UK) Limited
*umusic.wd5/umguk~N~Universal Music Group~Universal International Music B.V.
*huhtamaki.wd103/External~N~Huhtamaki~Huhtamaki Nederland B.V.~Huhtamaki (Lurgan) Ltd
*prysmiangroup.wd3/careers~N~Prysmian~Prysmian Netherlands B.V.
*ossur.wd3/ossurcareersglobal~N~Össur~Össur Europe B.V.`
};
const CC = { N: "NL", U: "UK", D: "DE" };
const nice = (s) => s.replace(/@eu$/, "").split(/[-_]/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
const list = [], byKey = new Map();
for (const kind of Object.keys(RAW)) for (const l of RAW[kind].split("\n")) {
  const [s, cc, name, nl = "", uk = ""] = l.split("~"), core = s[0] !== "*", slug = core ? s : s.slice(1), b = { kind, slug, name: name || nice(slug), cc: cc.split("").map((c) => CC[c]), reg: { NL: nl, UK: uk }, core };
  list.push(b); byKey.set(kind + ":" + slug, b);
}
g.JR_BOARDS = { list, byKey, nice };
if (typeof module !== "undefined") module.exports = g.JR_BOARDS;
})(typeof self !== "undefined" ? self : globalThis);
