#!/usr/bin/env python3
"""Builds the HTML pages in site/ from the shared head, top bar and footer below.
Edit the page bodies here, then run:  python3 tools/build.py"""
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"
V = "16"  # bump to refresh cached CSS/JS

def head(title, desc="You are invited to celebrate the 70th birthday of Grace Prasad. Sunday 7 February 2027, 6pm, Papatoetoe, Auckland."):
    full = f"{title} · Grace Prasad 70" if title else "Celebrating the 70th Birthday of Grace Prasad"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#070504">
<meta name="robots" content="noindex">
<title>{full}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="Celebrating the 70th Birthday of Grace Prasad">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://graceprasad.com/images/og-image.jpg">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/sacramento.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v={V}">
<script src="/assets/glitter.js?v={V}" defer></script>
<script src="/assets/ui.js?v={V}" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<canvas id="glitter" aria-hidden="true"></canvas>
"""

ARROW_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
ARROW_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'

def top(back="/event/", label="Menu"):
    return f"""<nav class="top" aria-label="Page"><a href="{back}">{ARROW_L} {label}</a><a class="home-mark" href="/" aria-label="Home">Grace 70</a></nav>"""

FOOT = """<footer>With love from The Prasad Family · <a href="/event/">Menu</a></footer>
</body></html>
"""

def mark(small=False):
    cls = "mark small" if small else "mark"
    return f"""<div class="{cls}"><img class="brush" src="/assets/brush.svg" alt="" aria-hidden="true"><h1><span class="kicker">Celebrating the</span><span class="seventy" aria-hidden="true">70<sup>th</sup></span><span class="sr">70th</span><span class="kicker">Birthday of</span><span class="name">Grace Prasad</span></h1></div>"""

def ic(path):
    return f'<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{path}"/></svg></span>'

I_RSVP = "M4 5h16v14H4zM4 6l8 7 8-7"
I_BOOK = "M4 4h5c2 0 3 1 3 3v14c0-2-1-3-3-3H3V4zm8 3c0-2 1-3 3-3h6v14h-6c-2 0-3 1-3 3"
I_PIN = "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zm0-14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5"
I_CAM = "M3 7h4l2-3h6l2 3h4v13H3zm9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8"
I_STAR = "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"

pages = {}

# ---------------- Landing ----------------
pages["index.html"] = head("") + f"""<main id="main" class="page landing">
{mark()}
<p class="invite">The Prasad Family invite you</p>
<a class="btn enter" href="/event/">Enter {ARROW_R}</a>
<div class="info">
<p class="info-date"><span>Sunday, 7 February 2027</span> <span class="dot">·</span> <span>6pm</span></p>
<p class="info-place">731 Great South Road<br>Papatoetoe, Auckland</p>
</div>
<ol class="countdown" id="countdown" aria-label="Time until the party" hidden>
<li><b data-u="d">0</b><small>Days</small></li><li><b data-u="h">0</b><small>Hours</small></li><li><b data-u="m">0</b><small>Minutes</small></li>
</ol>
</main>
<script>
// 70.graceprasad.com opens straight onto the shared moments wall
if (location.hostname.startsWith('70.')) location.replace('/moments/');
(function(){{
  var party=Date.parse('2027-02-07T18:00:00+13:00'), box=document.getElementById('countdown');
  function tick(){{
    var ms=party-Date.now(); if(ms<=0){{box.hidden=true;return}}
    box.hidden=false;
    var d=Math.floor(ms/864e5), h=Math.floor(ms/36e5)%24, m=Math.floor(ms/6e4)%60;
    box.querySelector('[data-u=d]').textContent=d;
    box.querySelector('[data-u=h]').textContent=h;
    box.querySelector('[data-u=m]').textContent=m;
  }}
  tick(); setInterval(tick,30000);
}})();
</script>
</body></html>
"""

# ---------------- Menu ----------------
CAKE = (SITE / "assets/cake.svg").read_text(encoding="utf-8").replace(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 760">',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 760" role="img" aria-label="A birthday cake with GRACE above a golden 70 on top, on a candlelit table under a chandelier">', 1)

pages["event/index.html"] = head("Menu") + f"""<main id="main" class="page menu">
{top("/", "Home")}
<div class="menu-grid">
<figure class="cake">{CAKE}</figure>
<div class="menu-side">
<header class="menu-head"><p class="spaced">You are invited</p><h1>Celebrating Grace&rsquo;s <span>70th Birthday</span></h1></header>
<div class="when info"><p class="info-date">Sunday, 7 February 2027 <span class="dot">&middot;</span> 6pm</p><p class="info-place">731 Great South Road, Papatoetoe, Auckland</p></div>
<ul class="tiles">
<li class="tile-li" style="display:contents"><a class="tile feature" href="/rsvp/">{ic(I_RSVP)}<span><strong>RSVP</strong><small>Let us know if you can come</small><small class="tally-sm" data-stats hidden></small></span></a></li>
<li style="display:contents"><a class="tile" href="/programme/">{ic(I_BOOK)}<span><strong>Order of Proceedings</strong><small>Thanksgiving, family traditions, dinner &amp; dancing</small></span></a></li>
<li style="display:contents"><a class="tile" href="/details/">{ic(I_PIN)}<span><strong>Event Details</strong><small>Venue, map, dress code &amp; gifts</small></span></a></li>
<li style="display:contents"><a class="tile" href="/share/">{ic(I_CAM)}<span><strong>Share Moments</strong><small>Upload your photos &amp; videos</small></span></a></li>
<li style="display:contents"><a class="tile" href="/moments/">{ic(I_STAR)}<span><strong>Moments Wall</strong><small>See everyone's photos</small></span></a></li>
</ul>
</div>
</div>
</main>
<script src="/assets/stats.js?v={V}" defer></script>
""" + FOOT

# ---------------- Programme ----------------
def row(t_start, t_end, title, text, tag=""):
    tag_html = f'<em class="tag">{tag}</em>' if tag else ""
    hh, mm = t_start.split(":")
    h12 = int(hh) - 12 if int(hh) > 12 else int(hh)
    return f'<li data-start="{t_start}" data-end="{t_end}"><time datetime="2027-02-07T{t_start}">{h12}.{mm}</time><div><b>{title}</b><span>{text}</span>{tag_html}</div></li>'

pages["programme/index.html"] = head("Order of Proceedings") + f"""<main id="main" class="page">
{top()}
<header class="center"><img class="scene" src="/assets/scenes/programme.svg?v={V}" alt="An open book with a golden cross of light and a marigold garland, between candles and balloons" width="600" height="360"><p class="spaced">Order of Proceedings</p>
<h1 class="script gold" style="font-size:clamp(3.4rem,14vw,5rem);margin:.2rem 0;font-weight:400;line-height:1">Seventy Years of Grace</h1>
<p class="lede">An evening of thanksgiving, family and celebration, in the way of our Christian Indonesian and Indian family.</p></header>
<nav class="jump" aria-label="Parts of the evening"><a href="#p1">Welcome</a><a href="#p2">Service</a><a href="#p3">Family</a><a href="#p4">Dinner</a><a href="#p5">Party</a></nav>
<p class="now" id="now" role="status"></p>
<blockquote class="verse">“They will still bear fruit in old age, they will stay fresh and green.”<cite>Psalm 92:14</cite></blockquote>

<section class="card" aria-labelledby="p1">
<div class="part"><span class="num">Part one</span><h2 id="p1" class="gold">Welcome</h2></div>
<ol class="timeline">
{row("17:30","18:00","Guests arrive","Welcome drinks and photos at the glitz &amp; glam photo wall. Please be seated by 5.55pm.")}
{row("18:00","18:10","Grand entrance of Grace &amp; Bob","Please stand as Grace and Bob enter with their children and grandchildren.")}
{row("18:10","18:15","Welcome from the MC","Housekeeping and an introduction to the evening.")}
</ol></section>

<section class="card" aria-labelledby="p2">
<div class="part"><span class="num">Part two</span><h2 id="p2" class="gold">Thanksgiving Service</h2><p>Ibadah Syukur: giving thanks to God for seventy years of His faithfulness</p></div>
<ol class="timeline">
{row("18:15","18:20","Opening hymn","How Great Thou Art. Words will be on the screen.","Indonesian tradition")}
{row("18:20","18:25","Opening prayer","")}
{row("18:25","18:30","Bible reading","Psalm 92:12–15")}
{row("18:30","18:45","Message &amp; prayer of blessing","A short word from the pastor, then the family gathers around Grace to pray a blessing over her next years.")}
{row("18:45","18:50","Hymn","Great Is Thy Faithfulness")}
</ol></section>

<section class="card" aria-labelledby="p3">
<div class="part"><span class="num">Part three</span><h2 id="p3" class="gold">Family Traditions</h2><p>Where Indonesia and India meet</p></div>
<ol class="timeline">
{row("18:50","19:00","Words from the Prasad Family","A welcome and thank-you from Grace and Bob's family.")}
{row("19:00","19:05","Garlanding of Grace &amp; Bob","Children and grandchildren honour Grace and Bob with flower garlands.","Indian tradition")}
{row("19:05","19:15","Cutting of the tumpeng","Grace cuts the top of the golden rice cone and offers the first portion to Bob, then to the family, as a sign of thanks and respect.","Indonesian tradition")}
{row("19:15","19:20","Grace before the meal","")}
</ol></section>

<section class="card" aria-labelledby="p4">
<div class="part"><span class="num">Part four</span><h2 id="p4" class="gold">Dinner &amp; Tributes</h2></div>
<ol class="timeline">
{row("19:20","20:10","Dinner","A feast of Indonesian and Indian dishes.")}
{row("20:10","20:20","Seventy Years of Grace","A photo slideshow of Grace's life, from Indonesia to New Zealand.")}
{row("20:20","20:40","Tributes","Messages from family and friends. Please speak to the MC if you would like to share a few words.")}
{row("20:40","20:50","Birthday cake","We sing Happy Birthday, Panjang Umurnya and Baar Baar Din Yeh Aaye.")}
{row("20:50","21:00","Thank you from Grace","")}
</ol></section>

<section class="card" aria-labelledby="p5">
<div class="part"><span class="num">Part five</span><h2 id="p5" class="gold">Celebrate!</h2></div>
<ol class="timeline">
{row("21:00","21:45","Dancing","Poco-poco, Bollywood and your favourites. Glitz &amp; glam encouraged!")}
{row("21:45","22:00","Closing prayer &amp; farewell","A closing prayer of blessing, then goodbyes.")}
</ol></section>

<section class="card" aria-labelledby="songs">
<h2 id="songs">Sing along</h2>
<div class="lyrics">
<div><h3>Happy Birthday</h3><p>Happy birthday to you,<br>happy birthday to you,<br>happy birthday, dear Grace,<br>happy birthday to you!</p></div>
<div><h3>Panjang Umurnya <span class="hint">(Indonesian)</span></h3><p>Panjang umurnya, panjang umurnya,<br>panjang umurnya serta mulia,<br>serta mulia, serta mulia!</p><p class="hint">“Long may she live, long may she live, long may she live, and be honoured.”</p></div>
</div>
</section>
<p class="note">Times are a guide and may move a little on the night.</p>
</main>
<script>
// On the night, highlight what is happening now (New Zealand time).
(function(){{
  var rows=[].slice.call(document.querySelectorAll('.timeline li')), box=document.getElementById('now');
  function at(t){{return Date.parse('2027-02-07T'+t+':00+13:00')}}
  function live(){{
    var now=Date.now(), first=at(rows[0].dataset.start), last=at(rows[rows.length-1].dataset.end), active=null;
    rows.forEach(function(r){{
      var on=now>=at(r.dataset.start)&&now<at(r.dataset.end);
      r.classList.toggle('active',on); r.classList.toggle('past',now>=at(r.dataset.end)&&now<last+36e5);
      if(on){{active=r;r.setAttribute('aria-current','time')}} else r.removeAttribute('aria-current');
    }});
    if(active){{box.textContent='Now: '+active.querySelector('b').textContent;box.classList.add('on')}} else box.classList.remove('on');
  }}
  live(); setInterval(live,30000);
}})();
</script>
""" + FOOT

# ---------------- Details ----------------
pages["details/index.html"] = head("Event Details") + f"""<main id="main" class="page">
{top()}
<header class="center"><img class="scene" src="/assets/scenes/details.svg?v={V}" alt="A golden map pin over a lit road, with roses, candles and balloons" width="600" height="360"><p class="spaced">Event details</p><h1 class="script gold" style="font-size:clamp(3.4rem,14vw,5rem);margin:.2rem 0;font-weight:400;line-height:1">Join us</h1></header>
<section class="card">
<dl class="facts">
<div><dt>When</dt><dd>Sunday, 7 February 2027<br>6pm (please arrive from 5.30pm)</dd></div>
<div><dt>Where</dt><dd>731 Great South Road<br>Papatoetoe, Auckland</dd></div>
<div><dt>Hosted by</dt><dd>The Prasad Family</dd></div>
<div><dt>Dress code</dt><dd>Glitz &amp; glam. Come dressed to impress!</dd></div>
</dl>
<iframe class="map" title="Map: 731 Great South Road, Papatoetoe, Auckland" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=731+Great+South+Road,+Papatoetoe,+Auckland&amp;output=embed"></iframe>
<div class="cal"><a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&amp;destination=731+Great+South+Road,+Papatoetoe,+Auckland" target="_blank" rel="noopener">Get directions</a><a class="btn" href="/grace70.ics" download>Add to calendar</a><a class="btn ghost" href="https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=Grace%20Prasad%E2%80%99s%2070th%20Birthday&amp;dates=20270207T050000Z/20270207T090000Z&amp;location=731%20Great%20South%20Road%2C%20Papatoetoe%2C%20Auckland&amp;details=Glitz%20%26%20glam.%20Please%20arrive%20from%205.30pm.%20https%3A%2F%2Fgraceprasad.com" target="_blank" rel="noopener">Google Calendar</a></div>
</section>
<section class="card">
<h2>Gifts</h2>
<p>Your presence is a gift. If you wish to give more, a monetary contribution would be greatly appreciated.</p>
</section>
<section class="card center">
<h2>Your invitation</h2>
<img class="invite-img" src="/images/invitation.jpg" width="864" height="1200" alt="Invitation: Grace Prasad is turning seventy. The Prasad Family invite you to celebrate with us. Sunday, February 7th at 6pm, 731 Great South Road, Papatoetoe, Auckland. Come dressed to impress with glitz and glam." loading="lazy">
<p style="margin-top:1.4rem"><a class="btn" href="/rsvp/">RSVP now</a></p>
</section>
</main>
""" + FOOT

# ---------------- RSVP ----------------
pages["rsvp/index.html"] = head("RSVP") + f"""<main id="main" class="page">
{top()}
<header class="center"><img class="scene" src="/assets/scenes/rsvp.svg?v={V}" alt="A rose envelope with a gold heart seal and an invitation card, between candles and balloons" width="600" height="360"><p class="spaced">Kindly reply</p><h1 class="gold-sans">RSVP</h1>
<p class="lede">Please let us know if you can join us, so we can plan seating and food for everyone.</p>
<p class="tally" data-stats hidden aria-live="polite"></p></header>
<section class="card" id="rsvp-card">
<form id="rsvp" novalidate>
<div class="field"><label for="name">Your full name</label><input id="name" name="name" type="text" autocomplete="name" required maxlength="120"></div>
<div class="row2">
<div class="field"><label for="phone">Mobile</label><input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="40"></div>
<div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" maxlength="160"></div>
</div>
<p class="hint" style="margin-top:-.6rem">A mobile number or email, so we can reach you if anything changes.</p>
<fieldset><legend>Will you be there?</legend>
<div class="choices">
<label class="choice"><input type="radio" name="attending" value="yes" required><span>Joyfully accept<small>I'll be there</small></span></label>
<label class="choice"><input type="radio" name="attending" value="no"><span>Regretfully decline<small>Sending my love</small></span></label>
</div></fieldset>
<div class="when-yes" id="yes-part">
<fieldset><legend>How many of your family will attend? <span class="hint">(including you)</span></legend>
<div class="count">{''.join(f'<label class="choice"><input type="radio" name="count" value="{i}"{" checked" if i==1 else ""}><span>{i}</span></label>' for i in range(1,8))}</div>
</fieldset>
<div class="field" style="margin-top:1rem"><label for="guests">Names of everyone coming</label><textarea id="guests" name="guests" maxlength="600" placeholder="e.g. John Smith, Mary Smith, Ella (8)"></textarea></div>
<fieldset style="margin-top:1rem"><legend>Dietary needs</legend>
<div class="choices">
<label class="choice"><input type="checkbox" name="diet" value="Vegetarian"><span>Vegetarian</span></label>
<label class="choice"><input type="checkbox" name="diet" value="Halal"><span>Halal</span></label>
<label class="choice"><input type="checkbox" name="diet" value="No beef"><span>No beef</span></label>
<label class="choice"><input type="checkbox" name="diet" value="No pork"><span>No pork</span></label>
</div>
<input type="text" name="allergies" aria-label="Allergies or other needs" placeholder="Allergies or other needs" maxlength="300">
</fieldset>
</div>
<div class="field"><label for="message">A message for Grace <span class="hint">(optional)</span></label><textarea id="message" name="message" maxlength="1500" placeholder="Your birthday wishes…"></textarea></div>
<label class="hp" aria-hidden="true">Leave empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
<p class="status" id="status" role="status" aria-live="polite"></p>
<p class="center"><button class="btn" type="submit" id="send">Send RSVP</button></p>
</form>
</section>
<section class="card thanks" id="thanks" hidden tabindex="-1">
<h2 class="gold">Thank you!</h2>
<p id="thanks-text"></p>
<div class="cal"><a class="btn" href="/grace70.ics" download>Add to calendar</a><a class="btn ghost" href="https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=Grace%20Prasad%E2%80%99s%2070th%20Birthday&amp;dates=20270207T050000Z/20270207T090000Z&amp;location=731%20Great%20South%20Road%2C%20Papatoetoe%2C%20Auckland&amp;details=Glitz%20%26%20glam.%20Please%20arrive%20from%205.30pm.%20https%3A%2F%2Fgraceprasad.com" target="_blank" rel="noopener">Google Calendar</a></div>
<p class="next-links"><a href="/programme/">Order of Proceedings</a> · <a href="/details/">Event details</a> · <a href="/event/">Menu</a></p>
</section>
</main>
<script src="/assets/rsvp.js?v={V}" defer></script>
<script src="/assets/stats.js?v={V}" defer></script>
""" + FOOT

# ---------------- Share moments ----------------
pages["share/index.html"] = head("Share Moments") + f"""<main id="main" class="page">
{top()}
<header class="center"><img class="scene" src="/assets/scenes/share.svg?v={V}" alt="A rose and gold camera with a flash of light, between candles and balloons" width="600" height="360"><p class="spaced">Share moments</p><h1 class="script gold" style="font-size:clamp(3.4rem,14vw,5rem);margin:.2rem 0;font-weight:400;line-height:1">Capture the Glitz</h1>
<p class="lede">Upload your photos and videos from the night. They will appear on the Moments Wall for everyone to enjoy.</p></header>
<section class="card">
<div class="field"><label for="guest">Your name <span class="hint">(shown with your photos)</span></label><input id="guest" type="text" autocomplete="name" maxlength="80"></div>
<label class="upload" id="drop" style="margin-top:1.2rem">
<span class="btn" style="width:100%"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V3M6 9l6-6 6 6M3 15v5h18v-5"/></svg><span id="pick-label">Add photos &amp; videos</span></span>
<input type="file" id="files" multiple accept="image/*,video/*" class="hp">
</label>
<p class="hint center" style="margin-top:.8rem">Up to 10 files at a time · max 30 MB each. On a computer you can drag files here.</p>
<p class="status" id="status" role="status" aria-live="polite"></p>
<progress id="meter" value="0" max="100" hidden style="width:100%;accent-color:#e3bf72"></progress>
<ul id="queue" class="queue"></ul>
<p class="center"><button type="button" class="btn ghost" id="retry" hidden>Try again</button></p>
<p class="hint center">Please share only photos and videos you are happy for other guests to see.</p>
</section>
<p class="center"><a class="btn ghost" href="/moments/">See the Moments Wall</a></p>
</main>
<script src="/assets/share.js?v={V}" defer></script>
""" + FOOT

# ---------------- Moments wall (also 70.graceprasad.com) ----------------
pages["moments/index.html"] = head("Moments Wall", "Photos and videos from Grace Prasad's 70th birthday celebration.") + f"""<main id="main" class="page wide">
{top()}
<header class="center"><img class="scene" src="/assets/scenes/moments.svg?v={V}" alt="Fairy lights with three hanging photos, roses and candles" width="600" height="360"><p class="spaced">70.graceprasad.com</p><h1 class="script gold" style="font-size:clamp(3.4rem,14vw,5.4rem);margin:.2rem 0;font-weight:400;line-height:1">Moments</h1>
<p class="lede">Photos and videos shared by family and friends.</p>
<p><a class="btn" href="/share/">Add yours</a> <button class="btn ghost" type="button" id="show">Slideshow</button></p></header>
<p class="status" id="status" role="status" aria-live="polite">Loading moments…</p>
<ul class="wall" id="wall"></ul>
</main>
<dialog id="viewer" aria-label="Photo viewer"><button class="close" type="button" aria-label="Close">×</button><button class="prev" type="button" aria-label="Previous">‹</button><figure id="stage"></figure><button class="next" type="button" aria-label="Next">›</button></dialog>
<script src="/assets/moments.js?v={V}" defer></script>
""" + FOOT

# ---------------- 404 ----------------
pages["404.html"] = head("Not found") + f"""<main id="main" class="page landing">
{mark(small=True)}
<p class="caps">This page isn't here</p>
<a class="btn" href="/event/">Go to the menu</a>
</main>
</body></html>
"""

for name, html in pages.items():
    p = SITE / name
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(html)
    print("wrote", p.relative_to(SITE.parent))
