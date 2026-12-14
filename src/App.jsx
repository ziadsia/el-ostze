import React, { useMemo, useState } from "react";
import {
  Search, Menu, X, Moon, Sun, UserRound, Bookmark, History, BookOpen,
  GraduationCap, FileText, ClipboardList, Brain, Newspaper, Sparkles,
  ChevronLeft, ChevronDown, ArrowLeft, Calculator, FlaskConical, Book,
  PlayCircle, Clock3, Trophy, CheckCircle2, MessageCircle, LogIn, LogOut,
  LayoutDashboard, Upload, Star, ShieldCheck
} from "lucide-react";
import { grades, subjectsByGrade, sampleMaterials, sampleExam } from "./catalog";
import { auth, db, firebaseReady } from "./firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

const icons = { file: FileText, calculator: Calculator, flask: FlaskConical, book: Book };
const phoneEmail = (phone) => `${phone.replace(/\D/g, "")}@students.monassati.local`;

export default function App() {
  const [activeGrade, setActiveGrade] = useState("prep");
  const [activeTab, setActiveTab] = useState("home");
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [studentName, setStudentName] = useState("");
  const [user, setUser] = useState(null);
  const [notice, setNotice] = useState("");
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizDone, setQuizDone] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState("الكل");
  const [saved, setSaved] = useState([]);
  const [assistantText, setAssistantText] = useState("");
  const [showAssistant, setShowAssistant] = useState(false);
  const [uploadedHtml, setUploadedHtml] = useState("");

  const subjects = subjectsByGrade[activeGrade] || subjectsByGrade.prep;
  const filteredMaterials = useMemo(() => sampleMaterials.filter((item) => {
    const matchesGrade = item.grade === activeGrade;
    const matchesSubject = selectedSubject === "الكل" || item.subject === selectedSubject;
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || `${item.title} ${item.subject} ${item.type}`.toLowerCase().includes(term);
    return matchesGrade && matchesSubject && matchesQuery;
  }), [activeGrade, selectedSubject, query]);

  const notify = (message) => { setNotice(message); window.setTimeout(() => setNotice(""), 3200); };

  async function handleAuth(e) {
    e.preventDefault();
    if (!phone.trim() || password.length < 6) return notify("اكتب رقم الهاتف وكلمة مرور من 6 أحرف على الأقل.");
    if (!firebaseReady) {
      const demoUser = { uid: "demo-student", displayName: studentName || "طالب تجريبي", phone };
      setUser(demoUser); setAuthOpen(false); notify("تم الدخول بالوضع التجريبي. اربط Firebase لتفعيل الحسابات.");
      return;
    }
    try {
      const email = phoneEmail(phone);
      let credential;
      if (authMode === "register") {
        credential = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", credential.user.uid), {
          phone, displayName: studentName || "طالب", role: "student", createdAt: serverTimestamp()
        });
      } else {
        credential = await signInWithEmailAndPassword(auth, email, password);
      }
      setUser({ uid: credential.user.uid, displayName: studentName || "طالب", phone });
      setAuthOpen(false); notify("تم تسجيل الدخول بنجاح.");
    } catch (error) {
      notify(error.code === "auth/invalid-credential" ? "بيانات الدخول غير صحيحة." : "تعذر إتمام العملية. راجع البيانات وإعدادات Firebase.");
    }
  }

  async function logout() {
    if (auth && user?.uid !== "demo-student") await signOut(auth);
    setUser(null); notify("تم تسجيل الخروج.");
  }

  function go(tab) { setActiveTab(tab); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }

  function submitQuiz() {
    if (quizAnswer === null) return notify("اختار إجابة الأول.");
    setQuizDone(true);
  }

  function handleHtmlUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".html") && file.type !== "text/html") {
      notify("ارفع ملف HTML فقط."); return;
    }
    const reader = new FileReader();
    reader.onload = () => { setUploadedHtml(String(reader.result || "")); notify("تم تحميل ملف الامتحان للمعاينة المحلية."); };
    reader.readAsText(file);
  }

  const navItems = [
    ["home", "الرئيسية", GraduationCap], ["curriculum", "المناهج والمحتوى", BookOpen],
    ["exams", "الامتحانات", ClipboardList], ["skills", "اختبارات القدرات", Brain],
    ["knowledge", "ثقف نفسك", Sparkles], ["blog", "المدونة", Newspaper]
  ];

  return (
    <div className={dark ? "app dark" : "app"}>
      <header className="topbar">
        <div className="topbar-inner">
          <button className="icon-btn mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="القائمة">{menuOpen ? <X/> : <Menu/>}</button>
          <button className="brand" onClick={() => go("home")}>
            <span className="brand-mark"><GraduationCap size={25}/></span>
            <span><b>منصتي</b><small>التعليمية</small></span>
          </button>
          <nav className={menuOpen ? "main-nav open" : "main-nav"}>
            {navItems.map(([id, label, Icon]) => <button key={id} className={activeTab === id ? "nav-link active" : "nav-link"} onClick={() => go(id)}><Icon size={17}/>{label}</button>)}
          </nav>
          <div className="top-actions">
            <button className="icon-btn" title="الوضع الليلي" onClick={() => setDark(!dark)}>{dark ? <Sun/> : <Moon/>}</button>
            {user ? <button className="login-btn" onClick={logout}><LogOut size={17}/> خروج</button> : <button className="login-btn" onClick={() => setAuthOpen(true)}><UserRound size={17}/> دخول</button>}
          </div>
        </div>
      </header>

      <main>
        {activeTab === "home" && <>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-dot"></span> مكتبة الطالب الذكية</div>
              <h1>كل اللي تحتاجه<br/><em>في مكان واحد</em></h1>
              <p>مناهج وملخصات وامتحانات وشروحات تساعدك تتعلم وتراجع وتوصل لهدفك.</p>
              <div className="search-box">
                <Search size={20}/>
                <input value={query} onChange={(e) => {setQuery(e.target.value); setActiveTab("curriculum");}} onKeyDown={(e) => e.key === "Enter" && go("curriculum")} placeholder="دوّر على درس، ملخص، امتحان..." />
                <button onClick={() => go("curriculum")}>دوّر</button>
              </div>
              <div className="hero-meta"><span><CheckCircle2 size={15}/> محتوى منظم</span><span><Star size={15}/> تجربة سهلة</span><span><ShieldCheck size={15}/> بيئة تعليمية</span></div>
            </div>
            <div className="hero-art">
              <div className="art-glow"></div>
              <div className="floating-card card-top"><span className="mini-icon mint"><BookOpen/></span><span><b>مكتبة متكاملة</b><small>كل المواد في مكان واحد</small></span></div>
              <div className="book-stack"><div className="book book-one"></div><div className="book book-two"></div><div className="book book-three"></div><div className="book-page"><GraduationCap size={72}/><b>ابدأ رحلتك</b></div></div>
              <div className="floating-card card-bottom"><span className="mini-icon purple"><Trophy/></span><span><b>تقدم خطوة بخطوة</b><small>تابع مستواك باستمرار</small></span></div>
              <span className="sparkle s1">✦</span><span className="sparkle s2">✧</span>
            </div>
          </section>

          <section className="grade-section section-wrap">
            <div className="section-heading"><div><span className="kicker">ابدأ من هنا</span><h2>اختار مرحلتك الدراسية</h2><p>حدد المرحلة علشان نعرض لك المحتوى المناسب.</p></div><span className="heading-stamp">01 / التعلّم</span></div>
            <div className="grade-grid">
              {grades.map((grade, i) => <button key={grade.id} className={`grade-card ${grade.color} ${activeGrade === grade.id ? "chosen" : ""}`} onClick={() => {setActiveGrade(grade.id); setSelectedSubject("الكل");}}>
                <span className="grade-number">0{i+1}</span><span className="grade-icon"><GraduationCap size={27}/></span><b>{grade.label}</b><small>{grade.short}</small><span className="grade-arrow"><ChevronLeft size={18}/></span>
              </button>)}
            </div>
            <div className="class-panel">
              <div><span className="kicker">اختار صفك</span><h3>{grades.find(g => g.id === activeGrade)?.label}</h3><p>كل المواد والملخصات والامتحانات الخاصة بصفك.</p></div>
              <div className="class-chips">
                {(activeGrade === "prep" ? ["الصف الأول الإعدادي", "الصف الثاني الإعدادي", "الصف الثالث الإعدادي"] :
                  activeGrade === "primary" ? ["الصف الأول الابتدائي", "الصف الثاني الابتدائي", "الصف الثالث الابتدائي", "الصف الرابع الابتدائي", "الصف الخامس الابتدائي", "الصف السادس الابتدائي"] :
                  activeGrade === "secondary" ? ["الصف الأول الثانوي", "الصف الثاني الثانوي", "الصف الثالث الثانوي"] : ["KG1", "KG2"]).map((label, i) =>
                    <button key={label} className={i === 2 && activeGrade === "prep" ? "class-chip selected" : "class-chip"} onClick={() => notify(`تم اختيار ${label} — سيتم ربط الصف بالمحتوى عند إضافة بياناته.`)}>{label}<ChevronLeft size={15}/></button>)}
              </div>
            </div>
          </section>

          <section className="section-wrap content-section">
            <div className="section-heading"><div><span className="kicker">اكتشف المنصة</span><h2>كل قسم يوصلك للي محتاجه</h2><p>تصفح الأقسام التعليمية بسهولة ومن غير تعقيد.</p></div><button className="text-link" onClick={() => go("curriculum")}>كل المحتوى <ArrowLeft size={16}/></button></div>
            <div className="feature-grid">
              {[
                ["curriculum","المناهج والمحتوى","كتب وملخصات وشروحات لكل درس.",BookOpen,"blue","تصفح المواد"],
                ["exams","الامتحانات","تدرب على نماذج وأسئلة متنوعة.",ClipboardList,"peach","ابدأ اختبار"],
                ["skills","اختبارات القدرات","اكتشف مهاراتك ونقاط قوتك.",Brain,"purple","اكتشف قدراتك"],
                ["knowledge","ثقف نفسك","معلومات وأسئلة في مجالات مختلفة.",Sparkles,"mint","جرّب الآن"],
                ["blog","المدونة","نصائح للمذاكرة وتنظيم الوقت.",Newspaper,"yellow","اقرأ المقالات"]
              ].map(([id,title,desc,Icon,color,cta]) => <button className="feature-card" key={id} onClick={() => go(id)}><span className={`feature-icon ${color}`}><Icon size={25}/></span><h3>{title}</h3><p>{desc}</p><span className="feature-cta">{cta}<ChevronLeft size={16}/></span></button>)}
            </div>
          </section>

          <section className="daily-section section-wrap">
            <div className="daily-card">
              <div className="daily-info"><span className="kicker light">تحدي اليوم</span><h2>سؤال النهارده</h2><p>جاوب في ثانية، واختبر معلوماتك. كل يوم فرصة جديدة للتعلم.</p><span className="daily-date"><Clock3 size={15}/> سؤال تدريبي</span></div>
              <div className="question-box">
                <div className="question-top"><span>سؤال سريع</span><span>01 / 01</span></div>
                <h3>{sampleExam.questions[0].text}</h3>
                <div className="answer-grid">{sampleExam.questions[0].options.map((option, i) => <button key={option} disabled={quizDone} className={`${quizAnswer === i ? "answer-selected" : ""} ${quizDone && i === sampleExam.questions[0].answer ? "answer-correct" : ""}`} onClick={() => setQuizAnswer(i)}><b>{["أ","ب","ج","د"][i]}</b>{option}</button>)}</div>
                {quizDone ? <div className="quiz-feedback">{quizAnswer === sampleExam.questions[0].answer ? "إجابة صحيحة، ممتاز!" : "حاول مرة أخرى في السؤال القادم."} <button onClick={() => {setQuizDone(false);setQuizAnswer(null);}}>جرّب تاني</button></div> : <button className="submit-answer" onClick={submitQuiz}>تأكيد الإجابة <ArrowLeft size={16}/></button>}
              </div>
            </div>
          </section>

          <section className="assistant-section section-wrap">
            <div className="assistant-banner"><div className="assistant-orb"><Sparkles size={38}/></div><div className="assistant-copy"><span className="kicker">مساعدك الدراسي</span><h2>عندك سؤال؟ ابدأ من هنا</h2><p>اكتب سؤالك الدراسي، وجهّز أفكارك للمذاكرة. المساعد الذكي سيتم تفعيله بعد ربط خدمة الذكاء الاصطناعي.</p><button onClick={() => setShowAssistant(!showAssistant)}>اسأل مساعدك <MessageCircle size={17}/></button></div><div className="assistant-decoration">؟</div></div>
            {showAssistant && <div className="assistant-chat"><div className="chat-heading"><span className="mini-icon purple"><Sparkles/></span><b>مساعد منصتي</b><small>واجهة تجريبية</small></div><p className="chat-bubble">أهلاً بيك! اكتب سؤالك الدراسي وسنجهز لك مساحة للمساعدة بعد ربط الخدمة.</p><div className="chat-input"><input value={assistantText} onChange={e => setAssistantText(e.target.value)} placeholder="اكتب سؤالك هنا..." /><button onClick={() => notify("واجهة المساعد جاهزة، ويتبقى ربط مزود الذكاء الاصطناعي.")}>إرسال</button></div></div>}
          </section>
        </>}

        {activeTab === "curriculum" && <section className="page-section section-wrap">
          <div className="page-title"><span className="kicker">مكتبة المحتوى</span><h1>المناهج والمحتوى التعليمي</h1><p>اختار المادة وتصفح الملخصات والشروحات المتاحة.</p></div>
          <div className="filter-row"><select value={activeGrade} onChange={e => {setActiveGrade(e.target.value);setSelectedSubject("الكل");}}>{grades.map(g => <option value={g.id} key={g.id}>{g.label}</option>)}</select><select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}><option>الكل</option>{subjects.map(s => <option key={s}>{s}</option>)}</select><div className="inline-search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث في المحتوى"/></div></div>
          <div className="subject-pills">{subjects.map(s => <button key={s} className={selectedSubject === s ? "pill active" : "pill"} onClick={() => setSelectedSubject(selectedSubject === s ? "الكل" : s)}>{s}</button>)}</div>
          <div className="material-grid">{filteredMaterials.map(item => {const Icon = icons[item.icon] || FileText; return <article className="material-card" key={item.id}><div className="material-top"><span className="material-icon"><Icon size={24}/></span><button className="icon-btn" onClick={() => setSaved(saved.includes(item.id) ? saved.filter(x => x !== item.id) : [...saved,item.id])}><Bookmark size={18} fill={saved.includes(item.id) ? "currentColor" : "none"}/></button></div><span className="material-type">{item.type}</span><h3>{item.title}</h3><p>{item.detail}</p><div className="material-footer"><span>{item.subject}</span><button onClick={() => notify("سيتم فتح الملف بعد إضافة رابط المحتوى من لوحة الإدارة.")}>عرض المحتوى <ChevronLeft size={15}/></button></div></article>;})}</div>
          {filteredMaterials.length === 0 && <div className="empty-state"><BookOpen size={35}/><h3>مفيش محتوى مطابق للبحث</h3><p>جرّب كلمة تانية أو اختار مادة مختلفة.</p></div>}
        </section>}

        {activeTab === "exams" && <section className="page-section section-wrap"><div className="page-title"><span className="kicker">تدريب وتقييم</span><h1>الامتحانات والاختبارات</h1><p>اختبر معلوماتك وتابع مستواك مع الوقت.</p></div><div className="exam-feature"><div className="exam-symbol"><ClipboardList size={40}/></div><div><span className="material-type">اختبار تجريبي</span><h2>اختبار الدراسات الاجتماعية</h2><p>أسئلة اختيار من متعدد مع تصحيح تلقائي بعد ربط الامتحان بقاعدة البيانات.</p><button className="primary-btn" onClick={() => notify("نظام الامتحانات التجريبي جاهز لإضافة الأسئلة من لوحة الإدارة.")}>عرض الاختبارات <ArrowLeft size={16}/></button></div></div><div className="upload-panel"><div className="upload-icon"><Upload/></div><div><h3>معاك امتحان بصيغة HTML؟</h3><p>ارفع الملف لمعاينته محلياً. حفظه ونشره للطلاب يحتاج صلاحية مدير وربط Firebase Storage.</p><label className="upload-button">اختيار ملف HTML<input type="file" accept=".html,text/html" onChange={handleHtmlUpload}/></label>{uploadedHtml && <span className="upload-success"><CheckCircle2 size={16}/> تم تحميل الملف للمعاينة المحلية</span>}</div></div>{uploadedHtml && <div className="preview-panel"><h3>معاينة الملف</h3><iframe title="معاينة الامتحان" srcDoc={uploadedHtml} sandbox="" /></div>}</section>}

        {activeTab === "skills" && <SimplePage kicker="اكتشف نفسك" title="اختبارات التوافق والقدرات" text="مساحة مخصصة لاختبارات الميول والمهارات والتفكير. ستضاف الاختبارات من لوحة الإدارة." icon={<Brain size={34}/>}/>}
        {activeTab === "knowledge" && <SimplePage kicker="معلومة كل يوم" title="ثقف نفسك" text="أسئلة قصيرة ومعلومات متنوعة تساعدك توسع معرفتك في مجالات مختلفة." icon={<Sparkles size={34}/>}/>}
        {activeTab === "blog" && <SimplePage kicker="اقرأ وتعلّم" title="المدونة التعليمية" text="مقالات ونصائح لتنظيم المذاكرة والاستعداد للامتحانات واختيار المسار الدراسي." icon={<Newspaper size={34}/>}/>}
      </main>

      <footer className="footer"><div className="footer-main"><div className="brand footer-brand"><span className="brand-mark"><GraduationCap/></span><span><b>منصتي</b><small>التعليمية</small></span></div><p>مساحة تعليمية تجمع مصادر التعلم وتساعدك تخطو خطوتك الجاية بثقة.</p><div className="footer-links">{navItems.slice(1).map(([id,label]) => <button key={id} onClick={() => go(id)}>{label}</button>)}</div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} منصتي التعليمية</span><span>نتعلم معاً، ونتقدم معاً</span></div></footer>

      {authOpen && <div className="modal-backdrop" onClick={() => setAuthOpen(false)}><div className="auth-modal" onClick={e => e.stopPropagation()}><button className="modal-close icon-btn" onClick={() => setAuthOpen(false)}><X/></button><div className="auth-logo"><GraduationCap size={30}/></div><h2>{authMode === "login" ? "أهلاً بعودتك" : "إنشاء حساب طالب"}</h2><p>سجل دخولك لمتابعة رحلتك التعليمية.</p><form onSubmit={handleAuth}>{authMode === "register" && <input value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="اسم الطالب" required/>}<input value={phone} onChange={e => setPhone(e.target.value)} placeholder="رقم الهاتف" inputMode="tel" required/><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="كلمة المرور (6 أحرف على الأقل)" minLength="6" required/><button className="primary-btn full" type="submit">{authMode === "login" ? "دخول" : "إنشاء الحساب"} <ArrowLeft size={16}/></button></form><button className="switch-auth" onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>{authMode === "login" ? "ليس لديك حساب؟ أنشئ حساباً" : "لديك حساب بالفعل؟ سجل دخولك"}</button><small className="auth-note">{firebaseReady ? "الحسابات محفوظة عبر Firebase." : "وضع تجريبي: اربط إعدادات Firebase لتفعيل الحسابات."}</small></div></div>}
      {notice && <div className="toast"><CheckCircle2 size={18}/>{notice}</div>}
    </div>
  );
}

function SimplePage({ kicker, title, text, icon }) {
  return <section className="page-section section-wrap"><div className="page-title"><span className="kicker">{kicker}</span><h1>{title}</h1><p>{text}</p></div><div className="simple-empty"><span>{icon}</span><h2>القسم جاهز لإضافة المحتوى</h2><p>يمكنك إضافة المحتوى والأسئلة من خلال لوحة الإدارة بعد استكمال إعداد صلاحيات المدير.</p></div></section>;
}