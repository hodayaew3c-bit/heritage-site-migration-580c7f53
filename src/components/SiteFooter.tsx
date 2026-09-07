import footerHtml from "@/generated/footer.html?raw";
import { improveMigratedHtml } from "@/lib/migrated-html";

const topicLinks = `<nav class="rr-footer-topics" aria-label="נושאים מקצועיים">
  <h2>נושאים מקצועיים</h2>
  <ul>
    <li><a href="/category/water-damage-insurance/">ביטוח נזקי מים</a></li>
    <li><a href="/category/fire-damage/">נזקי שריפה</a></li>
    <li><a href="/category/natural-disaster-insurance/">ביטוח נזקי טבע</a></li>
    <li><a href="/category/property-damage-assessment/">הערכת נזקי רכוש ותכולה</a></li>
    <li><a href="/category/construction-defects/">ליקויי בנייה</a></li>
    <li><a href="/category/%D7%9E%D7%99%D7%93%D7%A2-%D7%9E%D7%A7%D7%A6%D7%95%D7%A2%D7%99/">כל המאמרים המקצועיים</a></li>
  </ul>
</nav>`;

const normalizedFooterHtml = improveMigratedHtml(footerHtml, "RR")
  .replace(
    /<a\b[^>]*href=["']\/cdn-cgi\/l\/email-protection[^"']*["'][^>]*>[\s\S]*?<\/a>/gi,
    '<a href="mailto:office@rrshamaut.co.il">office@rrshamaut.co.il</a>',
  ) + topicLinks;

export function SiteFooter() {
  return <div dangerouslySetInnerHTML={{ __html: normalizedFooterHtml }} />;
}
