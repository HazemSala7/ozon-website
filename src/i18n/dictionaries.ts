export type Locale = "ar" | "en" | "he";
export const LOCALES: Locale[] = ["ar", "en", "he"];
export const DEFAULT_LOCALE: Locale = "ar";
export const RTL_LOCALES: Locale[] = ["ar", "he"];
export const LOCALE_COOKIE = "ozon_locale";

export const LOCALE_LABEL: Record<Locale, string> = {
  ar: "العربية",
  en: "English",
  he: "עברית",
};

type Dict = {
  brand: string;
  search_placeholder: string;
  categories: string;
  favorites: string;
  cart: string;
  account: string;
  login: string;
  register: string;
  profile: string;
  see_all: string;
  special_offers: string;
  best_sellers: string;
  latest_products: string;
  could_not_load: string;
  check_cors: string;
  shop: string;
  info: string;
  about_us: string;
  privacy: string;
  rights: string;
  tagline: string;
  language: string;
  on_sale: string;
  no_image: string;
  buy_now: string;
  add_to_cart: string;
  added_to_cart: string;
  description: string;
  loading: string;
  product_not_found: string;
  no_products: string;
  quantity: string;
  prev: string;
  next: string;
  back: string;
  in_stock: string;
  out_of_stock: string;
  free_delivery: string;
  related_products: string;
  share: string;
  product_details: string;
  fast_shipping_note: string;
  secure_payment_note: string;
  easy_return_note: string;
  // Cart
  cart_title: string;
  cart_empty: string;
  cart_empty_hint: string;
  continue_shopping: string;
  subtotal: string;
  shipping: string;
  total: string;
  proceed_to_checkout: string;
  remove: string;
  clear_cart: string;
  items_in_cart: string;
  free: string;
  order_summary: string;
  // Checkout
  checkout_title: string;
  shipping_info: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
  payment_method: string;
  cash_on_delivery: string;
  card: string;
  place_order: string;
  order_placed: string;
  order_placed_msg: string;
  required_field: string;
  // Favorites
  favorites_title: string;
  favorites_empty: string;
  favorites_empty_hint: string;
  remove_from_favorites: string;
  add_to_favorites: string;
  added_to_favorites: string;
  removed_from_favorites: string;
  // Auth
  login_title: string;
  register_title: string;
  login_subtitle: string;
  register_subtitle: string;
  password: string;
  confirm_password: string;
  forgot_password: string;
  remember_me: string;
  no_account: string;
  have_account: string;
  sign_in: string;
  sign_up: string;
  or_continue_with: string;
  password_mismatch: string;
  invalid_credentials: string;
  welcome_back: string;
  shop_by_category: string;
  products: string;
  home: string;
};

export const DICTIONARIES: Record<Locale, Dict> = {
  ar: {
    brand: "Ozon.ps أوزون",
    search_placeholder: "ابحث عن منتجاتك...",
    categories: "الأقسام",
    favorites: "المفضلة",
    cart: "السلة",
    account: "الحساب",
    login: "تسجيل دخول",
    register: "إنشاء حساب",
    profile: "الملف الشخصي",
    see_all: "عرض الكل",
    special_offers: "العروض المميزة",
    best_sellers: "الأكثر مبيعاً",
    latest_products: "أحدث المنتجات",
    could_not_load: "تعذّر تحميل بيانات الصفحة الرئيسية.",
    check_cors: "تأكد أن الـ API متاح وأن CORS يسمح بهذا الموقع.",
    shop: "المتجر",
    info: "معلومات",
    about_us: "من نحن",
    privacy: "سياسة الخصوصية",
    rights: "جميع الحقوق محفوظة.",
    tagline: "تسوّق أفضل المنتجات مع توصيل سريع في فلسطين.",
    language: "اللغة",
    on_sale: "تخفيض",
    no_image: "لا توجد صورة",
    buy_now: "شراء الآن",
    add_to_cart: "إضافة إلى السلة",
    added_to_cart: "تمت الإضافة إلى السلة",
    description: "الوصف",
    loading: "جارٍ التحميل...",
    product_not_found: "المنتج غير موجود",
    no_products: "لا توجد منتجات",
    quantity: "الكمية",
    prev: "السابق",
    next: "التالي",
    back: "رجوع",
    in_stock: "متوفر",
    out_of_stock: "غير متوفر",
    free_delivery: "توصيل مجاني",
    related_products: "منتجات مشابهة",
    share: "مشاركة",
    product_details: "تفاصيل المنتج",
    fast_shipping_note: "توصيل خلال 24-72 ساعة",
    secure_payment_note: "دفع آمن 100%",
    easy_return_note: "إرجاع خلال 14 يوم",
    cart_title: "سلة التسوق",
    cart_empty: "سلتك فارغة",
    cart_empty_hint: "ابدأ بإضافة منتجاتك المفضلة",
    continue_shopping: "متابعة التسوق",
    subtotal: "المجموع الفرعي",
    shipping: "التوصيل",
    total: "المجموع",
    proceed_to_checkout: "إتمام الطلب",
    remove: "حذف",
    clear_cart: "إفراغ السلة",
    items_in_cart: "منتجات في السلة",
    free: "مجاناً",
    order_summary: "ملخص الطلب",
    checkout_title: "إتمام الشراء",
    shipping_info: "معلومات التوصيل",
    full_name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    address: "العنوان",
    city: "المدينة",
    notes: "ملاحظات",
    payment_method: "طريقة الدفع",
    cash_on_delivery: "الدفع عند الاستلام",
    card: "بطاقة ائتمانية",
    place_order: "تأكيد الطلب",
    order_placed: "تم استلام طلبك!",
    order_placed_msg: "سنتواصل معك قريباً لتأكيد التوصيل",
    required_field: "هذا الحقل مطلوب",
    favorites_title: "المفضلة",
    favorites_empty: "لا توجد منتجات في المفضلة",
    favorites_empty_hint: "أضف منتجاتك المفضلة لتجدها هنا",
    remove_from_favorites: "إزالة من المفضلة",
    add_to_favorites: "إضافة إلى المفضلة",
    added_to_favorites: "تمت الإضافة إلى المفضلة",
    removed_from_favorites: "تمت الإزالة من المفضلة",
    login_title: "تسجيل الدخول",
    register_title: "إنشاء حساب",
    login_subtitle: "أهلاً بعودتك! سجل دخولك للمتابعة",
    register_subtitle: "انضم إلينا وابدأ التسوق بأفضل الأسعار",
    password: "كلمة المرور",
    confirm_password: "تأكيد كلمة المرور",
    forgot_password: "نسيت كلمة المرور؟",
    remember_me: "تذكرني",
    no_account: "ليس لديك حساب؟",
    have_account: "لديك حساب بالفعل؟",
    sign_in: "دخول",
    sign_up: "تسجيل",
    or_continue_with: "أو المتابعة بـ",
    password_mismatch: "كلمتا المرور غير متطابقتين",
    invalid_credentials: "بيانات الدخول غير صحيحة",
    welcome_back: "أهلاً بعودتك",
    shop_by_category: "تسوّق حسب القسم",
    products: "منتجات",
    home: "الرئيسية",
  },
  en: {
    brand: "Ozon.ps أوزون",
    search_placeholder: "Search for products...",
    categories: "Categories",
    favorites: "Favorites",
    cart: "Cart",
    account: "Account",
    login: "Login",
    register: "Register",
    profile: "Profile",
    see_all: "See all",
    special_offers: "Special offers",
    best_sellers: "Best sellers",
    latest_products: "Latest products",
    could_not_load: "Could not load homepage data.",
    check_cors: "Make sure the API is reachable and CORS allows this origin.",
    shop: "Shop",
    info: "Information",
    about_us: "About us",
    privacy: "Privacy policy",
    rights: "All rights reserved.",
    tagline: "Shop the best products with fast delivery in Palestine.",
    language: "Language",
    on_sale: "SALE",
    no_image: "No image",
    buy_now: "Buy now",
    add_to_cart: "Add to cart",
    added_to_cart: "Added to cart",
    description: "Description",
    loading: "Loading...",
    product_not_found: "Product not found",
    no_products: "No products available",
    quantity: "Quantity",
    prev: "Previous",
    next: "Next",
    back: "Back",
    in_stock: "In stock",
    out_of_stock: "Out of stock",
    free_delivery: "Free delivery",
    related_products: "Related products",
    share: "Share",
    product_details: "Product details",
    fast_shipping_note: "Delivery within 24–72 hours",
    secure_payment_note: "100% secure payment",
    easy_return_note: "Easy returns within 14 days",
    cart_title: "Shopping cart",
    cart_empty: "Your cart is empty",
    cart_empty_hint: "Start adding your favorite products",
    continue_shopping: "Continue shopping",
    subtotal: "Subtotal",
    shipping: "Shipping",
    total: "Total",
    proceed_to_checkout: "Proceed to checkout",
    remove: "Remove",
    clear_cart: "Clear cart",
    items_in_cart: "items in cart",
    free: "Free",
    order_summary: "Order summary",
    checkout_title: "Checkout",
    shipping_info: "Shipping information",
    full_name: "Full name",
    email: "Email",
    phone: "Phone",
    address: "Address",
    city: "City",
    notes: "Notes",
    payment_method: "Payment method",
    cash_on_delivery: "Cash on delivery",
    card: "Credit card",
    place_order: "Place order",
    order_placed: "Your order has been placed!",
    order_placed_msg: "We will contact you soon to confirm delivery",
    required_field: "This field is required",
    favorites_title: "Favorites",
    favorites_empty: "No products in favorites",
    favorites_empty_hint: "Add your favorite products to find them here",
    remove_from_favorites: "Remove from favorites",
    add_to_favorites: "Add to favorites",
    added_to_favorites: "Added to favorites",
    removed_from_favorites: "Removed from favorites",
    login_title: "Sign in",
    register_title: "Create account",
    login_subtitle: "Welcome back! Sign in to continue",
    register_subtitle: "Join us and start shopping at the best prices",
    password: "Password",
    confirm_password: "Confirm password",
    forgot_password: "Forgot password?",
    remember_me: "Remember me",
    no_account: "Don't have an account?",
    have_account: "Already have an account?",
    sign_in: "Sign in",
    sign_up: "Sign up",
    or_continue_with: "Or continue with",
    password_mismatch: "Passwords do not match",
    invalid_credentials: "Invalid credentials",
    welcome_back: "Welcome back",
    shop_by_category: "Shop by category",
    products: "products",
    home: "Home",
  },
  he: {
    brand: "Ozon.ps אוזון",
    search_placeholder: "חפש מוצרים...",
    categories: "קטגוריות",
    favorites: "מועדפים",
    cart: "סל",
    account: "חשבון",
    login: "התחבר",
    register: "הרשמה",
    profile: "פרופיל",
    see_all: "הצג הכל",
    special_offers: "מבצעים מיוחדים",
    best_sellers: "הנמכרים ביותר",
    latest_products: "המוצרים החדשים",
    could_not_load: "לא ניתן לטעון את נתוני דף הבית.",
    check_cors: "ודא שה-API זמין וש-CORS מאפשר את הדומיין הזה.",
    shop: "חנות",
    info: "מידע",
    about_us: "אודות",
    privacy: "מדיניות פרטיות",
    rights: "כל הזכויות שמורות.",
    tagline: "קנו את המוצרים הטובים ביותר עם משלוח מהיר.",
    language: "שפה",
    on_sale: "מבצע",
    no_image: "אין תמונה",
    buy_now: "קנה עכשיו",
    add_to_cart: "הוסף לסל",
    added_to_cart: "נוסף לסל",
    description: "תיאור",
    loading: "טוען...",
    product_not_found: "המוצר לא נמצא",
    no_products: "אין מוצרים",
    quantity: "כמות",
    prev: "הקודם",
    next: "הבא",
    back: "חזרה",
    in_stock: "במלאי",
    out_of_stock: "אזל מהמלאי",
    free_delivery: "משלוח חינם",
    related_products: "מוצרים קשורים",
    share: "שיתוף",
    product_details: "פרטי מוצר",
    fast_shipping_note: "משלוח תוך 24–72 שעות",
    secure_payment_note: "תשלום מאובטח 100%",
    easy_return_note: "החזרה תוך 14 ימים",
    cart_title: "עגלת קניות",
    cart_empty: "העגלה שלך ריקה",
    cart_empty_hint: "התחל להוסיף את המוצרים המועדפים עליך",
    continue_shopping: "המשך בקניות",
    subtotal: "סכום ביניים",
    shipping: "משלוח",
    total: "סכום כולל",
    proceed_to_checkout: "למעבר לתשלום",
    remove: "הסר",
    clear_cart: "רוקן עגלה",
    items_in_cart: "מוצרים בעגלה",
    free: "חינם",
    order_summary: "סיכום הזמנה",
    checkout_title: "תשלום",
    shipping_info: "פרטי משלוח",
    full_name: "שם מלא",
    email: "אימייל",
    phone: "טלפון",
    address: "כתובת",
    city: "עיר",
    notes: "הערות",
    payment_method: "אמצעי תשלום",
    cash_on_delivery: "מזומן במסירה",
    card: "כרטיס אשראי",
    place_order: "בצע הזמנה",
    order_placed: "הזמנתך התקבלה!",
    order_placed_msg: "נצור קשר בקרוב לאישור המשלוח",
    required_field: "שדה זה חובה",
    favorites_title: "מועדפים",
    favorites_empty: "אין מוצרים במועדפים",
    favorites_empty_hint: "הוסף מוצרים מועדפים כדי למצוא אותם כאן",
    remove_from_favorites: "הסר ממועדפים",
    add_to_favorites: "הוסף למועדפים",
    added_to_favorites: "נוסף למועדפים",
    removed_from_favorites: "הוסר מהמועדפים",
    login_title: "התחברות",
    register_title: "יצירת חשבון",
    login_subtitle: "ברוך שובך! התחבר כדי להמשיך",
    register_subtitle: "הצטרף אלינו והתחל לקנות במחירים הטובים ביותר",
    password: "סיסמה",
    confirm_password: "אישור סיסמה",
    forgot_password: "שכחת סיסמה?",
    remember_me: "זכור אותי",
    no_account: "אין לך חשבון?",
    have_account: "כבר יש לך חשבון?",
    sign_in: "התחבר",
    sign_up: "הירשם",
    or_continue_with: "או המשך באמצעות",
    password_mismatch: "הסיסמאות אינן תואמות",
    invalid_credentials: "פרטי התחברות שגויים",
    welcome_back: "ברוך שובך",
    shop_by_category: "קנייה לפי קטגוריה",
    products: "מוצרים",
    home: "בית",
  },
};

export function isRTL(locale: Locale): boolean {
  return RTL_LOCALES.includes(locale);
}

export function getDict(locale: Locale): Dict {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}
