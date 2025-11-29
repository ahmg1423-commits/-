/* سكربت موحد يعمل لجميع الصفحات */
document.addEventListener("DOMContentLoaded", function () {

    /* أداة عامة للتغذية الراجعة */
    window.feedback = function (id, msg, ok) { // جعلها عامة
        const fb = document.getElementById(id);
        if (!fb) return;

        fb.textContent = msg;
        fb.style.color = ok ? "green" : "red";
        // إزالة الكلاسات السابقة لضمان التحديث
        const parentSection = fb.closest('.card');
        if (parentSection) {
            // إزالة جميع علامات الصحيح/الخطأ من جميع الأزرار داخل البطاقة
            parentSection.querySelectorAll('.option').forEach(opt => {
                opt.classList.remove("correct", "wrong");
            });
        }
    };

    /* ======================================================
       🟦 1) أسئلة الاختيار المتعدد (Multiple Choice)
       ====================================================== */
    window.checkMCQ = function (btn, correctAnswer, fbId) {
        // إزالة التغذية الراجعة السابقة لضمان التحديث
        const parentCard = btn.closest('.card');
        if (parentCard) {
            parentCard.querySelectorAll('.option').forEach(opt => {
                opt.classList.remove("correct", "wrong");
            });
        }
        
        const user = btn.textContent.trim();

        if (user === correctAnswer.trim()) {
            btn.classList.add("correct");
            feedback(fbId, "إجابة صحيحة ✅", true);
        } else {
            btn.classList.add("wrong");
            // إضافة كلاس صحيح للإجابة الصحيحة لإظهارها
            const parentRow = btn.closest('.row, .quiz'); // قد يكون الزر داخل row أو quiz
            if (parentRow) {
                 parentRow.querySelectorAll('.option').forEach(opt => {
                    if (opt.textContent.trim() === correctAnswer.trim()) {
                        opt.classList.add("correct");
                    }
                });
            }
            feedback(fbId, `إجابة خاطئة ❌. الصحيح هو: ${correctAnswer}`, false);
        }
    };

    /* ======================================================
       🟩 2) أسئلة الإدخال (Input Questions)
       ====================================================== */
    window.checkInput = function (inputId, correctValue, fbId) {
        const inputElement = document.getElementById(inputId);
        const v = inputElement ? inputElement.value.trim() : '';

        // إذا كانت الإجابة الصحيحة مجموعة من الخيارات (مصفوفة)
        const correct = Array.isArray(correctValue) ? correctValue.includes(v) : (v === correctValue);

        if (correct) {
            feedback(fbId, "صحيح ✅", true);
        } else {
            const displayValue = Array.isArray(correctValue) ? correctValue.join(' أو ') : correctValue;
            feedback(fbId, `إجابة غير صحيحة ❌. الإجابة المتوقعة: ${displayValue}`, false);
        }
    };

    /* ======================================================
       🟧 3) صح / خطأ (True / False)
       ====================================================== */
    window.checkTF = function (userIsCorrect, expectedIsCorrect, fbId, btn) {
        const result = userIsCorrect === expectedIsCorrect;
        
        const parentRow = btn.closest('.row');
        // إزالة تنسيقات الصحيح/الخطأ السابقة من أزرار السؤال
        if (parentRow) {
            parentRow.querySelectorAll('.option').forEach(opt => {
                opt.classList.remove("correct", "wrong");
            });
        }

        if (result) {
            btn.classList.add("correct");
            feedback(fbId, "إجابة صحيحة ✅", true);
        } else {
            btn.classList.add("wrong");
            // إظهار الإجابة الصحيحة
            if (parentRow) {
                const correctBtn = Array.from(parentRow.querySelectorAll('.option')).find(opt => 
                    (opt.textContent.trim() === 'صح' && expectedIsCorrect) || 
                    (opt.textContent.trim() === 'خطأ' && !expectedIsCorrect)
                );
                if (correctBtn) correctBtn.classList.add("correct");
            }

            feedback(fbId, `إجابة خاطئة ❌. الصحيح هو: ${expectedIsCorrect ? 'صح' : 'خطأ'}`, false);
        }
    };

    /* ======================================================
       🟪 4) السحب والإفلات (Drag & Drop) - إعداد عام
       ====================================================== */
    let dragging = null;

    document.querySelectorAll(".draggable").forEach(item => {
        item.addEventListener("dragstart", function () {
            dragging = this;
            setTimeout(() => (this.style.opacity = "0.4"), 50);
        });

        item.addEventListener("dragend", function () {
            dragging = null;
            this.style.opacity = "1";
        });
    });

    document.querySelectorAll(".zone").forEach(zone => {
        zone.addEventListener("dragover", e => e.preventDefault());

        zone.addEventListener("drop", function (e) {
            e.preventDefault(); 
            if (dragging) this.appendChild(dragging);
        });
    });

    /* ======================================================
       5) الدوال المساعدة الخاصة بالصفحات
       ====================================================== */
    
    // الدالة الخاصة بنشاط تجميع الجملة (arabic.html - نشاط 1)
    window.checkAssemble = function () {
        const inputId = 'arabic-assemble';
        const correctAnswers = ["ذهب خالد إلى الملعب.", "خالد ذهب إلى الملعب."]; 
        const fbId = 'arabic-assemble-feedback';
        window.checkInput(inputId, correctAnswers, fbId);
    };

    // الدالة الخاصة بنشاط الفهم المقروء (arabic.html - نشاط 2)
    window.handleQuiz = function (btn) {
        const correct = "إلى الحديقة"; 
        const fbId = 'arabic-quiz-feedback';
        window.checkMCQ(btn, correct, fbId);
    };

    // الدالة الخاصة بنشاط تصنيف السحب (arabic.html - نشاط 3)
    window.checkDragArabic = function () {
        // تحديد مناطق السحب الخاصة بنشاط 3
        const dragArea = document.querySelector('section.card:nth-child(3)');
        const animalsZone = dragArea.querySelector('.zone[data-type="animals"]');
        const plantsZone = dragArea.querySelector('.zone[data-type="plants"]');
        
        const correctAnimals = ["قطة", "حصان"];
        const correctPlants = ["شجرة", "وردة"];

        const fbId = 'drag-feedback';
        
        const animalItems = Array.from(animalsZone.querySelectorAll(".draggable")).map(e => e.textContent.trim());
        const plantItems = Array.from(plantsZone.querySelectorAll(".draggable")).map(e => e.textContent.trim());

        const isAnimalsCorrect = correctAnimals.every(v => animalItems.includes(v)) && animalItems.length === correctAnimals.length;
        const isPlantsCorrect = correctPlants.every(v => plantItems.includes(v)) && plantItems.length === correctPlants.length;

        const ok = isAnimalsCorrect && isPlantsCorrect;

        feedback(fbId, ok ? "تصنيف صحيح ✅" : "تصنيف خاطئ ❌. يجب أن تصنف الكلمات الأربعة في مناطقها الصحيحة.", ok);
    };
    
    // الدالة الخاصة بنشاط الرياضيات (math.html - النشاط السريع)
    window.handleMath = function (btn) {
        const correct = "8";
        const fbId = 'math-feedback';
        window.checkMCQ(btn, correct, fbId);
    };

    // الدالة الخاصة بنشاط العلوم (science.html - النشاط السريع)
    window.handleScience = function (btn) {
        const correct = "الأنف";
        const fbId = 'science-feedback';
        window.checkMCQ(btn, correct, fbId);
    };

    /* ======================================================
       6) أنشطة اللغة العربية (arabic.html - القائمة الطويلة)
       ====================================================== */

    window.arabic_q1 = function (btn) { // اختيار متعدد (فعل ماضي)
        window.checkMCQ(btn, 'ركض', 'arabic_q1_fb');
    };

    window.arabic_q2 = function (userIsCorrect) { // صح/خطأ (نحو: هذا محمدٍ) - خطأ
        const btn = event.target;
        window.checkTF(userIsCorrect, false, 'arabic_q2_fb', btn); 
    };

    window.arabic_q3_check = function () { // إكمال الفراغ
        window.checkInput('arabic_q3', 'صافية', 'arabic_q3_fb');
    };

    window.arabic_q4 = function (btn) { // فهم مقروء (اسم البنت)
        window.checkMCQ(btn, 'فاطمة', 'arabic_q4_fb');
    };

    window.arabic_checkDrag = function () { // سحب وإفلات (المجموعة الكبيرة)
        const dragArea = document.querySelector('li:nth-child(5)');
        const animalsZone = dragArea.querySelector('.zone[data-type="animals"]');
        const plantsZone = dragArea.querySelector('.zone[data-type="plants"]');
        
        const correctAnimals = ["قطة", "سمكة"];
        const correctPlants = ["وردة", "شجرة"];

        const fbId = 'arabic_drag_fb';
        
        const animalItems = Array.from(animalsZone.querySelectorAll(".draggable")).map(e => e.textContent.trim());
        const plantItems = Array.from(plantsZone.querySelectorAll(".draggable")).map(e => e.textContent.trim());

        const isAnimalsCorrect = correctAnimals.every(v => animalItems.includes(v)) && animalItems.length === correctAnimals.length;
        const isPlantsCorrect = correctPlants.every(v => plantItems.includes(v)) && plantItems.length === correctPlants.length;

        const ok = isAnimalsCorrect && isPlantsCorrect;

        feedback(fbId, ok ? "تصنيف صحيح ✅" : "تصنيف خاطئ ❌. يجب أن تصنف الأربع كلمات.", ok);
    };

    window.arabic_q7_check = function () { // سؤال قصير (حيوان بحري)
        window.checkInput('arabic_q7', ['سمكة', 'حوت', 'دولفين'], 'arabic_q7_fb');
    };

    window.arabic_q8_check = function () { // ترتيب حروف (مكتب)
        window.checkInput('arabic_q8', 'مكتب', 'arabic_q8_fb');
    };

    window.arabic_q9_check = function () { // إكمال بحرف (مـ ـرسة)
        window.checkInput('arabic_q9', 'د', 'arabic_q9_fb'); 
    };

    window.arabic_q10_check = function () { // لغز (شيء يكتب ولا يتكلم)
        window.checkInput('arabic_q10', 'القلم', 'arabic_q10_fb');
    };

    window.arabic_q11 = function (btn) { // مفردات (مرادف سعيد)
        window.checkMCQ(btn, 'مسرور', 'arabic_q11_fb');
    };

    window.arabic_q12 = function (userIsCorrect) { // نحو (الولد يذهبون) - خطأ
        const btn = event.target;
        window.checkTF(userIsCorrect, false, 'arabic_q12_fb', btn); 
    };

    window.arabic_q13_check = function () { // إكمال جملة (مدرسة) - مفتوح
        const v = document.getElementById('arabic_q13').value.trim();
        if (v.length > 5) {
            window.feedback('arabic_q13_fb', 'تم تسجيل الإجابة. راجع إجابتك للتأكد من أنها جملة صحيحة. ✅', true); 
        } else {
            window.feedback('arabic_q13_fb', 'الرجاء كتابة جملة كاملة. ❌', false); 
        }
    };

    window.arabic_q18_check = function () { // سؤال تفكير (لماذا نذهب إلى المدرسة) - مفتوح
        const v = document.getElementById('arabic_q18').value.trim();
        if (v.length > 5) {
             window.feedback('arabic_q18_fb', 'تم تسجيل الإجابة. إجابة ممتازة! ✅', true); 
        } else {
            window.feedback('arabic_q18_fb', 'الرجاء كتابة الإجابة. ❌', false); 
        }
    };

    window.arabic_q19_check = function () { // جمع كلمة (كتاب)
        window.checkInput('arabic_q19', 'كتب', 'arabic_q19_fb');
    };


    /* ======================================================
       7) أنشطة الرياضيات (math.html - القائمة الطويلة)
       ====================================================== */

    window.math_q1 = function (btn) { // عملية حسابية (6 × 7)
        window.checkMCQ(btn, '42', 'math_q1_fb');
    };

    window.math_q2 = function (userIsCorrect) { // صح/خطأ (15 + 6 = 22) - خطأ
        const btn = event.target;
        window.checkTF(userIsCorrect, false, 'math_q2_fb', btn); 
    };

    window.math_q3_check = function () { // إكمال (12 + ___ = 20)
        window.checkInput('math_q3', '8', 'math_q3_fb');
    };

    window.math_q4_check = function () { // مسألة لفظية (3 علب * 8 أقلام)
        window.checkInput('math_q4', '24', 'math_q4_fb');
    };

    window.math_q6_check = function () { // لغز منطقي (وقت)
        window.checkInput('math_q6', '7:30', 'math_q6_fb');
    };

    window.math_q7 = function (btn) { // ضرب متدرج (3 × 4)
        window.checkMCQ(btn, '12', 'math_q7_fb');
    };

    window.math_q8_check = function () { // قسمة بسيطة (20 ÷ 5)
        window.checkInput('math_q8', '4', 'math_q8_fb');
    };

    window.math_q10_check = function () { // مشكلة تطبيقية (مسافة / سرعة)
        window.checkInput('math_q10', '3', 'math_q10_fb'); // 180 / 60 = 3
    };

    window.math_q11_check = function () { // تمرين (25 + 17)
        window.checkInput('math_q11', '42', 'math_q11_fb');
    };

    window.math_q12 = function (btn) { // عدد أولي
        window.checkMCQ(btn, '17', 'math_q12_fb');
    };

    window.math_q13_check = function () { // سلسلة أعداد (2, 4, 6, __)
        window.checkInput('math_q13', '8', 'math_q13_fb');
    };

    window.math_q14_check = function () { // تحويل وحدات (1000 م إلى كم)
        window.checkInput('math_q14', '1', 'math_q14_fb');
    };

    window.math_q15_check = function () { // لغز رياضي (2x + 3 = 11)
        window.checkInput('math_q15', '4', 'math_q15_fb');
    };

    window.math_q18_check = function () { // معادلة بسيطة (x + 5 = 12)
        window.checkInput('math_q18', '7', 'math_q18_fb');
    };

    window.math_q19_check = function () { // محيط مربع (4 * 4)
        window.checkInput('math_q19', '16', 'math_q19_fb');
    };


    /* ======================================================
       8) أنشطة العلوم (science.html - القائمة الطويلة)
       ====================================================== */

    window.sci_q1 = function (btn) { // اختيار (أي من الكائنات التالية نبات؟)
        window.checkMCQ(btn, 'نخلة', 'sci_q1_fb');
    };

    window.sci_q2 = function (userIsCorrect) { // صح/خطأ (الماء سائل في درجة حرارة الغرفة) - صحيح
        const btn = event.target;
        window.checkTF(userIsCorrect, true, 'sci_q2_fb', btn); 
    };

    window.sci_q3_check = function () { // تجربة افتراضية (الطفو والغرق)
        const v = document.getElementById('sci_q3').value.trim();
        const correct = v.includes('خشب') && v.includes('يطفو') && v.includes('حجر') && v.includes('يغرق');
        if (correct) {
            feedback('sci_q3_fb', 'توقع صحيح ✅: الخشب يطفو والحجر يغرق.', true);
        } else {
            feedback('sci_q3_fb', 'توقع غير مكتمل أو غير صحيح ❌. تذكر: الخشب أخف من الماء فيطفو، والحجر أثقل فيغرق.', false);
        }
    };

    window.sci_checkDrag = function () { // سحب وإفلات (تصنيف الكائنات)
        const dragArea = document.querySelector('li:nth-child(4)');
        const animalsZone = dragArea.querySelector('.zone[data-type="animals"]');
        const plantsZone = dragArea.querySelector('.zone[data-type="plants"]');
        
        const correctAnimals = ["نسر", "سمكة"];
        const correctPlants = ["عشب", "شجرة"];

        const fbId = 'sci_drag_fb';
        
        const animalItems = Array.from(animalsZone.querySelectorAll(".draggable")).map(e => e.textContent.trim());
        const plantItems = Array.from(plantsZone.querySelectorAll(".draggable")).map(e => e.textContent.trim());

        const isAnimalsCorrect = correctAnimals.every(v => animalItems.includes(v)) && animalItems.length === correctAnimals.length;
        const isPlantsCorrect = correctPlants.every(v => plantItems.includes(v)) && plantItems.length === correctPlants.length;

        const ok = isAnimalsCorrect && isPlantsCorrect;

        feedback(fbId, ok ? "تصنيف صحيح ✅" : "تصنيف خاطئ ❌. يجب أن تصنف الأربع كلمات.", ok);
    };

    window.sci_q5_check = function () { // سؤال قصير (جسم نستخدمه للتنفس)
        window.checkInput('sci_q5', 'الرئتان', 'sci_q5_fb');
    };

    window.sci_q6_check = function () { // لغز علمي (يأتي بعد الليل وقبل الظهر) - الشمس
        window.checkInput('sci_q6', 'الشمس', 'sci_q6_fb');
    };

    window.sci_q7_check = function () { // نشاط قياس (تغير الطقس) - مفتوح
        const v = document.getElementById('sci_q7').value.trim();
        if (v.length > 5) {
             window.feedback('sci_q7_fb', 'تم تسجيل الملاحظة. ارتفاع الحرارة يعني طقساً أكثر حرارة وجفافاً. ✅', true); 
        } else {
            window.feedback('sci_q7_fb', 'الرجاء تسجيل الملاحظة. ❌', false); 
        }
    };

    window.sci_q8 = function (btn) { // مفاهيم (نشم الزهرة بـ...)
        window.checkMCQ(btn, 'الأنف', 'sci_q8_fb');
    };

    window.sci_q10_check = function () { // تجربة افتراضية 2 (الملح في الماء)
        window.checkInput('sci_q10', ['يذوب', 'يختفي'], 'sci_q10_fb');
    };

    window.sci_q12_check = function () { // تعريفات بسيطة (ما معنى كلمة "نبات") - مفتوح
        const v = document.getElementById('sci_q12').value.trim();
        if (v.length > 5) {
             window.feedback('sci_q12_fb', 'تم تسجيل الشرح. النبات كائن حي يصنع غذاءه بنفسه. ✅', true); 
        } else {
            window.feedback('sci_q12_fb', 'الرجاء تسجيل الشرح. ❌', false); 
        }
    };

    window.sci_q14 = function (userIsCorrect) { // سؤال صح/خطأ (الزرافة من الحيوانات البحرية) - خطأ
        const btn = event.target;
        window.checkTF(userIsCorrect, false, 'sci_q14_fb', btn); 
    };

    window.sci_q15_check = function () { // نشاط مفردات علمية ("جسم حي")
        window.checkInput('sci_q15', 'كائن حي', 'sci_q15_fb');
    };

    window.sci_q19_check = function () { // تمرين تطبيقي (كيف نحافظ على الماء) - مفتوح
        const v = document.getElementById('sci_q19').value.trim();
        if (v.length > 5) {
             window.feedback('sci_q19_fb', 'تم تسجيل الطرق. يجب ترشيد الاستهلاك وغلق الصنبور. ✅', true); 
        } else {
            window.feedback('sci_q19_fb', 'الرجاء تسجيل الطرق. ❌', false); 
        }
    };
});