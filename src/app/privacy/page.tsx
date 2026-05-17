import { getLocale } from "@/i18n/server";
import { getDict, type Locale, isRTL } from "@/i18n/dictionaries";

export const dynamic = "force-static";

const HTML_AR = `
<div>
  <p><strong>أوزون</strong> يحرص على حماية خصوصية المستخدمين والمحافظة على بياناتهم الشخصية. توضح هذه السياسة كيفية جمع المعلومات واستخدامها.</p>

  <h3>المعلومات التي نقوم بجمعها:</h3>
  <ul>
    <li>الاسم ورقم الهاتف والبريد الإلكتروني عند إنشاء الحساب.</li>
    <li>عنوان الشحن لإتمام عمليات التوصيل.</li>
    <li>تفاصيل الطلبات وسجل الشراء.</li>
  </ul>

  <h3>كيف نستخدم بياناتك:</h3>
  <ul>
    <li>تنفيذ الطلبات وتوصيلها بشكل صحيح.</li>
    <li>إعلامك بحالة الطلب وأي عروض أو خصومات قد تهمّك.</li>
    <li>تحسين تجربة المستخدم داخل التطبيق والموقع.</li>
  </ul>

  <h3>مشاركة البيانات:</h3>
  <ul>
    <li>لا يتم بيع بياناتك لأي طرف ثالث.</li>
    <li>قد تُشارك مع شركات التوصيل لأغراض الشحن فقط.</li>
  </ul>

  <h3>أمن البيانات:</h3>
  <ul>
    <li>نستخدم وسائل حماية تقنية مناسبة للحفاظ على بياناتك.</li>
    <li>الوصول إلى المعلومات يقتصر على الموظفين المخوّلين فقط.</li>
  </ul>

  <h3>حقوقك:</h3>
  <ul>
    <li>يمكنك تعديل بياناتك الشخصية في أي وقت من خلال الملف الشخصي.</li>
    <li>يمكنك طلب حذف حسابك بالتواصل مع خدمة العملاء.</li>
  </ul>

  <p>باستخدامك لخدمات أوزون فإنك توافق على هذه السياسة.</p>
</div>
`;

const HTML_EN = `
<div>
  <p><strong>Ozon</strong> is committed to protecting user privacy and safeguarding personal data. This policy explains how we collect and use information.</p>

  <h3>Information We Collect:</h3>
  <ul>
    <li>Name, phone, and email when creating an account.</li>
    <li>Shipping address to complete delivery.</li>
    <li>Order details and purchase history.</li>
  </ul>

  <h3>How We Use Your Data:</h3>
  <ul>
    <li>Process and deliver orders correctly.</li>
    <li>Notify you about order status and relevant offers or discounts.</li>
    <li>Improve the user experience inside the app and website.</li>
  </ul>

  <h3>Data Sharing:</h3>
  <ul>
    <li>Your data is never sold to any third party.</li>
    <li>It may be shared with delivery providers strictly for shipping purposes.</li>
  </ul>

  <h3>Data Security:</h3>
  <ul>
    <li>We use appropriate technical safeguards to protect your data.</li>
    <li>Access to information is limited to authorized staff only.</li>
  </ul>

  <h3>Your Rights:</h3>
  <ul>
    <li>You can edit your personal information at any time from your profile.</li>
    <li>You can request account deletion by contacting customer support.</li>
  </ul>

  <p>By using Ozon services you agree to this policy.</p>
</div>
`;

const HTML_HE = `
<div>
  <p><strong>אוזון</strong> מחויבת להגנה על פרטיות המשתמשים ועל המידע האישי שלהם. מדיניות זו מסבירה כיצד אנו אוספים ומשתמשים במידע.</p>

  <h3>מידע שאנו אוספים:</h3>
  <ul>
    <li>שם, טלפון ודוא״ל בעת יצירת חשבון.</li>
    <li>כתובת משלוח לצורך השלמת ההזמנה.</li>
    <li>פרטי הזמנות והיסטוריית רכישות.</li>
  </ul>

  <h3>כיצד אנו משתמשים בנתונים שלך:</h3>
  <ul>
    <li>עיבוד והשלמת ההזמנות.</li>
    <li>עדכון לגבי סטטוס ההזמנה ומבצעים רלוונטיים.</li>
    <li>שיפור חוויית המשתמש באפליקציה ובאתר.</li>
  </ul>

  <h3>שיתוף מידע:</h3>
  <ul>
    <li>הנתונים שלך לעולם לא יימכרו לצד שלישי.</li>
    <li>הם עשויים להיות משותפים עם חברות שילוח לצורך משלוח בלבד.</li>
  </ul>

  <h3>אבטחת מידע:</h3>
  <ul>
    <li>אנו משתמשים באמצעי הגנה טכניים מתאימים.</li>
    <li>הגישה למידע מוגבלת לעובדים מורשים בלבד.</li>
  </ul>

  <h3>הזכויות שלך:</h3>
  <ul>
    <li>ניתן לעדכן את הפרטים האישיים בכל עת מהפרופיל.</li>
    <li>ניתן לבקש מחיקת חשבון בפנייה לשירות הלקוחות.</li>
  </ul>

  <p>השימוש בשירותי אוזון מהווה הסכמה למדיניות זו.</p>
</div>
`;

function pickHtml(locale: Locale): string {
  if (locale === "ar") return HTML_AR;
  if (locale === "he") return HTML_HE;
  return HTML_EN;
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  const rtl = isRTL(locale);
  const html = pickHtml(locale);

  return (
    <main
      className="max-w-4xl mx-auto px-4 py-8"
      dir={rtl ? "rtl" : "ltr"}
    >
      <h1 className="text-3xl font-extrabold text-[var(--brand-purple-900)] mb-6">
        {t.privacy}
      </h1>

      <article
        className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
        suppressHydrationWarning
      >
        <div
          className="prose max-w-none prose-headings:text-[var(--brand-purple-900)] prose-strong:text-[var(--brand-purple-800)] leading-loose text-gray-800"
          dangerouslySetInnerHTML={{ __html: html }}
          suppressHydrationWarning
        />
      </article>
    </main>
  );
}
