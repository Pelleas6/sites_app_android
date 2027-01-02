from content import routes,fr,en
import connection_guide as guide
import trigger_guide as trigger
import right_stick_guide as stick
import solutions
import switch2_guide as switch2
import m30_guide as m30
from pathlib import Path
import re,zipfile,hashlib,html,os,json,base64
os.chdir(Path(__file__).parent)
host='https://padclair.srv1768682.hstgr.cloud'
index_key='39b0ddb11031f4db94af4a0205f978d5'
base=Path('templates')
out=Path('public')
out.mkdir(exist_ok=True)
written={}
# Each release references its actual CSS/JS contents, while retaining legacy names.
# Cached HTML from the previous release can still request /pad.css or /pad.js.
css_source=Path('pad.css').read_text()
js_source=Path('pad.js').read_text()
css_name='pad-'+hashlib.sha256(css_source.encode('utf-8')).hexdigest()[:16]+'.css'
js_name='pad-'+hashlib.sha256(js_source.encode('utf-8')).hexdigest()[:16]+'.js'
def save(f,s):
    p=out/f
    p.parent.mkdir(parents=True,exist_ok=True)
    if isinstance(s,bytes): p.write_bytes(s)
    else: p.write_text(s)
    written[f]=s
def preview_meta(asset,alt):
    save(asset,base64.b64decode(Path(asset+'.b64').read_text().strip(),validate=True))
    return f'''  <meta property="og:image" content="{host}/{asset}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:alt" content="{html.escape(alt,quote=True)}">
'''
def link(href,txt): return f'<a href="{href}">{txt}</a>'
def sub(page,left,right,value):
    a=page.index(left)
    b=page.index(right,a+1)
    return page[:a]+value+page[b:]
mark='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#6cf6d2"/><path d="M7 21h5l4-9 6 16 4-9h7" fill="none" stroke="#092834" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
save("icon.svg",mark)
urls=[]
for i,copy in enumerate([fr,en]):
    lang=['fr','en'][i]
    def t(a,b):return (a,b)[i]
    labels=[('home','Test complet','All controls'),('drift','Drift des sticks','Stick drift'),('press','Double appui','Double inputs'),('used','Manette d’occasion','Used controller')]
    for subject in ['connect','drift','press','used']:
        for ext in ['mp4','jpg']:
            asset=f'media/{subject}-{lang}.{ext}'
            save(asset,Path(asset).read_bytes())
    for part,paths in routes.items():
        path=paths[i]
        url=host+path
        urls.append(url)
        title,heading,desc,steps=copy[part]
        page=(base/('en.html' if i else 'index.html')).read_text()
        meta_desc=desc
        if part=='home' and lang=='fr': meta_desc='Teste ta manette Bluetooth ou USB sur Android et PC : boutons, gâchettes, doubles appuis et drift. Gratuit, sans compte ni installation.'
        if part=='used' and lang=='en': meta_desc='Check a used Bluetooth or USB controller on Android or PC before buying, with a printable checklist. Free, no account.'
        social_meta=''
        if part=='used':
            social_asset=f'social/used-{lang}.png'
            save(social_asset,base64.b64decode(Path(social_asset+'.b64').read_text().strip(),validate=True))
            alt=t('Fiche de contrôle avant achat d’une manette d’occasion : connexion, boutons, sticks et état.', 'Used-controller buying checklist: connection, buttons, sticks and condition.')
            social_meta=f'''  <meta property="og:image" content="{host}/{social_asset}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:alt" content="{html.escape(alt,quote=True)}">
'''
        elif part=='home':
            social_meta=preview_meta(f'social/home-{lang}.png',t('Test gratuit des boutons, sticks et gâchettes sur PC et Android.','Free controller buttons, sticks and triggers test on PC and Android.'))
        canonical=f'''<title>{title} | PadClair</title>
  <meta name="description" content="{meta_desc}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="fr" href="{host+paths[0]}">
  <link rel="alternate" hreflang="en" href="{host+paths[1]}">
  <link rel="alternate" hreflang="x-default" href="{host+paths[1]}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{title} | PadClair">
  <meta property="og:description" content="{meta_desc}">
  <meta property="og:url" content="{url}">
{social_meta}  <link rel="icon" href="/icon.svg">
  <link rel="stylesheet" href="/{css_name}">
  <script defer src="/{js_name}"></script>
'''
        page=sub(page,'<title>','</head>',canonical).replace('<body>',f'<body data-page="{part}">').replace('content="no-referrer"','content="strict-origin-when-cross-origin"')
        page=sub(page,'<a class="brand"','<div class="tools">',f'<a class="brand" href="{routes["home"][i]}"><img width="34" height="34" src="/icon.svg" alt="">Pad<span>Clair</span></a>\n    ')
        page=re.sub('id="lang" href="[^"]+"',f'id="lang" href="{paths[1-i]}"',page)
        tabs=''.join('<a '+('aria-current="page" ' if k==part else '')+'href="'+routes[k][i]+'">'+t(a,b)+'</a>' for k,a,b in labels)
        page=page.replace('<div class="hero">',f'<nav class="tabs" aria-label="{t("Tests","Checks")}">{tabs}</nav>\n  <div class="hero">')
        quick=t(('Connecte en USB/BT','Appuie','Observe'),('Connect USB/BT','Press','Check'))
        quick_html='<ol class="quick-start" aria-label="'+t('Démarrage rapide','Quick start')+'">'+''.join(f'<li><span>{n}</span>{label}</li>' for n,label in enumerate(quick,1))+'</ol>'
        page=sub(page,'<h1>','</div>\n    <div class="shortcuts">',f'<h1>{heading}</h1>\n      <p class="intro">{desc}</p>\n      {quick_html}\n    ')
        page=re.sub(r'<a class="help" href="#aide">.*?</a>',f'<a class="help connect" href="#aide">{t("Aide connexion ↓","Connection help ↓")}</a>',page)
        tip=t('Mode d’emploi ↓','Steps ↓') if steps else t('Guide des tests ↓','More checks ↓')
        page=re.sub(r'<a class="help two".*?</a>',f'<a class="help two" href="#method">{tip}</a>',page)
        page=page.replace('id="result" aria-live="polite"', 'id="result" aria-live="polite"')
        page=page.replace('<section class="bench"','<section id="test" class="bench"')
        page=page.replace('<div class="below">','<div class="below">')
        page=page.replace('  <section id="duo"', '  <div id="trials" hidden></div>\n  <section id="duo"')
        page=page.replace('id="titleApp">Et si on jouait à deux ?', 'id="titleApp">Jouer à deux sur Android').replace('id="titleApp">Ready for two players?', 'id="titleApp">Play together on Android')
        page=page.replace('Game OverTime <b>/</b> 8 consoles',t('À découvrir · Application payante','Featured paid app'))
        page=page.replace('Game OverTime <b>/</b> 8 consoles'.upper(),t('À découvrir · Application payante','Featured paid app'))
        page=page.replace('<span class="eyebrow">Game OverTime', '<span class="eyebrow">Game OverTime')
        page=re.sub(r'<a id="discover".*?</a>','<a id="discover" href="#test">'+t('Revenir au test ↑','Back to the test ↑')+'</a>',page)
        page=page.replace('Le compteur OVNIS.APP reçoit uniquement des catégories d’actions, comme l’ouverture du test et le clic vers la boutique.', 'PadClair compte les pages ouvertes, la catégorie de provenance, les tests, les lectures et fins de vidéo, les retours au test, les clics boutique, les réponses et les partages. Aucun résultat de test ni adresse de provenance complète ne figure dans ces compteurs.').replace('Le choix de refus est partagé avec les vitrines OVNIS dans ce navigateur.', 'Ton choix de mesure reste sur ce site dans ce navigateur.')
        page=page.replace('The OVNIS.APP counter only receives categories such as page views and store clicks.', 'PadClair counts page views, source categories, tests, video starts and completions, returns to the tester, store clicks, replies and shares. These counters do not include test results or full referring addresses.').replace('Your opt-out is shared with the OVNIS pages in this browser.', 'Your opt-out stays on this site in this browser.')
        page=page.replace('Utilise les boutons','Utilise les boutons')
        page=sub(page,'<footer','</body>',f'''<footer class="wrap">{link(routes['home'][i],'PadClair')}{link('#privacy',t('Mesure d’audience','Analytics'))}{link('#test',t('Retour au test ↑','Back to test ↑'))}</footer>
''')
        page=page.replace('OVNIS.APP','PadClair')
        if steps:
            intro=t('Fiche de contrôle','Inspection checklist') if part=='used' else t('Le test, étape par étape','Step by step')
            helptext=t('Coche les points vérifiés. Les autres resteront à contrôler sur ta fiche.','Tick each check you completed. Unticked items will stay marked for review on the sheet.')
            method=f'<section class="method" id="method"><h2>{intro}</h2>'
            if part=='used': method+=f'<p>{helptext}</p>'
            method+='<ol class="steps">'
            for n,(name,step) in enumerate(steps,1):
                check=f'<label><input type="checkbox" class="inspect"> {t("Vérifié","Checked")}</label>' if part=='used' else ''
                extra = ''
                if part=='used' and name==t('Débattement et repos','Travel and rest'):
                    extra=f'<p><a href="{trigger.paths[i]}">{trigger.link_labels[i]}</a></p>'
                method+=f'<li><h3>{name}</h3><p>{step}</p>{extra}{check}</li>\n' 
            method+='</ol>'
            if part=='used':method+=f'''<div class="sheet"><span id="completed" role="status">0 / 4</span><button type="button" id="print">{t("Imprimer ou enregistrer en PDF","Print or save as PDF")}</button><button type="button" id="shareSeller">{t("Partager le test avec le vendeur","Share the test with the seller")}</button></div><div id="copySeller" hidden><label>{t("Message à copier","Message to copy")} <input readonly></label></div><p class="seller-hint">{t("Partage une invitation sans tes résultats ni tes coordonnées. Demande ensuite au vendeur de te renvoyer sa fiche ou ses observations : aucun résultat n’est transmis automatiquement.","Share an invitation without your results or contact details. Ask the seller to send you their checklist or observations afterwards: results are not sent automatically.")}</p><p class="paper">PadClair · {t("Contrôle manuel, sans certification","Manual inspection, not a certificate")} · {url}</p>'''
            method+='</section>'
        else:
            method='<section class="method" id="method"><h2>'+t('Que veux-tu vérifier ?','What do you want to check?')+'</h2><div class="more">'
            for k,a,b in labels[1:]:
                method+=f'<a href="{routes[k][i]}"><strong>{t(a,b)} ↗</strong><span>{copy[k][2]}</span></a>'
            method+='</div><p><a href="'+solutions.paths[i]+'">'+solutions.labels[i]+' →</a></p></section>'
        if part=='drift':
            page=page.replace('<div class="shortcuts">',f'<div class="shortcuts"><a class="help watch" href="#fortnite">{t("Zones mortes Fortnite","Fortnite deadzones")} ↓</a>')
            panels=''
            for side,label in [('left',t('Gauche · Déplacement','Left · Movement')),('right',t('Droit · Visée','Right · Aim'))]:
                panels+=f'''<fieldset class="tune"><legend>{label}</legend>
              <label>{t('Zone morte testée dans le jeu (%)','Deadzone tested in game (%)')}<input type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="{t('Ex. 10','e.g. 10')}" required></label>
              <div>{''.join(f'<button type="button" data-result="{code}">{label2}</button>' for code,label2 in [('drift',t('Ça dérive','Drifts')),('ok',t('Stable et précis','Stable and precise')),('slow',t('Trop lent','Sluggish'))])}</div>
              <p role="status">{t('Aucun essai enregistré.','No tests recorded.')}</p><small></small></fieldset>'''
            method+=f'''<section class="method" id="fortnite"><p class="eyebrow"><i></i>{t('Fortnite · Outil indépendant','Fortnite · Independent tool')}</p>
            <h2>{t('Trouve la zone morte de chaque stick','Find each stick’s deadzone')}</h2>
            <p>{t('Dans les options de manette de Fortnite, note tes réglages actuels. Sur une île en mode Créatif, lâche les sticks, puis essaie un léger déplacement et une visée fine. Change un seul réglage à la fois.', 'Note your current values in Fortnite’s Controller Options. On a Creative island, release both sticks, then try a small movement and a fine aim adjustment. Change one setting at a time.')}</p>
            <p>{t('Saisis le pourcentage affiché dans le jeu et choisis le résultat de ton essai. Le test du navigateur sert de repère. Les mesures ne se convertissent pas directement en réglages Fortnite.', 'Enter the percentage shown in the game and pick the result of your test. Browser measurements are a reference and cannot be converted directly into Fortnite settings.')}</p>
            <div class="tunes">{panels}</div>
            <button type="button" id="clearTune">{t('Effacer les essais','Clear trials')}</button>
            <a href="#test">{t('Mesurer les sticks ↑','Check sticks ↑')}</a>
            <p><small>{t('Les essais restent dans cette page et disparaissent au rechargement. Aucun réglage du jeu n’est modifié. PadClair est indépendant d’Epic Games.', 'Trials stay on this page and reset on reload. No game settings are changed. PadClair is independent of Epic Games.')}</small></p></section>'''
        if part in ('home','drift','press','used'):
            subject={'home':'connect','drift':'drift','press':'press','used':'used'}[part]
            duration=16 if part=='press' else 24
            cta=t('Voir la vidéo','Watch video')
            page=page.replace('<div class="shortcuts">',f'<div class="shortcuts"><a class="help watch" href="#video">▶ {cta} · {duration} s</a>')
            question=t('Un appui, deux actions ?', 'One press, two actions?')
            caption=t('Remets le compteur à zéro. Maintiens un bouton pendant deux secondes, puis relâche-le. Le compteur doit rester à 1. S’il monte encore, désactive le mode turbo et refais le test.', 'Reset the counter. Hold one button for two seconds, then release it. The count should stay at 1. If it keeps climbing, turn off turbo mode and try again.')
            if part=='home':
                question=t('Comment connecter ta manette ?', 'How do I connect a controller?')
                caption=t('Connecte-la par USB ou Bluetooth, ouvre PadClair puis appuie sur une touche. Vérifie la détection dans le navigateur. Si rien ne se passe, consulte l’aide connexion.', 'Connect via USB or Bluetooth, open PadClair, then press a button. Check detection in the browser. If nothing happens, see connection help.')
            elif part=='drift':
                question=t('Comment vérifier le drift ?', 'How do I check stick drift?')
                caption=t('Relâche les sticks, teste leur retour au centre, puis compare les mesures sans toucher la manette pendant le test. La mesure du navigateur est un repère, pas une calibration.', 'Release both sticks, check centring, then compare readings without touching the controller during the test. Browser measurements are a reference, not calibration.')
            elif part=='used':
                question=t('Que vérifier avant un achat d’occasion ?', 'What should I check before buying used?')
                caption=t('Vérifie la connexion, les boutons, les gâchettes et les sticks avec le vendeur. Coche seulement les vérifications faites. La fiche est un aide-mémoire, pas une certification.', 'Check the connection, buttons, triggers and sticks with the seller. Tick only the checks you have completed. The checklist is a record, not a certificate.')
            clip=f'''<section id="video" aria-labelledby="clip-title">
  <video id="clip" aria-labelledby="clip-title" aria-describedby="clip-text" controls playsinline preload="none" width="540" height="960" poster="/media/{subject}-{lang}.jpg" src="/media/{subject}-{lang}.mp4"></video>
  <div><p class="eyebrow"><i></i>{t('Démonstration','Walkthrough')} · {duration} s</p>
  <h2 id="clip-title">{question}</h2><p id="clip-text">{caption}</p>
  <a id="tryclip" href="#test">{t('Tester ma manette','Test my controller')} ↑</a>
  <a class="clip-file" href="/media/{subject}-{lang}.mp4">{t('Ouvrir le MP4','Open MP4')} ↗</a></div>
</section>'''
            if part=='home':
                clip=clip.replace('</div>\n</section>',f'<p><a href="{routes["press"][i]}">{t("Voir aussi : test du double appui","See also: double input test")} ↗</a></p></div>\n</section>')
            method=clip+method
        page=page.replace('  <section id="duo"',method+'\n  <section id="duo"')
        page=page.replace('augmenter de un.', 'augmenter d’une unité.').replace('Aucun résultat de test ni adresse de provenance complète ne figure dans ces compteurs.', 'Ces compteurs ne contiennent ni résultats de test ni adresses de provenance complètes.')
        feedback=f'''<details class="method feedback" id="feedback"><summary>{t("Un souci ou une idée ? Ton avis compte.","A problem or an idea? Tell us.")}</summary>
        <p>{t("Retour facultatif et privé pour améliorer PadClair. Il n’est pas publié. Ne saisis pas ton nom, ton e-mail, ton numéro de téléphone ou d’autres informations personnelles.","Optional private feedback to improve PadClair. It is not published. Do not enter your name, email, phone number or other personal information.")}</p>
        <label>{t("Ton retour","Your feedback")} <select id="feedbackTopic"><option value="" disabled selected>{t("Choisir un sujet","Choose a topic")}</option>{''.join(f'<option value="{v}">{t(a,b)}</option>' for v,a,b in [('works','Tout fonctionne','Everything works'),('connection','Manette non détectée','Controller not detected'),('buttons','Boutons ou doubles appuis','Buttons or double inputs'),('sticks','Sticks ou gâchettes','Sticks or triggers'),('missing','Fonction manquante','Missing feature'),('other','Autre','Other')])}</select></label>
        <label>{t("Commentaire facultatif (280 caractères)","Optional comment (280 characters)")} <textarea id="feedbackMessage" maxlength="280" rows="3" placeholder="{t('Ex. modèle de manette et problème rencontré', 'e.g. controller model and issue')}"></textarea></label>
        <button type="button" id="feedbackSend">{t("Envoyer mon retour privé","Send private feedback")}</button><p id="feedbackStatus" role="status" aria-live="polite"></p></details>'''
        page=page.replace('</main>',feedback+'\n</main>')
        if part=='home':
            guide_link=t('Guide complet : connecter ma manette →', 'Full guide: connect my controller →')
            help_marker='id="aide"'
            if page.count(help_marker)!=1:
                raise ValueError('Expected exactly one connection FAQ section')
            help_start=page.index(help_marker)
            help_end=page.index('</section>',help_start)
            faq=page[help_start:help_end]
            first=faq.find('<details open>')
            first_close=faq.find('</details>')
            if first<0 or first_close<=first or faq.find('<details')!=first or faq.count('<details open>')!=1:
                raise ValueError('Expected unique first open connection FAQ')
            if guide.paths[i] in page:
                raise ValueError('Unexpected duplicate connection guide link')
            usb=t('En USB, utilise un câble de données et un adaptateur compatible si nécessaire.', 'For USB, use a data cable and a compatible adapter if needed.')
            case_tip=t('Si une coque gêne une manette à branchement direct, retire-la sans forcer le connecteur.', 'If a phone case obstructs a direct plug-in controller, remove the case without forcing the connector.')
            first_faq=faq[first:first_close]
            if first_faq.count(usb)!=1 or case_tip in page:
                raise ValueError('Expected exactly one USB advice in the first connection FAQ')
            new_first_faq=first_faq.replace(usb,usb+' '+case_tip,1)
            pos=help_start+first
            page=page[:pos]+new_first_faq+page[pos+len(first_faq):]
            insert_at=help_start+first_close+len(new_first_faq)-len(first_faq)
            page=page[:insert_at]+f'<p><a href="{guide.paths[i]}">{guide_link}</a></p>\n    '+page[insert_at:]
        # The paid app is separate from the free diagnostic; move its card after help and feedback.
        promo_start=page.index('  <section id="duo"')
        promo_end=page.index('</section>',promo_start)+len('</section>')
        promo_card=page[promo_start:promo_end]
        page=page[:promo_start]+page[promo_end:]
        page=page.replace('</main>',promo_card+'\n</main>',1)
        save(path[1:]+'index.html',page)
# Editorial pages do not load the four-route counter.
guide_js = """if(new URL(location.href).searchParams.get('audience_test')==='1'||navigator.webdriver){for(const a of document.querySelectorAll('a[href^="/"]')){const u=new URL(a.href);if(u.origin===location.origin){u.searchParams.set('audience_test','1');a.href=u.href;}}}"""
guide_js_name='guide-'+hashlib.sha256(guide_js.encode()).hexdigest()[:16]+'.js'
save(guide_js_name,guide_js)
for editorial in (guide, trigger, stick, switch2, m30):
    for i,copy in enumerate([editorial.fr,editorial.en]):
        lang=['fr','en'][i]
        def t(a,b):return (a,b)[i]
        path=editorial.paths[i]
        url=host+path
        urls.append(url)
        title,heading,desc,steps=copy
        esc=lambda s:html.escape(s,quote=True)
        localized_home=routes['home'][i]
        other=editorial.paths[1-i]
        source_links=''.join(f'<li><a href="{esc(href)}" rel="noopener noreferrer">{esc(label)}</a></li>' for label,href in editorial.sources[lang])
        step_html=''.join(f'<li><h3>{esc(name.split(". ",1)[-1] if name[:1].isdigit() else name)}</h3><p>{esc(step)}</p></li>' for name,step in steps)
        related=''.join(f'<a href="{href}"><strong>{esc(label)} ↗</strong></a>' for label,href in editorial.next_steps[lang][1:])
        if editorial is guide:
            related+=f'<a href="{trigger.paths[i]}"><strong>{esc(trigger.link_labels[i])} ↗</strong></a>'
        nav_title=t('Guide connexion','Connection guide') if editorial is guide else editorial.labels[i]
        section_title=t('Vérifie la connexion étape par étape','Check the connection step by step') if editorial is guide else editorial.section_titles[i]
        cta=t('Lancer le test gratuit','Start the free test')
        edge_section = f'<section class="method" id="{trigger.edge_anchors[i]}"><h2>{esc(trigger.edge_titles[i])}</h2><p>{esc(trigger.edge_notes[i])}</p></section>\n' if editorial is trigger else ''
        social_meta=preview_meta(f'social/trigger-{lang}.png',t('Guide du signal des gâchettes L2/R2 et LT/RT.','Guide to L2/R2 and LT/RT trigger input.')) if editorial is trigger else ''
        context_label = 'Switch 2 / Windows' if editorial is switch2 else ('Bazzite / Linux Mint / Steam' if editorial is m30 else 'Android &amp; PC / Bluetooth &amp; USB')
        body=f'''<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101523">
  <title>{esc(title)} | PadClair</title>
  <meta name="description" content="{esc(desc)}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="fr" href="{host+editorial.paths[0]}">
  <link rel="alternate" hreflang="en" href="{host+editorial.paths[1]}">
  <link rel="alternate" hreflang="x-default" href="{host+editorial.paths[0]}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{esc(title)} | PadClair">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:url" content="{url}">
{social_meta}  <link rel="icon" href="/icon.svg">
  <link rel="stylesheet" href="/{css_name}">
  <script defer src="/{guide_js_name}"></script>
</head>
<body>
<header><nav class="wrap"><a class="brand" href="{localized_home}"><img width="40" height="40" src="/icon.svg" alt="">Pad<span>Clair</span></a><div class="tools"><a id="lang" href="{other}" hreflang="{t('en','fr')}" lang="{t('en','fr')}">{t('EN','FR')}</a></div></nav></header>
<main class="wrap">
<nav class="tabs" aria-label="{t('Navigation','Navigation')}"><a href="{localized_home}">{t('Test complet','All controls')}</a><a href="{path}" aria-current="page">{nav_title}</a></nav>
<div class="hero"><div><p class="eyebrow"><i></i> {context_label}</p><h1>{heading}</h1><p class="intro">{esc(desc)}</p></div><div class="shortcuts"><a class="help connect" href="{localized_home}">{cta} ↗</a></div></div>
<section class="method"><h2>{section_title}</h2><ol class="steps">{step_html}</ol></section>
{edge_section}<section class="method"><h2>{t('Sources officielles et documentation','Official sources and documentation')}</h2><ul>{source_links}</ul></section>
<section class="method"><h2>{t('Poursuis le diagnostic','Continue checking')}</h2><p><a href="{localized_home}">{cta} ↗</a></p><div class="more">{related}</div></section>
</main><footer class="wrap"><a href="{localized_home}">PadClair</a><a href="{localized_home}">{t('Retour au test','Back to the test')}</a></footer>
</body></html>'''
        save(path[1:]+'index.html',body)

# Symptom library uses editorial assets only: no diagnostic collector.
for i, path in enumerate(solutions.paths):
    lang=('fr','en')[i]
    def t(a,b): return (a,b)[i]
    title=solutions.labels[i]
    seo_title=solutions.seo_titles[i]
    social_meta=preview_meta(f'social/solutions-{lang}.png',t('Bibliothèque de tests et guides par symptôme de manette.','Controller troubleshooting tests and guides by symptom.'))
    desc=solutions.descriptions[i]
    url=host+path
    urls.append(url)
    home=routes['home'][i]
    esc=lambda s:html.escape(s,quote=True)
    cards=''.join(f'<a href="{href}"><strong>{esc(label)} ↗</strong><span>{esc(summary)}</span></a>' for href,label,summary in solutions.cards(i))
    body=f'''<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101523">
  <title>{esc(seo_title)} | PadClair</title>
  <meta name="description" content="{esc(desc)}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="fr" href="{host+solutions.paths[0]}">
  <link rel="alternate" hreflang="en" href="{host+solutions.paths[1]}">
  <link rel="alternate" hreflang="x-default" href="{host+solutions.paths[0]}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{esc(seo_title)} | PadClair">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:url" content="{url}">
{social_meta}  <link rel="icon" href="/icon.svg">
  <link rel="stylesheet" href="/{css_name}">
  <script defer src="/{guide_js_name}"></script>
</head>
<body>
<header><nav class="wrap"><a class="brand" href="{home}"><img width="40" height="40" src="/icon.svg" alt="">Pad<span>Clair</span></a><div class="tools"><a id="lang" href="{solutions.paths[1-i]}" hreflang="{t('en','fr')}" lang="{t('en','fr')}">{t('EN','FR')}</a></div></nav></header>
<main class="wrap">
<nav class="tabs" aria-label="{t('Navigation','Navigation')}"><a href="{home}">{t('Test complet','All controls')}</a><a href="{path}" aria-current="page">{esc(title)}</a></nav>
<div class="hero"><div><h1>{esc(title)}</h1><p class="intro">{esc(desc)}</p></div><div class="shortcuts"><a class="help connect" href="{home}">{t('Lancer le test gratuit','Start the free test')} ↗</a></div></div>
<section class="method" aria-labelledby="symptoms"><h2 id="symptoms">{t('Quel problème observes-tu ?','What problem are you seeing?')}</h2><div class="more">{cards}</div></section>
</main><footer class="wrap"><a href="{home}">PadClair</a><a href="{home}">{t('Retour au test','Back to the test')}</a></footer>
</body></html>'''
    save(path[1:]+'index.html',body)

save('pad.js',js_source)
save(js_name,js_source)
save('pad.css',css_source)
save(css_name,css_source)
save('qa/index.html',Path('preview.html').read_text())
save('qa.js',Path('preview.js').read_text())
save('robots.txt',f'User-agent: *\nAllow: /\nSitemap: {host}/sitemap.xml\n')
save(index_key+'.txt',index_key)
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+url+'</loc></url>\n' for url in urls)+'</urlset>\n')
# Keep the exact public Google Search Console URL-prefix verification file across builds.
for proof in sorted(Path('verification').glob('google*.html')):
    payload = proof.read_bytes()
    if not re.fullmatch(r'google[a-f0-9]+\.html', proof.name) or payload.strip() != ('google-site-verification: ' + proof.name).encode('ascii'):
        raise ValueError('Invalid Search Console verification file')
    save(proof.name, payload)
with zipfile.ZipFile('release.zip','w') as bundle:
    for f,s in sorted(written.items()):
        z=zipfile.ZipInfo(f,(2026,12,21,0,0,0))
        z.external_attr=0o100644<<16
        bundle.writestr(z,s,compress_type=zipfile.ZIP_DEFLATED)
print(len(written),'files',hashlib.sha256(Path('release.zip').read_bytes()).hexdigest())

