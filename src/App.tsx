import { useEffect, useMemo, useState } from "react";
import { BookOpen, Brain, ChartNoAxesColumnIncreasing, ChevronLeft, ChevronRight, CircleHelp, Download, GraduationCap, Home, Moon, PenLine, Sun, Volume2 } from "lucide-react";
import { allKana, hiragana, katakana } from "./data/kana";
import { db, exportProgress, importProgress, saveAnswer } from "./db/database";
import type { Kana, Progress } from "./types";
import StrokeCanvas from "./components/StrokeCanvas";

type Section = "home" | "writing" | "quiz";
export default function App() {
  const [section, setSection] = useState<Section>("home");
  const [script, setScript] = useState<"hiragana" | "katakana">("hiragana");
  const [selected, setSelected] = useState<Kana>(hiragana[0]);
  const [showRomaji, setShowRomaji] = useState(true);
  const [dark, setDark] = useState(false);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const kana = script === "hiragana" ? hiragana : katakana;
  const mastered = progress.filter(p => p.mastered).length;
  useEffect(() => { db.progress.toArray().then(setProgress); }, []);
  const currentQuiz = useMemo(() => allKana[(quizIndex * 7 + 4) % allKana.length], [quizIndex]);
  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) { setFeedback("La synthèse vocale n'est pas disponible sur ce navigateur."); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text); utterance.lang = "ja-JP"; utterance.rate = 0.78;
    window.speechSynthesis.speak(utterance);
  };
  const chooseScript = (s: "hiragana" | "katakana") => { setScript(s); setSelected((s === "hiragana" ? hiragana : katakana)[0]); };
  const answerQuiz = async (choice: string) => {
    if (feedback) return;
    const ok = choice === currentQuiz.romaji;
    setQuizAnswer(choice); setFeedback(ok ? "Bien joué ! C'est correct." : `Pas tout à fait : ${currentQuiz.kana} se lit ${currentQuiz.romaji}.`);
    if (ok) setQuizScore(v => v + 1);
    await saveAnswer(currentQuiz.kana, ok);
    setProgress(await db.progress.toArray());
  };
  const nextQuiz = () => {
    if (quizIndex >= 9) { setQuizDone(true); return; }
    setQuizIndex(v => v + 1); setQuizAnswer(""); setFeedback("");
  };
  const resetQuiz = () => { setQuizIndex(0); setQuizScore(0); setQuizDone(false); setQuizAnswer(""); setFeedback(""); };
  const download = async () => {
    const blob = new Blob([await exportProgress()], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "nihongo-journey-progression.json"; a.click(); URL.revokeObjectURL(url);
  };
  const upload = async (file?: File) => {
    if (!file) return;
    try { await importProgress(await file.text()); setProgress(await db.progress.toArray()); alert("Progression importée."); }
    catch (e) { alert(e instanceof Error ? e.message : "Import impossible."); }
  };
  return <div className={dark ? "app dark" : "app"}>
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">日</div><div><b>Nihongo Journey</b><small>Ton chemin vers le japonais</small></div></div>
      <div className="nav-label">APPRENTISSAGE</div>
      <button className={`nav-item ${section === "home" ? "active" : ""}`} onClick={() => setSection("home")}><Home size={18}/> Tableau de bord</button>
      <button className={`nav-item ${section === "writing" ? "active" : ""}`} onClick={() => setSection("writing")}><PenLine size={18}/> Écriture japonaise</button>
      <button className={`nav-item ${section === "quiz" ? "active" : ""}`} onClick={() => { resetQuiz(); setSection("quiz"); }}><Brain size={18}/> Quiz de reconnaissance</button>
      <div className="sidebar-bottom"><div className="offline"><span/> Mode hors ligne prêt</div><small>Version 0.1 · Fondations</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="mobile-brand"><span className="brand-mark">日</span><b>Nihongo Journey</b></div><div className="top-actions"><button className="icon-button" title="Afficher ou masquer le romaji" onClick={() => setShowRomaji(v => !v)}><span className="romaji-toggle">あ / A</span></button><button className="icon-button" title="Changer le thème" onClick={() => setDark(v => !v)}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</button></div></header>
      <div className="content">
        {section === "home" && <><div className="welcome"><div><div className="eyebrow">OHAYŌ ! ようこそ</div><h1>Chaque jour, un petit pas<br/>vers le japonais.</h1><p>Apprends tranquillement, à ton rythme. La régularité compte plus que la vitesse.</p></div><div className="welcome-art">日本語<span>にほんご</span></div></div>
          <div className="stats"><div className="stat-card"><div className="stat-icon purple"><BookOpen size={19}/></div><strong>{progress.length}</strong><span>caractères révisés</span></div><div className="stat-card"><div className="stat-icon green"><GraduationCap size={19}/></div><strong>{mastered}</strong><span>caractères maîtrisés</span></div><div className="stat-card"><div className="stat-icon orange"><ChartNoAxesColumnIncreasing size={19}/></div><strong>{Math.round(progress.reduce((a,p)=>a+p.correct,0) / Math.max(1,progress.reduce((a,p)=>a+p.attempts,0))*100)}%</strong><span>réussite globale</span></div></div>
          <div className="section-heading"><div><h2>Ton parcours commence ici</h2><p>Les premières fondations du japonais moderne.</p></div></div>
          <div className="learning-grid"><button className="learning-card" onClick={() => setSection("writing")}><div className="card-icon lilac"><PenLine/></div><div><h3>Découvrir les kana</h3><p>Apprends à lire et écrire les hiragana et katakana.</p><span className="card-link">Commencer <ChevronRight size={15}/></span></div><div className="card-kana">あ</div></button><button className="learning-card" onClick={() => { resetQuiz(); setSection("quiz"); }}><div className="card-icon mint"><Brain/></div><div><h3>Tester ta mémoire</h3><p>Reconnais les caractères et consolide tes acquis.</p><span className="card-link">Faire un quiz <ChevronRight size={15}/></span></div><div className="card-kana">か</div></button></div>
          <div className="section-heading"><div><h2>Les trois premiers mois</h2><p>Un programme progressif, sans pression.</p></div></div>
          <div className="roadmap"><div className="road-step current"><span className="road-number">01</span><div><b>Mois 1 · Hiragana</b><p>Les 46 caractères, les sons et les premières expressions.</p></div><span className="status">En cours</span></div><div className="road-step"><span className="road-number">02</span><div><b>Mois 2 · Katakana</b><p>Les caractères des mots d'origine étrangère.</p></div><span className="status muted">À venir</span></div><div className="road-step"><span className="road-number">03</span><div><b>Mois 3 · Consolidation</b><p>Combinaisons, sons longs et premières lectures.</p></div><span className="status muted">À venir</span></div></div>
          <div className="data-tools"><div><b>Tes données restent sur ton appareil.</b><p>Exporte ta progression pour la sauvegarder ou la transférer.</p></div><button className="button secondary" onClick={download}><Download size={16}/> Exporter</button><label className="button ghost">Importer<input type="file" accept="application/json" hidden onChange={e => upload(e.target.files?.[0])}/></label></div>
        </>}
        {section === "writing" && <><div className="page-intro"><div className="eyebrow">MODULE 01 · ÉCRITURE</div><h1>Les kana japonais</h1><p>Découvre les caractères un à un. Observe leur forme, écoute leur son, puis essaie de les tracer.</p></div><div className="script-tabs"><button className={script==="hiragana"?"selected":""} onClick={() => chooseScript("hiragana")}>ひらがな <span>Hiragana</span></button><button className={script==="katakana"?"selected":""} onClick={() => chooseScript("katakana")}>カタカナ <span>Katakana</span></button></div><div className="writing-layout"><section className="panel character-panel"><div className="panel-top"><span>CARACTÈRE SÉLECTIONNÉ</span><span>{kana.findIndex(k=>k.kana===selected.kana)+1} / {kana.length}</span></div><div className="big-kana">{selected.kana}</div>{showRomaji && <div className="romaji">{selected.romaji}</div>}<button className="listen-button" onClick={() => speak(selected.kana)}><Volume2 size={17}/> Écouter la prononciation</button><div className="character-meta"><div><small>Nombre de traits</small><b>{selected.strokes}</b></div><div><small>Famille</small><b>{selected.row}</b></div></div><p className="memory-hint">{selected.hint}</p><div className="character-nav"><button className="button ghost small" onClick={()=>setSelected(kana[Math.max(0,kana.indexOf(selected)-1)])}><ChevronLeft size={16}/> Précédent</button><button className="button primary small" onClick={()=>setSelected(kana[Math.min(kana.length-1,kana.indexOf(selected)+1)])}>Suivant <ChevronRight size={16}/></button></div></section><section className="panel practice-panel"><div className="panel-top"><span>À TOI DE JOUER</span><span>ENTRAÎNEMENT LIBRE</span></div><h3>Reproduis le caractère</h3><p>Utilise ton doigt sur mobile ou ta souris sur ordinateur. Le modèle pâle sert de guide visuel.</p><StrokeCanvas character={selected.kana}/><div className="practice-note"><CircleHelp size={16}/> Le contrôle de l'ordre des traits sera ajouté dans une prochaine version, avec les animations de référence.</div></section></div><section className="panel kana-list-panel"><div className="section-heading compact"><div><h2>Vue d'ensemble</h2><p>Sélectionne un caractère pour l'étudier.</p></div><span className="count-pill">{kana.length} caractères</span></div><div className="kana-grid">{kana.map(k=><button key={k.kana} className={`kana-cell ${selected.kana===k.kana?"chosen":""}`} onClick={()=>setSelected(k)}><b>{k.kana}</b>{showRomaji&&<small>{k.romaji}</small>}</button>)}</div></section></>}
        {section === "quiz" && <><div className="page-intro"><div className="eyebrow">ENTRAÎNEMENT · RECONNAISSANCE</div><h1>À toi de reconnaître !</h1><p>Lis le caractère affiché et choisis sa lecture en romaji.</p></div>{quizDone ? <section className="panel quiz-panel"><div className="result-mark">✓</div><h2>Session terminée !</h2><p>Tu as obtenu {quizScore} bonne(s) réponse(s) sur 10.</p><button className="button primary" onClick={resetQuiz}>Recommencer</button></section> : <section className="panel quiz-panel"><div className="quiz-progress"><span>QUESTION {quizIndex+1} / 10</span><div><i style={{width:`${(quizIndex+1)*10}%`}}/></div></div><div className="quiz-character">{currentQuiz.kana}</div><p className="quiz-prompt">Quelle est la lecture de ce caractère ?</p><div className="answer-grid">{[currentQuiz.romaji, allKana[(quizIndex*7+9)%allKana.length].romaji, allKana[(quizIndex*11+16)%allKana.length].romaji, allKana[(quizIndex*13+23)%allKana.length].romaji].filter((value, index, values) => values.indexOf(value) === index).map(v=><button key={v} disabled={!!feedback} className={`answer ${quizAnswer===v?"picked":""}`} onClick={()=>answerQuiz(v)}>{v}</button>)}</div>{feedback&&<div className={quizAnswer===currentQuiz.romaji?"feedback good":"feedback bad"}>{feedback}<button className="button primary small" onClick={nextQuiz}>{quizIndex===9?"Voir le résultat":"Question suivante"} <ChevronRight size={15}/></button></div>}</section>}</>}
        <footer><span>© 2027 Nihongo Journey</span><span>学びは一歩ずつ · Apprendre, un pas à la fois.</span></footer>
      </div>
    </main>
  </div>;
}