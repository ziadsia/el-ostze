export const grades = [
  { id: "kg", label: "رياض الأطفال", short: "KG", color: "peach" },
  { id: "primary", label: "المرحلة الابتدائية", short: "ابتدائي", color: "mint" },
  { id: "prep", label: "المرحلة الإعدادية", short: "إعدادي", color: "blue" },
  { id: "secondary", label: "المرحلة الثانوية", short: "ثانوي", color: "purple" }
];

export const subjectsByGrade = {
  prep: ["اللغة العربية", "اللغة الإنجليزية", "الرياضيات", "الدراسات الاجتماعية", "العلوم", "الكمبيوتر"],
  primary: ["اللغة العربية", "اللغة الإنجليزية", "الرياضيات", "الدراسات", "العلوم"],
  secondary: ["اللغة العربية", "اللغة الإنجليزية", "الرياضيات", "الفيزياء", "الكيمياء", "الأحياء"],
  kg: ["اللغة العربية", "اللغة الإنجليزية", "الرياضيات", "اكتشف"]
};

export const sampleMaterials = [
  { id: "m1", title: "ملخص الوحدة الأولى", subject: "الدراسات الاجتماعية", grade: "prep", type: "ملخص", detail: "أهم النقاط والتعريفات والخرائط في ورقة مراجعة واحدة.", icon: "file", published: true },
  { id: "m2", title: "تدريبات على الجبر", subject: "الرياضيات", grade: "prep", type: "تدريبات", detail: "مجموعة تدريبات متنوعة مع مساحة للحل.", icon: "calculator", published: true },
  { id: "m3", title: "شرح درس الخلية", subject: "العلوم", grade: "prep", type: "شرح", detail: "مراجعة مبسطة لمكونات الخلية ووظائفها.", icon: "flask", published: true },
  { id: "m4", title: "مراجعة قواعد اللغة", subject: "اللغة العربية", grade: "prep", type: "مراجعة", detail: "تطبيقات وأسئلة على أهم القواعد.", icon: "book", published: true }
];

export const sampleExam = {
  id: "daily",
  title: "اختبر معلوماتك",
  subject: "الدراسات الاجتماعية",
  questions: [
    { id: "q1", text: "في أي عام جاءت الحملة الفرنسية إلى مصر؟", options: ["1882م", "1805م", "1798م", "1919م"], answer: 2 },
    { id: "q2", text: "ما عاصمة مصر؟", options: ["الإسكندرية", "القاهرة", "الجيزة", "الفيوم"], answer: 1 }
  ]
};