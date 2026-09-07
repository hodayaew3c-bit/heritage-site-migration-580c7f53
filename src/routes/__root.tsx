import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import fontFaceCss from "../generated/fonts-face.css?raw";

import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AccessibilityWidget } from "@/components/AccessibilityWidget";
import { CookieBanner } from "@/components/CookieBanner";
import { SocialRatingFloat } from "@/components/SocialRatingFloat";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { enhanceElementor } from "@/lib/elementor-enhance";
import { hydrateFixDigital } from "@/lib/fixdigital";
import { rememberPasswordRecovery } from "@/lib/password-recovery-flag";

declare global {
  interface Window {
    __rrPasswordRecoveryListenerAttached?: boolean;
  }
}

if (typeof window !== "undefined" && !window.__rrPasswordRecoveryListenerAttached) {
  window.__rrPasswordRecoveryListenerAttached = true;
  // The Supabase auth client is ~300KB and is not needed for first paint, so it
  // is imported lazily to keep it out of the entry chunk. The client still
  // processes the recovery hash when it is finally created.
  const attachRecoveryListener = () => {
    import("@/integrations/supabase/client")
      .then(({ supabase }) => {
        supabase.auth.onAuthStateChange((event) => {
          if (event === "PASSWORD_RECOVERY") rememberPasswordRecovery();
        });
      })
      .catch(() => {});
  };
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void) => void })
    .requestIdleCallback;
  if (typeof ric === "function") ric(attachRecoveryListener);
  else window.setTimeout(attachRecoveryListener, 1500);
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "רפאל שמאות רכוש | RR - ניהול תביעות ביטוח, הערכת נזקים" },
      {
        name: "description",
        content:
          "רפאל שמאות רכוש - שמאי רכוש פרטי לניהול תביעות ביטוח, הערכת נזקים, ייעוץ וליווי מול חברות הביטוח.",
      },
      { property: "og:title", content: "רפאל שמאות רכוש | RR - ניהול תביעות ביטוח, הערכת נזקים" },
      {
        property: "og:description",
        content:
          "רפאל שמאות רכוש - שמאי רכוש פרטי לניהול תביעות ביטוח, הערכת נזקים, ייעוץ וליווי מול חברות הביטוח.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "רפאל שמאות רכוש | RR - ניהול תביעות ביטוח, הערכת נזקים" },
      {
        name: "twitter:description",
        content:
          "רפאל שמאות רכוש - שמאי רכוש פרטי לניהול תביעות ביטוח, הערכת נזקים, ייעוץ וליווי מול חברות הביטוח.",
      },
      { property: "og:image", content: "https://www.rrshamaut.co.il/og-cover.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:image", content: "https://www.rrshamaut.co.il/og-cover.png" },
    ],
    links: [
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
      {
        rel: "icon",
        type: "image/png",
        sizes: "192x192",
        href: "/wp-content/uploads/2024/04/Vector-2.png",
      },
      { rel: "apple-touch-icon", href: "/wp-content/uploads/2024/04/Vector-2.png" },
      { rel: "stylesheet", href: appCss },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "/fonts/assistant-hebrew.woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "/fonts/assistant-latin.woff2",
        crossOrigin: "anonymous",
      },
      // GTM is the earliest third-party request (loaded async in the head), so it
      // needs the connection warmed before the others.
      { rel: "preconnect", href: "https://www.googletagmanager.com" },
      { rel: "dns-prefetch", href: "https://www.googletagmanager.com" },
      { rel: "preconnect", href: "https://lpc.fixdigital.co.il", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://cdn.trustindex.io", crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: "https://lpc.fixdigital.co.il" },
      { rel: "dns-prefetch", href: "https://cdn.trustindex.io" },
      { rel: "dns-prefetch", href: "https://api.fixdigital.co.il" },
    ],
    // JSON-LD is supplied by the route-specific SEO record. Keeping a second
    // global ProfessionalService here created two conflicting business
    // entities on every page (including different priceRange/address/rating).
    scripts: [],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // Per-page CSS split: the home page ships only the rules it actually renders
  // (public/assets/home-critical.css, built by scripts/home-critical.mjs) as the
  // blocking stylesheet, and pulls the full Elementor bundle asynchronously for
  // later client-side navigations. Every other route keeps the full bundle
  // blocking — swapping it in after paint is what caused CLS ≈ 1.0 before.
  const shellPathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = shellPathname === "/" || shellPathname === "";
  const deferHeavyCss =
    "(function(){var h='/assets/elementor-site.css';" +
    "function add(){if(document.querySelector('link[data-heavy-css]'))return;" +
    "var l=document.createElement('link');l.rel='stylesheet';l.href=h;" +
    "l.setAttribute('data-heavy-css','1');document.head.appendChild(l);}" +
    "if(document.readyState==='complete'){('requestIdleCallback'in window)?requestIdleCallback(add,{timeout:2000}):setTimeout(add,200);}" +
    "else{window.addEventListener('load',function(){('requestIdleCallback'in window)?requestIdleCallback(add,{timeout:2000}):setTimeout(add,200);});}})();";
  // FixDigital writes first-party tracking cookies (referrer, query params) and
  // then loads its call-tracking script. Both are gated on the same consent flag
  // the analytics path already respects: previously the cookie IIFE ran in <head>
  // on every visit, before the cookie banner had even mounted. The params object
  // itself sets nothing, so it stays outside the gate; boot() preserves the
  // required params -> cookie IIFE -> integrate.js order, and CookieBanner calls
  // window.__fixdigitalBoot() the moment the visitor accepts.
  const fixdigitalHead =
    "var fixdigital_params = { defaultphone:'', phoneSelector:'.fix_smartphone, .fix_smartphone1 , .fix_smartphone2', phoneSelectorHref:'.fix_smartphone_href, .fix_smartphone_href1 , .fix_smartphone_href2', api_type: 8, api_clientkey: '25634', api_projectid: '14114', api_projecttypeid: '4', sync:true, forms:[], cookie_expired:43200 };\n" +
    "function __fixdigitalCookies(){" +
    '!function(e){if(e.fixdigital=e.fixdigital||{},!e.fixdigital.cookie){e.fixdigital.cookie=e.fixdigital.cookie||{};var i,r=e.fixdigital.cookie;r.cookie_query="fixdigital.queryparams",r.cookie_hash="fixdigital.hashparams",r.cookie_referer="fixdigital.referer",r.cookie_original_referer="fixdigital.origin_referer",r.cookie_expired=10,r.cookie_original_expired=e.fixdigital_params.cookie_expired,r.crossdomain=(i=function(e){var i=e.split(".");"www"!==i[0]&&"m"!==i[0]&&"mobile"!==i[0]||i.shift();return i.join(".")}(location.hostname),"."+location.hostname.substring(location.hostname.indexOf(i))),r.getCookie=function(e){var i=document.cookie.match(new RegExp("(?:^|; )"+e.replace(/([\\.$?*|{}\\(\\)\\[\\]\\\\\\/\\+^])/g,"\\\\$1")+"=([^;]*)"));return i?decodeURIComponent(i[1]):void 0},r.deleteCookie=function(e){for(var i=r.crossdomain.split(".");i&&0<i.length;){var o=i.join(".");r.setCookie(e,"",{expires:-1,domain:o,path:"/"}),i.shift()}},r.setCookie=function(e,i,o){var r=(o=o||{}).expires;if("number"==typeof r&&r){var a=new Date;a.setTime(a.getTime()+1e3*r),r=o.expires=a}r&&r.toUTCString&&(o.expires=r.toUTCString());var t=e+"="+(i=encodeURIComponent(i));for(var n in o){t+="; "+n;var c=o[n];!0!==c&&(t+="="+c)}document.cookie=t},void 0===r.getCookie(r.cookie_referer)&&(r.setCookie(r.cookie_query,location.search,{expires:r.cookie_expired,domain:r.crossdomain}),r.setCookie(r.cookie_hash,location.hash,{expires:r.cookie_expired,domain:r.crossdomain}),r.setCookie(r.cookie_referer,document.referrer,{expires:r.cookie_expired,domain:r.crossdomain}))}}(window);' +
    "}\n" +
    "window.__fixdigitalBoot=function(){" +
    "if(window.__fixdigitalBooted)return;window.__fixdigitalBooted=1;" +
    "__fixdigitalCookies();" +
    "var s=document.createElement('script');s.defer=true;" +
    "s.src='https://lpc.fixdigital.co.il/external_files/scripts/clp/fixdigital_integrate.js';" +
    "document.head.appendChild(s);};" +
    "try{if(localStorage.getItem('sgcc-accepted')==='1')window.__fixdigitalBoot();}catch(e){}";
  const analyticsHead =
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;" +
    "gtag('consent','default',{analytics_storage:localStorage.getItem('sgcc-accepted')==='1'?'granted':'denied',wait_for_update:500});" +
    "gtag('js',new Date());gtag('config','G-LEW836W718',{send_page_view:false,anonymize_ip:true});";
  return (
    <html lang="he-IL" dir="rtl">
      <head>
        <HeadContent />
        {isHome ? (
          <>
            <link rel="stylesheet" href="/assets/home-critical.css" />
            <script dangerouslySetInnerHTML={{ __html: deferHeavyCss }} />
          </>
        ) : (
          <link rel="stylesheet" href="/assets/elementor-site.css" data-heavy-css="1" />
        )}
        {/* Self-hosted fonts: inline @font-face (same-origin woff2 under
            /fonts/) replaces the blocking fonts.googleapis.com stylesheet,
            removing a third-party RTT from the critical path. */}
        <style dangerouslySetInnerHTML={{ __html: fontFaceCss }} />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-LEW836W718" />
        <script dangerouslySetInnerHTML={{ __html: analyticsHead }} />
        {/* FixDigital: params are declared here, but the cookie IIFE and
            integrate.js only run via window.__fixdigitalBoot() once consent
            exists. The required params → cookie IIFE → integrate.js order is
            preserved inside boot(). */}
        <script dangerouslySetInnerHTML={{ __html: fixdigitalHead }} />
      </head>
      <body className="rtl home wp-singular page-template page-template-elementor_header_footer page page-id-57 wp-custom-logo wp-embed-responsive wp-theme-hello-elementor eio-default manage-default ally-default esm-default hello-elementor-default elementor-default elementor-template-full-width elementor-kit-7 elementor-page elementor-page-57">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  useEffect(() => {
    if (isAdmin) return;
    const run = () => {
      enhanceElementor(document);
      hydrateFixDigital();
    };
    run();
    // One deferred pass picks up markup injected by route components after
    // hydration. Both enhanceElementor and hydrateFixDigital are idempotent.
    const raf = window.requestAnimationFrame(run);
    return () => window.cancelAnimationFrame(raf);
  }, [isAdmin, pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      {!isAdmin && <SiteHeader />}
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      {!isAdmin && <SiteFooter />}
      {!isAdmin && <AccessibilityWidget />}
      {!isAdmin && <CookieBanner />}
      {!isAdmin && <SocialRatingFloat />}
      {!isAdmin && <GoogleAnalytics />}
    </QueryClientProvider>
  );
}
