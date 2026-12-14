const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

exports.submitExam = onCall({ region: "us-central1", enforceAppCheck: false }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "يجب تسجيل الدخول أولاً.");

  const { examId, answers } = request.data || {};
  if (typeof examId !== "string" || !examId || !answers || typeof answers !== "object") {
    throw new HttpsError("invalid-argument", "بيانات الامتحان غير مكتملة.");
  }

  const examRef = db.collection("exams").doc(examId);
  const examSnap = await examRef.get();
  if (!examSnap.exists || examSnap.data().published !== true) {
    throw new HttpsError("not-found", "الامتحان غير متاح.");
  }

  const exam = examSnap.data();
  if (!Array.isArray(exam.questions) || exam.questions.length === 0) {
    throw new HttpsError("failed-precondition", "الامتحان لا يحتوي على أسئلة.");
  }

  let score = 0;
  const normalizedAnswers = {};
  for (const question of exam.questions) {
    const selected = Number(answers[question.id]);
    normalizedAnswers[question.id] = Number.isInteger(selected) ? selected : -1;
    if (normalizedAnswers[question.id] === Number(question.answerIndex)) score++;
  }

  const resultRef = db.collection("results").doc();
  await resultRef.set({
    examId,
    examTitle: String(exam.title || "امتحان"),
    studentId: request.auth.uid,
    answers: normalizedAnswers,
    score,
    total: exam.questions.length,
    percentage: Math.round((score / exam.questions.length) * 100),
    submittedAt: FieldValue.serverTimestamp()
  });

  await db.collection("adminNotifications").add({
    type: "exam_submitted",
    resultId: resultRef.id,
    studentId: request.auth.uid,
    examId,
    createdAt: FieldValue.serverTimestamp(),
    read: false
  });

  return { resultId: resultRef.id, score, total: exam.questions.length };
});
