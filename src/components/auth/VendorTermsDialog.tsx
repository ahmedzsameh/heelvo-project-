import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface VendorTermsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const VendorTermsDialog = ({ open, onOpenChange }: VendorTermsDialogProps) => {
  const [language, setLanguage] = useState<"ar" | "en">("ar");

  const arabicTerms = `
**شروط وأحكام استخدام منصة هيلفو للموردين**

تعتبر هذه الوثيقة اتفاقية قانونية بين شركة تكنوساينج (Technosignage) المالكة والمشغلة لتطبيق هيلفو (Heelvo) ("نحن" أو "المنصة")، وبين المورد ("أنتم" أو "المورد" أو "الطرف الثاني") الذي يقوم بتسجيل نشاطه التجاري على المنصة بغرض الترويج لخدماته أو منتجاته المتعلقة بالصحة والعافية.

**أولاً: التعريف بالأطراف والمصطلحات**

لأغراض هذه الاتفاقية أو:
- **المنصة**: تعني تطبيق هيلفو والموقع الإلكتروني وجميع الخدمات التابعة له.
- **المورد**: هو أي منشأة تجارية أو مقدم خدمة في مجالات الأغذية الصحية، أو النوادي الرياضية، أو المنتجات، أو العلاج الطبيعي، أو أي مجال آخر مرتبط بالصحة والعافية.
- **المستخدم**: هو أي شخص يستخدم تطبيق هيلفو لاكتشاف أماكن أو للحصول على القوائم والعروض.
- **اشتراك Premium Subscription)**: خدمات مدفوعة تتيح للمورد ظهور مميز داخل التطبيق أو الاستفادة من أدوات تسويقية إضافية.

**ثانياً: قبول الشروط**

بمجرد تسجيل المورد أو إنشاء حساب على المنصة أو تزويد هيلفو ببيانات نشاطه التجاري، فإنه يقر بقراءة هذه الشروط وفهمها والموافقة عليها، وتعتبر هذه الشروط ملزمة للطرفين من تاريخ قبولها إلكترونياً.

**ثالثاً: الغرض من المنصة**

تتيح منصة هيلفو للموردين عرض بياناتهم وخدماتهم ومنتجاتهم للجمهور، والترويج لعروضهم وقوائمهم من خلال التطبيق بشكل مجاني خلال فترة الإطلاق الأولى، وتهدف المنصة إلى بناء مجتمع صحي وعافي يربط المستخدمين بالموردين الموثوقين في مصر وخارجها مستقبلاً.

**رابعاً: التزامات المورد**

يلتزم المورد بما يلي:
1. تقديم بيانات صحيحة ومحدثة عن نشاطه التجاري (الاسم، العنوان، أوقات العمل، الصور، الخدمات، الأسعار).
2. الالتزام بقبول القوائم الصادرة عبر التطبيق طالما أنها سارية الصلاحية (وعدم رفضها لأي سبب غير مبرر).
3. الحفاظ على جودة الخدمات والمنتجات المقدمة للمستخدم بما يتفق مع القوانين والمعايير المهنية).
4. الامتناع عن نشر أو عرض أي محتوى كاذب أو مضلل أو غير لائق.
5. إخطار إدارة هيلفو فوراً بأي تغييرات تطرأ على بيانات النشاط أو أوقات العمل أو العروض.
6. الامتناع عن استخدام المنصة لأغراض مخالفة للقانون أو ضرر بسمعة المنصة أو شركائها.
7. يتحمل المورد المسؤولية الكاملة عن دقة وصحة المعلومات التي يقدمها، وتعفى المنصة من أي التزام تجاه المستخدمين نتيجة بيانات غير صحيحة.

**خامساً: الرسوم والخدمات**

يعد الانضمام إلى منصة هيلفو مجانياً خلال المرحلة الأولى الإطلاق. وتحتفظ المنصة بحقها في تقديم خدمات إضافية مدفوعة لاحقاً (مثل الظهور المميز في الصفحة الأولى أو الإعلانات الممولة)، وسيتم إخطار المورد مسبقاً قبل تطبيق أي رسوم.

**سادساً: إنشاء الحساب والموافقة**

تقوم إدارة هيلفو بإنشاء حساب المورد مباشرة أثناء التسجيل أو الاجتماع التعريفي، ويجري اعتماد الحساب خلال دقائق بعد مراجعة البيانات. يعد إنشاء الحساب وموافقته من المورد بمثابة قبول رسمي منه لهذه الشروط.

**سابعاً: إنهاء الحساب أو إيقافه**

تحتفظ هيلفو بحقها في تعليق أو إيقاف حساب المورد دون إشعار مسبق في الحالات التالية:
- مخالفة الشروط أو القوانين السارية.
- عدم أو رفض القوائم بالتزام بالعروض.
- إدخال بيانات غير صحيحة أو مضللة.
- الإضرار بسمعة المنصة أو أي من شركائها.

ويجوز للمورد طلب حذف حسابه بإشعار خطي أو إلكتروني، على أن تظل الالتزامات السابقة نافذة حتى بعد الإنهاء.

**ثامناً: حقوق الملكية الفكرية**

جميع العلامات التجارية وحقوق التصميم والبرمجيات والمحتوى داخل تطبيق هيلفو مملوكة لشركة تكنوسايانج. ويمنح المورد المنصة ترخيصاً غير حصري باستخدام اسمه التجاري وشعاره وصوره لأغراض الترويج ضمن التطبيق والمنصات التابعة له دون أي مقابل.

**تاسعاً: تحديد المسؤولية**

تعد منصة هيلفو وسيطاً تقنياً وتسويقياً فقط، وتقدم أي عرض خدمات أو منتجات من قبل الموردين. جميع التعاملات بين الطرفين تقع تحت مسؤولية الطرفين فقط. ولا تتحمل هيلفو أي مسؤولية عن أضرار مباشرة أو غير مباشرة تنشأ عن استخدام المنصة أو عن أخطاء في البيانات المقدمة من المورد.

**عاشراً: تعديل الشروط**

تحتفظ هيلفو بحقها في تعديل هذه الشروط في أي وقت بما يتناسب مع تطوير خدماتها أو تحديث أنظمتها. وتعتبر التعديلات نافذة فور نشرها داخل التطبيق، ويعد استمرار المورد في استخدام المنصة بعد التعديل موافقة ضمنية على الشروط المعدلة.

**حادي عشر: القانون الواجب التطبيق والاختصاص القضائي**

تخضع هذه الشروط وأحكامها وتفسر وفقاً لأحكام قوانين جمهورية مصر العربية. وفي حال نشوء أي نزاع يتعلق بتفسير أو تنفيذ هذه الشروط، ينعقد الاختصاص الحصري للمحاكم الاقتصادية أو المدنية المختصة داخل محافظة القاهرة دون غيرها.

**ثاني عشر: أحكام ختامية**

جميع الإشعارات والمراسلات التي تتم إلكترونياً من خلال البريد أو نظام التطبيق الداخلي. لا يجوز للمورد نقل أو تنازل عن حسابه أو بياناته لطرف آخر دون موافقة كتابية من هيلفو. في حال بطلان أي بند من هذه الشروط يظل باقي البنود سارياً وفعالاً.
  `;

  const englishTerms = `
**Heelvo Vendor Terms & Conditions**

This document constitutes a legal agreement between Technosignage Company ("we", "Heelvo", or "the Platform"), owner and operator of the Heelvo application, and the vendor ("you", "Vendor", or "Second Party") who registers their commercial activity on the platform for the purpose of promoting their health and wellness-related services or products.

**First: Definitions**

For the purposes of this Agreement:
- **Platform**: Refers to the Heelvo mobile application, website, and all related services.
- **Vendor**: Any commercial establishment or service provider operating in the fields of healthy food, gyms, products, natural therapy, or any other health and wellness-related field.
- **User**: Any individual using the Heelvo application to discover locations or access menus and offers.
- **Premium Subscription**: Paid services that allow the vendor featured placement within the application or access to additional marketing tools.

**Second: Acceptance of Terms**

By registering or creating a vendor account on Heelvo, or by providing business information to Heelvo, the Vendor acknowledges that they have read, understood, and agreed to these Terms & Conditions. These terms become binding upon electronic acceptance.

**Third: Purpose of the Platform**

Heelvo enables vendors to display their business information, services, and products to the public, and to promote their offers and vouchers through the application—free of charge during the initial launch phase. The platform aims to build a health and wellness community that connects users with trusted vendors in Egypt and, in the future, across other countries.

**Fourth: Vendor Obligations**

The Vendor agrees to:
1. Provide accurate, complete, and updated business information (name, address, working hours, images, services, pricing).
2. Accept all valid vouchers issued through the application without unjustified refusal.
3. Maintain the quality of services and products provided to users in accordance with professional and legal standards.
4. Refrain from publishing false, misleading, or inappropriate content.
5. Immediately notify Heelvo of any changes in business information, working hours, or offers.
6. Abstain from using the platform for unlawful purposes or in ways that may harm the platform's reputation or its partners.
7. Bear full responsibility for the accuracy and validity of the information they provide. Heelvo shall not be liable for any user claims resulting from inaccurate vendor information.

**Fifth: Fees and Services**

Joining Heelvo is free during the initial launch phase. The platform reserves the right to introduce additional paid services in the future (e.g., featured placement on the home screen, sponsored ads). Vendors will be notified in advance before any fees are applied.

**Sixth: Account Creation and Approval**

Heelvo creates the vendor account directly during the registration process or introductory meeting. The account is approved within minutes after reviewing the provided information. Account creation and approval constitute the Vendor's formal acceptance of these Terms.

**Seventh: Account Suspension or Termination**

Heelvo reserves the right to suspend or terminate a vendor account without prior notice in the following cases:
- Violation of the Terms or applicable laws
- Refusal to honor vouchers or failure to comply with offers
- Providing inaccurate or misleading information
- Engaging in conduct that harms the reputation of Heelvo or its partners

Vendors may request account deletion via written or electronic notice. All prior obligations remain enforceable even after termination.

**Eighth: Intellectual Property Rights**

All trademarks, designs, software, and content within the Heelvo application are owned by Technosignage. The Vendor grants Heelvo a non-exclusive license to use their business name, logo, and images for promotional purposes within the application and related platforms, free of charge.

**Ninth: Limitation of Liability**

Heelvo acts solely as a technical and marketing intermediary. Heelvo is not responsible for the services or products provided by Vendors. All interactions between users and Vendors are the responsibility of those parties only. Heelvo assumes no liability for direct or indirect damages arising from use of the platform or from inaccuracies in vendor-provided information.

**Tenth: Modification of Terms**

Heelvo reserves the right to amend these Terms at any time to reflect service improvements or system updates. Amendments become effective once published within the application. Continued use of the platform by the Vendor constitutes implicit acceptance of the updated terms.

**Eleventh: Governing Law and Jurisdiction**

These Terms & Conditions shall be governed and interpreted in accordance with the laws of the Arab Republic of Egypt. Any dispute relating to the interpretation or enforcement of these Terms shall fall under the exclusive jurisdiction of the economic or civil courts within Cairo Governorate.

**Twelfth: Final Provisions**

All communications and notices shall be conducted electronically via email or the app's internal system. Vendors may not transfer or assign their account or data to another party without written approval from Heelvo. If any clause of these Terms is rendered invalid, the remaining provisions shall remain fully enforceable.
  `;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {language === "ar" ? "شروط وأحكام الموردين" : "Vendor Terms & Conditions"}
          </DialogTitle>
          <DialogDescription>
            {language === "ar" 
              ? "يرجى قراءة الشروط والأحكام بعناية قبل الموافقة"
              : "Please read the terms and conditions carefully before accepting"}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex justify-center gap-2 my-4">
          <Button
            variant={language === "ar" ? "default" : "outline"}
            onClick={() => setLanguage("ar")}
            size="sm"
          >
            العربية
          </Button>
          <Button
            variant={language === "en" ? "default" : "outline"}
            onClick={() => setLanguage("en")}
            size="sm"
          >
            English
          </Button>
        </div>

        <ScrollArea className="h-[400px] rounded-md border p-4">
          <div className={`prose prose-sm max-w-none ${language === "ar" ? "text-right" : "text-left"}`}>
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
              {language === "ar" ? arabicTerms : englishTerms}
            </pre>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
