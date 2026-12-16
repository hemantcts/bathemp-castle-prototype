"""Writes every template page (be-*.html, ck-*.html) with the same head, the template list
and index.html. The approved V2 pages (bathemp-v2, be-experience-v2, castle-v2) are edited by hand, not generated.
Run after changing the template list: python -I tools/build.py"""
import pathlib, re, html
R = pathlib.Path(__file__).resolve().parent.parent

SITES = {
    'be': dict(site='bathemp', name='Bath Emporium', fav='<link rel="icon" href="img/be-favicon-32.png" sizes="32x32"><link rel="icon" href="img/be-favicon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="img/be-favicon-180.png">'),
    'ck': dict(site='castle', name='Castle Kitchens', fav='<link rel="icon" href="img/ck-favicon.svg" type="image/svg+xml"><link rel="icon" href="img/ck-favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="img/ck-favicon-180.png">'),
}
# file, page renderer, sample live address, template name, live addresses it covers (count on the live site)
PAGES = {
    'be': [
        ('bathemp-v2.html', None, '/', 'Home', '/', '1'),
        ('be-shop.html', 'shop', '/bathroom-products-categories/', 'Shop / department', '/shop/, /bathroom-products-categories/, /kitchen-products-categories/', '3'),
        ('be-category.html', 'category', '/product-category/bathtubs/freestanding-bathtubs/', 'Product category', '/product-category/…/', '159'),
        ('be-product.html', 'product', '/product/riobel-zotq54c-shower-kit/', 'Product', '/product/…/', '2,417'),
        ('be-brands.html', 'brands', '/our-brands/', 'All brands', '/our-brands/', '1'),
        ('be-brand.html', 'brand', '/brands/riobel/', 'Brand', '/brands/…/', '60'),
        ('be-search.html', 'search', '/?s=', 'Search results', '/?s=…', '—'),
        ('be-blog.html', 'blog', '/blog/', 'Blog', '/blog/', '1'),
        ('be-post.html', 'post', '', 'Article', '/{article}/', '101'),
        ('be-city.html', 'city', '/blanco-kitchen-sinks-for-ajax/', 'Local SEO article (city page)', '/{brand-product}-for-{city}/', '2,286'),
        ('be-projects.html', 'projects', '/bathrooms/', 'Portfolio', '/portfolio/, /bathrooms/, /kitchens-portfolio/, /closets-portfolio/ …', '9'),
        ('be-service.html', 'service', '/installation-services/', 'Service page', '/design-services/, /installation-services/, /kitchen-cabinets/ …', '5'),
        ('be-quote.html', 'quote', '/getaquote/', 'Get a quote', '/getaquote/', '1'),
        ('be-about.html', 'about', '/aboutus/', 'About', '/aboutus/', '1'),
        ('be-contact.html', 'contact', '/contact/', 'Contact', '/contact/', '1'),
        ('be-showroom.html', 'showroom', '/showroom/', 'Showroom', '/showroom/ (new page: map, directions, appointments)', 'new'),
        ('be-experience-v2.html', None, '/experience-centre/', 'Experience Centre', '/experience-centre/ (new page)', 'new'),
        ('be-cart.html', 'cart', '/cart/', 'Cart', '/cart/ (exists, unused today)', 'new'),
        ('be-checkout.html', 'checkout', '/checkout/', 'Checkout', '/checkout/ (exists, unused today)', 'new'),
        ('be-order.html', 'order', '/checkout/order-received/175450/', 'Order confirmed', '/checkout/order-received/…/', 'new'),
        ('be-account.html', 'account', '/my-account/', 'My account', '/my-account/', 'new'),
        ('be-wishlist.html', 'wishlist', '/wishlist/', 'Wishlist', '/wishlist/', '1'),
        ('be-policy.html', 'policy', '/shipping/', 'Policy pages', '/shipping/ (existing), /returns/, /privacy-policy/, /payment-methods/ (new, from Bliss)', '1 + 3 new'),
        ('be-404.html', '404', '/404/', 'Page not found', '(any missing address)', '—'),
    ],
    'ck': [
        ('castle-v2.html', None, '/', 'Home', '/', '1'),
        ('ck-appliances.html', 'appliances', '/appliances/', 'Appliances landing', '/appliances/', '1'),
        ('ck-category.html', 'category', '/product-category/appliances/refrigerators/', 'Product category', '/product-category/…/', '49'),
        ('ck-product.html', 'product', '/product/thermador-prd606wcsg/', 'Product', '/product/…/', '858'),
        ('ck-brands.html', 'brands', '/our-brands/', 'All brands', '/our-brands/', '1'),
        ('ck-brand.html', 'brand', '/brand/thermador/', 'Brand', '/brand/…/', '49'),
        ('ck-promotion.html', 'promotion', '/thermador-promotion/', 'Brand promotion', '/thermador-promotion/, /miele-appliances/, /special-offers-promotions/ …', '19'),
        ('ck-outdoor.html', 'outdoor', '/outdoor-kitchens-toronto/', 'Outdoor kitchens landing', '/outdoor-kitchens-toronto/, /backyard-kitchens/, /lynx-grills-toronto-canada/ …', '8'),
        ('ck-service.html', 'service', '/kitchen-remodeling-toronto/', 'Kitchen service page', '/kitchen-remodeling-toronto/, /white-kitchen-cabinets/, /kitchen-countertops/ …', '6'),
        ('ck-materials.html', 'materials', '/door-styles/', 'Door styles / countertops / accessories', '/door-styles/, /maple/, /oak/, /mdf/ …, /kitchen-countertops/, /quartz/, /granite/, /marble/, /edge-profiles/, /kitchen-accessories-and-organizers/ …', '19'),
        ('ck-gallery.html', 'gallery', '/modern-kitchens/', 'Portfolio gallery', '/modern-kitchens/, /transitional-kitchens/, /kitchen-islands/ …', '7'),
        ('ck-projects.html', 'projects', '/projects/', 'Projects', '/projects/, /kitchen-bathroom-project-videos/', '2'),
        ('ck-project.html', 'project', '/projects/mcvean-manor-project/', 'Single project', '/projects/{project}/ (new)', 'new'),
        ('ck-about.html', 'about', '/our-factory/', 'Company / trade page', '/our-factory/, /our-process/, /our-standards/, /custom-kitchens-for-architects-and-designers/ …', '7'),
        ('ck-testimonials.html', 'testimonials', '/testimonials/', 'Testimonials', '/testimonials/', '1'),
        ('ck-blog.html', 'blog', '/blog/', 'Blog', '/blog/', '1'),
        ('ck-post.html', 'post', '', 'Article', '/{article}/', '31'),
        ('ck-contact.html', 'contact', '/contact/', 'Contact', '/contact/', '1'),
        ('ck-showroom.html', 'showroom', '/kitchen-showroom-toronto/', 'Showroom', '/kitchen-showroom-toronto/ (existing page kept)', '1'),
        ('ck-experience.html', 'experience', '/experience-centre/', 'Experience Centre', '/experience-centre/ (new page)', 'new'),
        ('ck-search.html', 'search', '/?s=', 'Search results', '/?s=…', '—'),
        ('ck-cart.html', 'cart', '/cart/', 'Cart', '/cart/ (new)', 'new'),
        ('ck-checkout.html', 'checkout', '/checkout/', 'Checkout', '/checkout/ (new)', 'new'),
        ('ck-order.html', 'order', '/checkout/order-received/175450/', 'Order confirmed', '/checkout/order-received/…/', 'new'),
        ('ck-account.html', 'account', '/my-account/', 'My account', '/my-account/', '1'),
        ('ck-wishlist.html', 'wishlist', '/wishlist/', 'Wishlist', '/wishlist/ (new)', 'new'),
        ('ck-policy.html', 'policy', '/shipping-info/', 'Policy pages', '/shipping-info/, /returns/, /privacy-policy/, /payment-methods/ (new, from Bliss, Ontario + CAD)', 'new'),
        ('ck-404.html', '404', '/404/', 'Page not found', '(any missing address)', '—'),
    ],
}
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500&family=Cormorant+Garamond:wght@500;600&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">'
CSS = '<link rel="stylesheet" href="assets/group.css"><link rel="stylesheet" href="assets/pages.css"><link rel="stylesheet" href="assets/kohler.css"><link rel="stylesheet" href="assets/theme.css">'
def scripts(site): return f'<script src="assets/site-{site}.js"></script><script src="assets/content-{site}.js"></script><script src="assets/templates.js"></script><script src="assets/group.js"></script><script src="assets/pages.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script><script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script><script src="assets/motion.js" defer></script>'

import json as _j
for _pre, _site in (('be','bathemp'),('ck','castle')):
    _t=(R/f'assets/content-{_site}.js').read_text(encoding='utf-8'); _d=_j.JSONDecoder().raw_decode(_t[_t.index('{'):])[0]
    PAGES[_pre]=[(a,b,(_d['posts'][0]['live'] if b=='post' else c),*rest) for a,b,c,*rest in PAGES[_pre]]
for pre, pages in PAGES.items():
    s = SITES[pre]
    for f, page, live, name, *_ in pages:
        if not page: continue
        (R / f).write_text(f'''<!doctype html>
<html lang="en-CA"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(name)} — {s["name"]} (prototype)</title>
<meta name="robots" content="noindex,nofollow">
{FONTS}
{s["fav"]}
{CSS}
</head><body data-page="{page}" data-live="{live}">
<div id="hdr"></div>
<main id="main"></main>
<div id="ftr"></div>
{scripts(s["site"])}
</body></html>
''', encoding='utf-8')

# template list for the "Prototype pages" switcher (bottom-left on every page)
import json as _json
(R / 'assets' / 'templates.js').write_text('/* generated by tools/build.py */\nwindow.TEMPLATES = ' + _json.dumps({pre: [[f, n, l] for f, _, l, n, *_ in pages] for pre, pages in PAGES.items()}, ensure_ascii=False) + ';\n', encoding='utf-8')

# index: template list + SEO address map
rows = lambda pre: ''.join(f'<tr><td><a href="{f}">{html.escape(n)}</a></td><td><code>{html.escape(c)}</code></td><td class="r">{k}</td></tr>' for f, _, _, n, c, k in PAGES[pre])
(R / 'index.html').write_text('''<!doctype html>
<html lang="en-CA"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow">
<title>Bath Emporium</title><meta http-equiv="refresh" content="0; url=bathemp-v2.html"><link rel="canonical" href="bathemp-v2.html"></head>
<body><script>location.replace('bathemp-v2.html')</script><a href="bathemp-v2.html">Bath Emporium</a> · <a href="castle-v2.html">Castle Kitchens</a></body></html>
''', encoding='utf-8')  # no overview page: the client gets the two homepage links
print('ok', sum(1 for pages in PAGES.values() for p in pages if p[1]), 'templates')
